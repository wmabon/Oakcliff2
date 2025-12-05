import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getUserPortfolio, addPortfolioHolding, removePortfolioHolding } from '@/lib/db'

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const portfolio = getUserPortfolio(user.id)

    return NextResponse.json({
      portfolio
    })
  } catch (error) {
    console.error('Get portfolio error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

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
    const { ticker, companyName, shares, avgCost, notes } = body

    if (!ticker || !shares) {
      return NextResponse.json(
        { error: 'Ticker and shares are required' },
        { status: 400 }
      )
    }

    const holding = addPortfolioHolding({
      userId: user.id,
      ticker: ticker.toUpperCase(),
      companyName,
      shares: parseFloat(shares),
      avgCost: avgCost ? parseFloat(avgCost) : undefined,
      notes
    })

    return NextResponse.json({
      holding,
      message: 'Holding added successfully'
    })
  } catch (error) {
    console.error('Add portfolio holding error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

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
    const ticker = searchParams.get('ticker')

    if (!ticker) {
      return NextResponse.json(
        { error: 'Ticker is required' },
        { status: 400 }
      )
    }

    const removed = removePortfolioHolding(user.id, ticker.toUpperCase())

    if (!removed) {
      return NextResponse.json(
        { error: 'Holding not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      message: 'Holding removed successfully'
    })
  } catch (error) {
    console.error('Remove portfolio holding error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
