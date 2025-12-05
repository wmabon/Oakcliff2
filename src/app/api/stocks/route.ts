import { NextRequest, NextResponse } from 'next/server'
import { getAllStocks, getStockByTicker, getInvestorsByStock } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const ticker = searchParams.get('ticker')

    if (ticker) {
      const stock = getStockByTicker(ticker)
      if (!stock) {
        return NextResponse.json(
          { error: 'Stock not found' },
          { status: 404 }
        )
      }

      const investors = getInvestorsByStock(ticker)

      return NextResponse.json({
        stock,
        investors
      })
    }

    const stocks = getAllStocks()

    return NextResponse.json({
      stocks
    })
  } catch (error) {
    console.error('Get stocks error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
