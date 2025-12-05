'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/contexts/AuthContext'
import { formatCurrency } from '@/lib/utils'
import { Star, Trash2, Users, TrendingUp, ExternalLink } from 'lucide-react'

interface WatchlistItem {
  id: string
  type: 'STOCK' | 'INVESTOR'
  ticker?: string
  superinvestorId?: string
  investor?: {
    id: string
    name: string
    firm: string
    totalValue: number
  }
  stock?: {
    ticker: string
    companyName: string
    investorCount: number
    totalValue: number
  }
}

export default function WatchlistPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?redirect=/watchlist')
      return
    }

    if (user) {
      fetchWatchlist()
    }
  }, [user, authLoading, router])

  const fetchWatchlist = async () => {
    try {
      const res = await fetch('/api/watchlist')
      const data = await res.json()
      setWatchlist(data.watchlist || [])
    } catch (error) {
      console.error('Error fetching watchlist:', error)
    } finally {
      setLoading(false)
    }
  }

  const removeFromWatchlist = async (item: WatchlistItem) => {
    try {
      const params = new URLSearchParams()
      if (item.ticker) params.set('ticker', item.ticker)
      if (item.superinvestorId) params.set('superinvestorId', item.superinvestorId)

      const res = await fetch(`/api/watchlist?${params.toString()}`, { method: 'DELETE' })
      if (res.ok) {
        fetchWatchlist()
      }
    } catch (error) {
      console.error('Error removing from watchlist:', error)
    }
  }

  const stocks = watchlist.filter(item => item.type === 'STOCK')
  const investors = watchlist.filter(item => item.type === 'INVESTOR')

  if (authLoading || (!user && !authLoading)) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-8 w-48 mb-8" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Watchlist</h1>
        <p className="mt-2 text-muted-foreground">
          Track stocks and investors you&apos;re interested in.
        </p>
      </div>

      <Tabs defaultValue="stocks" className="space-y-6">
        <TabsList>
          <TabsTrigger value="stocks" className="gap-2">
            <TrendingUp className="h-4 w-4" />
            Stocks ({stocks.length})
          </TabsTrigger>
          <TabsTrigger value="investors" className="gap-2">
            <Users className="h-4 w-4" />
            Investors ({investors.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="stocks">
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          ) : stocks.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Star className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No stocks in your watchlist.</p>
                <Button asChild variant="link">
                  <Link href="/stocks">Browse stocks</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {stocks.map((item) => (
                <Card key={item.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{item.stock?.ticker || item.ticker}</CardTitle>
                        <CardDescription>
                          {item.stock?.companyName || 'Unknown'}
                        </CardDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => removeFromWatchlist(item)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {item.stock && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Investors</span>
                          <span className="font-medium">{item.stock.investorCount}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Total Value</span>
                          <span className="font-medium">{formatCurrency(item.stock.totalValue)}</span>
                        </div>
                      </div>
                    )}
                    <Button variant="outline" className="w-full mt-4" asChild>
                      <Link href={`/stocks?ticker=${item.ticker}`}>
                        <ExternalLink className="mr-2 h-4 w-4" />
                        View Details
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="investors">
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          ) : investors.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Star className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No investors in your watchlist.</p>
                <Button asChild variant="link">
                  <Link href="/investors">Browse investors</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {investors.map((item) => (
                <Card key={item.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">
                          {item.investor?.name?.[0] || '?'}
                        </div>
                        <div>
                          <CardTitle className="text-lg">
                            {item.investor?.name || 'Unknown'}
                          </CardTitle>
                          <CardDescription>
                            {item.investor?.firm || ''}
                          </CardDescription>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => removeFromWatchlist(item)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {item.investor && (
                      <div className="flex justify-between text-sm mb-4">
                        <span className="text-muted-foreground">Portfolio Value</span>
                        <span className="font-medium">{formatCurrency(item.investor.totalValue)}</span>
                      </div>
                    )}
                    <Button variant="outline" className="w-full" asChild>
                      <Link href={`/investors/${item.superinvestorId}`}>
                        <ExternalLink className="mr-2 h-4 w-4" />
                        View Portfolio
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
