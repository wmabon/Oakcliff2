import { NextResponse } from 'next/server'
import { getAllSuperinvestors, loadDb, saveDb } from '@/lib/db'
import { SUPERINVESTORS, SAMPLE_HOLDINGS, SAMPLE_ACTIVITIES } from '@/lib/seed-data'

// Initialize data if empty
function ensureDataInitialized() {
  const db = loadDb()

  if (db.superinvestors.length === 0) {
    // Seed superinvestors
    for (const investor of SUPERINVESTORS) {
      const holdings = SAMPLE_HOLDINGS[investor.cik as keyof typeof SAMPLE_HOLDINGS] || []
      const totalValue = holdings.reduce((sum, h) => sum + h.value, 0)

      db.superinvestors.push({
        id: investor.cik,
        cik: investor.cik,
        name: investor.name,
        firm: investor.firm,
        description: investor.description,
        imageUrl: investor.imageUrl,
        totalValue,
        holdingsCount: holdings.length,
        lastUpdated: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })

      // Add a sample filing
      if (holdings.length > 0) {
        const filingId = `filing-${investor.cik}`
        db.filings.push({
          id: filingId,
          superinvestorId: investor.cik,
          filingDate: '2024-11-14',
          periodOfReport: '2024-09-30',
          accessionNumber: `0000${investor.cik}-24-000001`,
          totalValue,
          holdingsCount: holdings.length,
          createdAt: new Date().toISOString()
        })

        // Add holdings
        for (const holding of holdings) {
          db.holdings.push({
            id: `${filingId}-${holding.cusip}`,
            filingId,
            superinvestorId: investor.cik,
            cusip: holding.cusip,
            ticker: holding.ticker,
            companyName: holding.companyName,
            shares: holding.shares,
            value: holding.value,
            percentOfPortfolio: holding.percentOfPortfolio,
            changeInShares: 0,
            changeType: 'UNCHANGED',
            createdAt: new Date().toISOString()
          })
        }
      }
    }

    // Seed activities
    for (const activity of SAMPLE_ACTIVITIES) {
      db.activities.push({
        id: `activity-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        ...activity,
        createdAt: new Date().toISOString()
      })
    }

    // Aggregate stock data
    const stockMap = new Map<string, { ticker: string; companyName: string; cusip: string; investors: Set<string>; totalShares: number; totalValue: number }>()

    for (const holding of db.holdings) {
      if (!holding.ticker) continue

      const existing = stockMap.get(holding.ticker) || {
        ticker: holding.ticker,
        companyName: holding.companyName,
        cusip: holding.cusip,
        investors: new Set<string>(),
        totalShares: 0,
        totalValue: 0
      }

      existing.investors.add(holding.superinvestorId)
      existing.totalShares += holding.shares
      existing.totalValue += holding.value
      stockMap.set(holding.ticker, existing)
    }

    for (const [ticker, data] of stockMap) {
      db.stocks.push({
        id: `stock-${ticker}`,
        cusip: data.cusip,
        ticker: data.ticker,
        companyName: data.companyName,
        investorCount: data.investors.size,
        totalShares: data.totalShares,
        totalValue: data.totalValue,
        lastUpdated: new Date().toISOString()
      })
    }

    saveDb(db)
  }
}

export async function GET() {
  try {
    ensureDataInitialized()
    const investors = getAllSuperinvestors()

    return NextResponse.json({
      investors: investors.sort((a, b) => b.totalValue - a.totalValue)
    })
  } catch (error) {
    console.error('Get investors error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
