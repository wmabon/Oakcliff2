'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency, formatNumber, formatPercent, formatDate } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Minus,
  Star,
  StarOff,
  FileText,
  Calendar,
  Briefcase,
  ExternalLink
} from 'lucide-react'

interface Holding {
  id: string
  ticker?: string
  companyName: string
  shares: number
  value: number
  percentOfPortfolio: number
  changeInShares: number
  changeType?: string
}

interface Filing {
  id: string
  filingDate: string
  periodOfReport: string
  accessionNumber: string
  totalValue: number
  holdingsCount: number
}

interface Superinvestor {
  id: string
  cik: string
  name: string
  firm: string
  description?: string
  totalValue: number
  holdingsCount: number
  lastUpdated?: string
}

export default function InvestorPage() {
  const params = useParams()
  const { user } = useAuth()
  const [investor, setInvestor] = useState<Superinvestor | null>(null)
  const [holdings, setHoldings] = useState<Holding[]>([])
  const [filings, setFilings] = useState<Filing[]>([])
  const [loading, setLoading] = useState(true)
  const [isWatched, setIsWatched] = useState(false)

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(`/api/investors/${params.id}`)
        const data = await res.json()
        setInvestor(data.investor)
        setHoldings(data.holdings || [])
        setFilings(data.filings || [])
      } catch (error) {
        console.error('Error fetching investor:', error)
      } finally {
        setLoading(false)
      }
    }
    if (params.id) {
      fetchData()
    }
  }, [params.id])

  const toggleWatchlist = async () => {
    if (!user) return

    try {
      if (isWatched) {
        await fetch(`/api/watchlist?superinvestorId=${params.id}`, { method: 'DELETE' })
      } else {
        await fetch('/api/watchlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ superinvestorId: params.id, type: 'INVESTOR' })
        })
      }
      setIsWatched(!isWatched)
    } catch (error) {
      console.error('Error toggling watchlist:', error)
    }
  }

  const getChangeIcon = (changeType?: string) => {
    switch (changeType) {
      case 'NEW':
      case 'ADD':
        return <TrendingUp className="h-4 w-4 text-emerald-500" />
      case 'REDUCE':
      case 'SOLD':
        return <TrendingDown className="h-4 w-4 text-red-500" />
      default:
        return <Minus className="h-4 w-4 text-muted-foreground" />
    }
  }

  const getChangeBadge = (changeType?: string) => {
    switch (changeType) {
      case 'NEW':
        return <Badge variant="success">New</Badge>
      case 'ADD':
        return <Badge variant="success">Added</Badge>
      case 'REDUCE':
        return <Badge variant="warning">Reduced</Badge>
      case 'SOLD':
        return <Badge variant="destructive">Sold</Badge>
      default:
        return <Badge variant="secondary">Unchanged</Badge>
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-8 w-32 mb-8" />
        <Skeleton className="h-48 w-full mb-8" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (!investor) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold">Investor not found</h1>
          <p className="text-muted-foreground mt-2">The investor you&apos;re looking for doesn&apos;t exist.</p>
          <Button asChild className="mt-4">
            <Link href="/investors">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Investors
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Back link */}
      <Link
        href="/investors"
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Investors
      </Link>

      {/* Investor Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 mb-8">
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-2xl">
            {investor.name[0]}
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{investor.name}</h1>
            <p className="text-lg text-muted-foreground">{investor.firm}</p>
            {investor.description && (
              <p className="mt-2 text-muted-foreground max-w-2xl">{investor.description}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {user && (
            <Button
              variant={isWatched ? "default" : "outline"}
              onClick={toggleWatchlist}
            >
              {isWatched ? (
                <>
                  <Star className="mr-2 h-4 w-4 fill-current" />
                  Watching
                </>
              ) : (
                <>
                  <StarOff className="mr-2 h-4 w-4" />
                  Watch
                </>
              )}
            </Button>
          )}
          <Button variant="outline" asChild>
            <a
              href={`https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${investor.cik}&type=13F&dateb=&owner=include&count=40`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              SEC Filing
            </a>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Portfolio Value</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <span className="text-2xl font-bold">{formatCurrency(investor.totalValue)}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Holdings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" />
              <span className="text-2xl font-bold">{investor.holdingsCount}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Last Updated</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              <span className="text-2xl font-bold">
                {investor.lastUpdated ? formatDate(investor.lastUpdated) : 'N/A'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="holdings" className="space-y-6">
        <TabsList>
          <TabsTrigger value="holdings">Holdings</TabsTrigger>
          <TabsTrigger value="filings">Filing History</TabsTrigger>
        </TabsList>

        <TabsContent value="holdings">
          <Card>
            <CardHeader>
              <CardTitle>Current Holdings</CardTitle>
              <CardDescription>
                Holdings from the most recent 13F filing
              </CardDescription>
            </CardHeader>
            <CardContent>
              {holdings.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">
                  No holdings data available
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Company</TableHead>
                      <TableHead className="text-right">Shares</TableHead>
                      <TableHead className="text-right">Value</TableHead>
                      <TableHead className="text-right">% of Portfolio</TableHead>
                      <TableHead className="text-center">Change</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {holdings.map((holding) => (
                      <TableRow key={holding.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getChangeIcon(holding.changeType)}
                            <div>
                              <div className="font-medium">
                                {holding.ticker ? (
                                  <Link
                                    href={`/stocks?ticker=${holding.ticker}`}
                                    className="hover:text-primary hover:underline"
                                  >
                                    {holding.ticker}
                                  </Link>
                                ) : (
                                  holding.companyName
                                )}
                              </div>
                              {holding.ticker && (
                                <div className="text-sm text-muted-foreground">
                                  {holding.companyName}
                                </div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(holding.shares)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(holding.value)}
                        </TableCell>
                        <TableCell className="text-right">
                          {holding.percentOfPortfolio.toFixed(1)}%
                        </TableCell>
                        <TableCell className="text-center">
                          {getChangeBadge(holding.changeType)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="filings">
          <Card>
            <CardHeader>
              <CardTitle>Filing History</CardTitle>
              <CardDescription>
                Historical 13F filings from SEC EDGAR
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filings.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">
                  No filing history available
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Filing Date</TableHead>
                      <TableHead>Report Period</TableHead>
                      <TableHead className="text-right">Portfolio Value</TableHead>
                      <TableHead className="text-right">Holdings</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filings.map((filing) => (
                      <TableRow key={filing.id}>
                        <TableCell>{formatDate(filing.filingDate)}</TableCell>
                        <TableCell>{formatDate(filing.periodOfReport)}</TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(filing.totalValue)}
                        </TableCell>
                        <TableCell className="text-right">
                          {filing.holdingsCount}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" asChild>
                            <a
                              href={`https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${investor.cik}&type=13F&dateb=&owner=include&count=40`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <FileText className="h-4 w-4" />
                            </a>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
