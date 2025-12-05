import { NextRequest, NextResponse } from 'next/server'
import { getSuperinvestorById, getLatestHoldingsBySuperinvestor, getFilingsBySuperinvestor } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const investor = getSuperinvestorById(id)

    if (!investor) {
      return NextResponse.json(
        { error: 'Investor not found' },
        { status: 404 }
      )
    }

    const holdings = getLatestHoldingsBySuperinvestor(id)
    const filings = getFilingsBySuperinvestor(id)

    return NextResponse.json({
      investor,
      holdings,
      filings
    })
  } catch (error) {
    console.error('Get investor error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
