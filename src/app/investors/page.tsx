'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Search, TrendingUp, Briefcase, Calendar } from 'lucide-react'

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

export default function InvestorsPage() {
  const [investors, setInvestors] = useState<Superinvestor[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    async function fetchInvestors() {
      try {
        const res = await fetch('/api/investors')
        const data = await res.json()
        setInvestors(data.investors || [])
      } catch (error) {
        console.error('Error fetching investors:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchInvestors()
  }, [])

  const filteredInvestors = investors.filter(investor =>
    investor.name.toLowerCase().includes(search.toLowerCase()) ||
    investor.firm.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Superinvestors</h1>
        <p className="mt-2 text-muted-foreground">
          Track the portfolios of legendary investors through their 13F filings.
        </p>
      </div>

      {/* Search */}
      <div className="mb-8">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search investors..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Investors Grid */}
      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredInvestors.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No investors found matching your search.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 stagger-children">
          {filteredInvestors.map((investor) => (
            <Link key={investor.id} href={`/investors/${investor.id}`}>
              <Card className="h-full transition-all hover:shadow-lg hover:border-primary/50 cursor-pointer">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-lg">
                      {investor.name[0]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <CardTitle className="text-lg truncate">{investor.name}</CardTitle>
                      <CardDescription className="truncate">{investor.firm}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {investor.description && (
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {investor.description}
                    </p>
                  )}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Portfolio Value</p>
                        <p className="font-semibold">{formatCurrency(investor.totalValue)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Holdings</p>
                        <p className="font-semibold">{investor.holdingsCount}</p>
                      </div>
                    </div>
                  </div>
                  {investor.lastUpdated && (
                    <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      Updated {formatDate(investor.lastUpdated)}
                    </div>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
