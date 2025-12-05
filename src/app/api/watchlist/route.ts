import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getUserWatchlist, addWatchlistItem, removeWatchlistItem, getSuperinvestorById, getStockByTicker } from '@/lib/db'

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const watchlist = getUserWatchlist(user.id)

    // Enrich with details
    const enriched = watchlist.map(item => {
      if (item.type === 'INVESTOR' && item.superinvestorId) {
        const investor = getSuperinvestorById(item.superinvestorId)
        return { ...item, investor }
      }
      if (item.type === 'STOCK' && item.ticker) {
        const stock = getStockByTicker(item.ticker)
        return { ...item, stock }
      }
      return item
    })

    return NextResponse.json({
      watchlist: enriched
    })
  } catch (error) {
    console.error('Get watchlist error:', error)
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
    const { ticker, superinvestorId, type } = body

    if (!type || (type !== 'STOCK' && type !== 'INVESTOR')) {
      return NextResponse.json(
        { error: 'Type must be STOCK or INVESTOR' },
        { status: 400 }
      )
    }

    if (type === 'STOCK' && !ticker) {
      return NextResponse.json(
        { error: 'Ticker is required for stock watchlist' },
        { status: 400 }
      )
    }

    if (type === 'INVESTOR' && !superinvestorId) {
      return NextResponse.json(
        { error: 'Superinvestor ID is required for investor watchlist' },
        { status: 400 }
      )
    }

    const item = addWatchlistItem({
      userId: user.id,
      ticker: ticker?.toUpperCase(),
      superinvestorId,
      type
    })

    return NextResponse.json({
      item,
      message: 'Added to watchlist'
    })
  } catch (error) {
    console.error('Add to watchlist error:', error)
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
    const superinvestorId = searchParams.get('superinvestorId')

    const removed = removeWatchlistItem(
      user.id,
      ticker?.toUpperCase(),
      superinvestorId || undefined
    )

    if (!removed) {
      return NextResponse.json(
        { error: 'Item not found in watchlist' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      message: 'Removed from watchlist'
    })
  } catch (error) {
    console.error('Remove from watchlist error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
