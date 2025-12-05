import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { loadDb, getUserFilters, saveScreeningFilter, deleteScreeningFilter } from '@/lib/db'

interface ScreenFilters {
  minInvestorCount?: number
  maxInvestorCount?: number
  minTotalValue?: number
  maxTotalValue?: number
  investors?: string[]
  sectors?: string[]
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    // Parse filters from query params
    const filters: ScreenFilters = {
      minInvestorCount: searchParams.get('minInvestorCount')
        ? parseInt(searchParams.get('minInvestorCount')!)
        : undefined,
      maxInvestorCount: searchParams.get('maxInvestorCount')
        ? parseInt(searchParams.get('maxInvestorCount')!)
        : undefined,
      minTotalValue: searchParams.get('minTotalValue')
        ? parseFloat(searchParams.get('minTotalValue')!)
        : undefined,
      maxTotalValue: searchParams.get('maxTotalValue')
        ? parseFloat(searchParams.get('maxTotalValue')!)
        : undefined,
      investors: searchParams.get('investors')?.split(',').filter(Boolean),
      sectors: searchParams.get('sectors')?.split(',').filter(Boolean)
    }

    const db = loadDb()
    let results = [...db.stocks]

    // Apply filters
    if (filters.minInvestorCount !== undefined) {
      results = results.filter(s => s.investorCount >= filters.minInvestorCount!)
    }
    if (filters.maxInvestorCount !== undefined) {
      results = results.filter(s => s.investorCount <= filters.maxInvestorCount!)
    }
    if (filters.minTotalValue !== undefined) {
      results = results.filter(s => s.totalValue >= filters.minTotalValue!)
    }
    if (filters.maxTotalValue !== undefined) {
      results = results.filter(s => s.totalValue <= filters.maxTotalValue!)
    }
    if (filters.sectors && filters.sectors.length > 0) {
      results = results.filter(s => s.sector && filters.sectors!.includes(s.sector))
    }

    // If specific investors filter, check holdings
    if (filters.investors && filters.investors.length > 0) {
      const stocksHeldByInvestors = new Set<string>()

      for (const holding of db.holdings) {
        if (filters.investors.includes(holding.superinvestorId) && holding.ticker) {
          stocksHeldByInvestors.add(holding.ticker)
        }
      }

      results = results.filter(s => s.ticker && stocksHeldByInvestors.has(s.ticker))
    }

    // Sort by investor count descending
    results.sort((a, b) => b.investorCount - a.investorCount)

    return NextResponse.json({
      results,
      count: results.length,
      filters
    })
  } catch (error) {
    console.error('Screen stocks error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Save a screening filter
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { name, filters } = body

    if (!name || !filters) {
      return NextResponse.json(
        { error: 'Name and filters are required' },
        { status: 400 }
      )
    }

    const savedFilter = saveScreeningFilter({
      userId: user.id,
      name,
      filters: JSON.stringify(filters)
    })

    return NextResponse.json({
      filter: savedFilter,
      message: 'Filter saved successfully'
    })
  } catch (error) {
    console.error('Save filter error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Get saved filters
export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const filters = getUserFilters(user.id)

    return NextResponse.json({
      filters
    })
  } catch (error) {
    console.error('Get filters error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Delete a saved filter
export async function DELETE(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Filter ID is required' },
        { status: 400 }
      )
    }

    const deleted = deleteScreeningFilter(id)

    if (!deleted) {
      return NextResponse.json(
        { error: 'Filter not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      message: 'Filter deleted successfully'
    })
  } catch (error) {
    console.error('Delete filter error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
