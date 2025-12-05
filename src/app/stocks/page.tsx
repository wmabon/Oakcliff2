'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency, formatNumber } from '@/lib/utils'
import { Search, Users, TrendingUp, ArrowLeft } from 'lucide-react'

interface Stock {
  id: string
  ticker?: string
  companyName: string
  investorCount: number
  totalValue: number
  totalShares: number
}

interface InvestorHolding {
  superinvestor: {
    id: string
    name: string
    firm: string
  }
  holding: {
    shares: number
    value: number
    percentOfPortfolio: number
  }
}

export default function StocksPage() {
  const searchParams = useSearchParams()
  const tickerParam = searchParams.get('ticker')

  const [stocks, setStocks] = useState<Stock[]>([])
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null)
  const [investors, setInvestors] = useState<InvestorHolding[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(tickerParam || '')

  useEffect(() => {
    async function fetchStocks() {
      try {
        const res = await fetch('/api/stocks')
        const data = await res.json()
        setStocks(data.stocks || [])
      } catch (error) {
        console.error('Error fetching stocks:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchStocks()
  }, [])

  useEffect(() => {
    if (tickerParam) {
      fetchStockDetails(tickerParam)
    }
  }, [tickerParam])

  const fetchStockDetails = async (ticker: string) => {
    try {
      const res = await fetch(`/api/stocks?ticker=${ticker}`)
      const data = await res.json()
      if (data.stock) {
        setSelectedStock(data.stock)
        setInvestors(data.investors || [])
      }
    } catch (error) {
      console.error('Error fetching stock details:', error)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (search.trim()) {
      fetchStockDetails(search.trim().toUpperCase())
    }
  }

  const clearSelection = () => {
    setSelectedStock(null)
    setInvestors([])
    setSearch('')
  }

  const filteredStocks = stocks.filter(stock =>
    stock.ticker?.toLowerCase().includes(search.toLowerCase()) ||
    stock.companyName.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Stock Analysis</h1>
        <p className="mt-2 text-muted-foreground">
          Discover which stocks are held by multiple superinvestors.
        </p>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex gap-4 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by ticker or company..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button type="submit">Search</Button>
        </div>
      </form>

      {/* Selected Stock Details */}
      {selectedStock && (
        <div className="mb-8 animate-slide-up">
          <Button
            variant="ghost"
            onClick={clearSelection}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to all stocks
          </Button>

          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl">{selectedStock.ticker}</CardTitle>
                  <CardDescription>{selectedStock.companyName}</CardDescription>
                </div>
                <Badge variant="secondary" className="text-lg px-4 py-2">
                  <Users className="mr-2 h-4 w-4" />
                  {selectedStock.investorCount} Investors
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">Total Value Held</p>
                  <p className="text-2xl font-bold">{formatCurrency(selectedStock.totalValue)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Shares Held</p>
                  <p className="text-2xl font-bold">{formatNumber(selectedStock.totalShares)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Investors Holding {selectedStock.ticker}</CardTitle>
              <CardDescription>
                Superinvestors with positions in this stock
              </CardDescription>
            </CardHeader>
            <CardContent>
              {investors.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">
                  No investor data available
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Investor</TableHead>
                      <TableHead className="text-right">Shares</TableHead>
                      <TableHead className="text-right">Value</TableHead>
                      <TableHead className="text-right">% of Portfolio</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {investors.map((item) => (
                      <TableRow key={item.superinvestor.id}>
                        <TableCell>
                          <Link
                            href={`/investors/${item.superinvestor.id}`}
                            className="hover:text-primary hover:underline"
                          >
                            <div className="font-medium">{item.superinvestor.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {item.superinvestor.firm}
                            </div>
                          </Link>
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(item.holding.shares)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(item.holding.value)}
                        </TableCell>
                        <TableCell className="text-right">
                          {item.holding.percentOfPortfolio.toFixed(1)}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Stocks Grid */}
      {!selectedStock && (
        <>
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          ) : filteredStocks.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No stocks found matching your search.</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 stagger-children">
              {filteredStocks.map((stock) => (
                <Card
                  key={stock.id}
                  className="cursor-pointer transition-all hover:shadow-lg hover:border-primary/50"
                  onClick={() => {
                    setSelectedStock(stock)
                    if (stock.ticker) {
                      fetchStockDetails(stock.ticker)
                    }
                  }}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{stock.ticker || 'N/A'}</CardTitle>
                        <CardDescription className="line-clamp-1">
                          {stock.companyName}
                        </CardDescription>
                      </div>
                      <Badge variant="secondary">
                        <Users className="mr-1 h-3 w-3" />
                        {stock.investorCount}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 text-sm">
                      <TrendingUp className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Total Value:</span>
                      <span className="font-medium">{formatCurrency(stock.totalValue)}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
