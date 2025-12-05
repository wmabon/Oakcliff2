'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency, formatNumber } from '@/lib/utils'
import { Search, Filter, Users, TrendingUp, X } from 'lucide-react'

interface Stock {
  id: string
  ticker?: string
  companyName: string
  investorCount: number
  totalValue: number
  totalShares: number
}

interface Filters {
  minInvestorCount: string
  maxInvestorCount: string
  minTotalValue: string
  maxTotalValue: string
}

export default function ScreenerPage() {
  const [stocks, setStocks] = useState<Stock[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<Filters>({
    minInvestorCount: '',
    maxInvestorCount: '',
    minTotalValue: '',
    maxTotalValue: ''
  })
  const [appliedFilters, setAppliedFilters] = useState<Filters>({
    minInvestorCount: '',
    maxInvestorCount: '',
    minTotalValue: '',
    maxTotalValue: ''
  })

  const fetchResults = async (filterParams: Filters) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filterParams.minInvestorCount) params.set('minInvestorCount', filterParams.minInvestorCount)
      if (filterParams.maxInvestorCount) params.set('maxInvestorCount', filterParams.maxInvestorCount)
      if (filterParams.minTotalValue) params.set('minTotalValue', filterParams.minTotalValue)
      if (filterParams.maxTotalValue) params.set('maxTotalValue', filterParams.maxTotalValue)

      const res = await fetch(`/api/screen?${params.toString()}`)
      const data = await res.json()
      setStocks(data.results || [])
    } catch (error) {
      console.error('Error fetching results:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchResults(appliedFilters)
  }, [])

  const handleApplyFilters = () => {
    setAppliedFilters(filters)
    fetchResults(filters)
  }

  const handleClearFilters = () => {
    const emptyFilters = {
      minInvestorCount: '',
      maxInvestorCount: '',
      minTotalValue: '',
      maxTotalValue: ''
    }
    setFilters(emptyFilters)
    setAppliedFilters(emptyFilters)
    fetchResults(emptyFilters)
  }

  const hasActiveFilters = Object.values(appliedFilters).some(v => v !== '')

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Stock Screener</h1>
        <p className="mt-2 text-muted-foreground">
          Filter stocks by investor popularity and total value held.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Investor Count */}
              <div className="space-y-4">
                <Label className="text-sm font-medium">Investor Count</Label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Input
                      type="number"
                      placeholder="Min"
                      value={filters.minInvestorCount}
                      onChange={(e) => setFilters(f => ({ ...f, minInvestorCount: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Input
                      type="number"
                      placeholder="Max"
                      value={filters.maxInvestorCount}
                      onChange={(e) => setFilters(f => ({ ...f, maxInvestorCount: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              {/* Total Value */}
              <div className="space-y-4">
                <Label className="text-sm font-medium">Total Value Held ($)</Label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Input
                      type="number"
                      placeholder="Min"
                      value={filters.minTotalValue}
                      onChange={(e) => setFilters(f => ({ ...f, minTotalValue: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Input
                      type="number"
                      placeholder="Max"
                      value={filters.maxTotalValue}
                      onChange={(e) => setFilters(f => ({ ...f, maxTotalValue: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-4">
                <Button className="w-full" onClick={handleApplyFilters}>
                  <Search className="mr-2 h-4 w-4" />
                  Apply Filters
                </Button>
                {hasActiveFilters && (
                  <Button variant="outline" className="w-full" onClick={handleClearFilters}>
                    <X className="mr-2 h-4 w-4" />
                    Clear Filters
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Results */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Results</CardTitle>
                  <CardDescription>
                    {loading ? 'Loading...' : `${stocks.length} stocks found`}
                  </CardDescription>
                </div>
                {hasActiveFilters && (
                  <div className="flex gap-2">
                    {appliedFilters.minInvestorCount && (
                      <Badge variant="secondary">
                        Min investors: {appliedFilters.minInvestorCount}
                      </Badge>
                    )}
                    {appliedFilters.maxInvestorCount && (
                      <Badge variant="secondary">
                        Max investors: {appliedFilters.maxInvestorCount}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-12" />
                  ))}
                </div>
              ) : stocks.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No stocks match your criteria.</p>
                  <Button variant="link" onClick={handleClearFilters}>
                    Clear filters
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Stock</TableHead>
                      <TableHead className="text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Users className="h-4 w-4" />
                          Investors
                        </div>
                      </TableHead>
                      <TableHead className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <TrendingUp className="h-4 w-4" />
                          Total Value
                        </div>
                      </TableHead>
                      <TableHead className="text-right">Total Shares</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stocks.map((stock) => (
                      <TableRow key={stock.id}>
                        <TableCell>
                          <Link
                            href={`/stocks?ticker=${stock.ticker}`}
                            className="hover:text-primary hover:underline"
                          >
                            <div className="font-medium">{stock.ticker || 'N/A'}</div>
                            <div className="text-sm text-muted-foreground line-clamp-1">
                              {stock.companyName}
                            </div>
                          </Link>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="secondary">{stock.investorCount}</Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(stock.totalValue)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(stock.totalShares)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
