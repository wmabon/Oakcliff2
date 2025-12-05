'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/contexts/AuthContext'
import { formatCurrency, formatNumber } from '@/lib/utils'
import { Plus, Trash2, Briefcase, TrendingUp } from 'lucide-react'

interface PortfolioHolding {
  id: string
  ticker: string
  companyName?: string
  shares: number
  avgCost?: number
  notes?: string
}

export default function PortfolioPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [holdings, setHoldings] = useState<PortfolioHolding[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newHolding, setNewHolding] = useState({
    ticker: '',
    companyName: '',
    shares: '',
    avgCost: '',
    notes: ''
  })

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?redirect=/portfolio')
      return
    }

    if (user) {
      fetchPortfolio()
    }
  }, [user, authLoading, router])

  const fetchPortfolio = async () => {
    try {
      const res = await fetch('/api/portfolio')
      const data = await res.json()
      setHoldings(data.portfolio || [])
    } catch (error) {
      console.error('Error fetching portfolio:', error)
    } finally {
      setLoading(false)
    }
  }

  const addHolding = async () => {
    try {
      const res = await fetch('/api/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newHolding)
      })

      if (res.ok) {
        setDialogOpen(false)
        setNewHolding({ ticker: '', companyName: '', shares: '', avgCost: '', notes: '' })
        fetchPortfolio()
      }
    } catch (error) {
      console.error('Error adding holding:', error)
    }
  }

  const removeHolding = async (ticker: string) => {
    try {
      const res = await fetch(`/api/portfolio?ticker=${ticker}`, { method: 'DELETE' })
      if (res.ok) {
        fetchPortfolio()
      }
    } catch (error) {
      console.error('Error removing holding:', error)
    }
  }

  const totalValue = holdings.reduce((sum, h) => {
    if (h.avgCost) {
      return sum + h.shares * h.avgCost
    }
    return sum
  }, 0)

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
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Portfolio</h1>
          <p className="mt-2 text-muted-foreground">
            Track your personal holdings and compare with superinvestors.
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Holding
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Holding</DialogTitle>
              <DialogDescription>
                Add a stock to your portfolio to track and compare.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="ticker">Ticker Symbol *</Label>
                <Input
                  id="ticker"
                  placeholder="AAPL"
                  value={newHolding.ticker}
                  onChange={(e) => setNewHolding(h => ({ ...h, ticker: e.target.value.toUpperCase() }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name</Label>
                <Input
                  id="companyName"
                  placeholder="Apple Inc"
                  value={newHolding.companyName}
                  onChange={(e) => setNewHolding(h => ({ ...h, companyName: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="shares">Shares *</Label>
                  <Input
                    id="shares"
                    type="number"
                    placeholder="100"
                    value={newHolding.shares}
                    onChange={(e) => setNewHolding(h => ({ ...h, shares: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="avgCost">Avg Cost ($)</Label>
                  <Input
                    id="avgCost"
                    type="number"
                    step="0.01"
                    placeholder="150.00"
                    value={newHolding.avgCost}
                    onChange={(e) => setNewHolding(h => ({ ...h, avgCost: e.target.value }))}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Input
                  id="notes"
                  placeholder="Any notes about this position..."
                  value={newHolding.notes}
                  onChange={(e) => setNewHolding(h => ({ ...h, notes: e.target.value }))}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={addHolding} disabled={!newHolding.ticker || !newHolding.shares}>
                Add Holding
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Holdings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" />
              <span className="text-2xl font-bold">{holdings.length}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Value (at cost)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <span className="text-2xl font-bold">{formatCurrency(totalValue)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Holdings Table */}
      <Card>
        <CardHeader>
          <CardTitle>Holdings</CardTitle>
          <CardDescription>Your portfolio positions</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : holdings.length === 0 ? (
            <div className="text-center py-12">
              <Briefcase className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No holdings yet.</p>
              <p className="text-sm text-muted-foreground">
                Add your first holding to start tracking your portfolio.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Stock</TableHead>
                  <TableHead className="text-right">Shares</TableHead>
                  <TableHead className="text-right">Avg Cost</TableHead>
                  <TableHead className="text-right">Value</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {holdings.map((holding) => (
                  <TableRow key={holding.id}>
                    <TableCell>
                      <div className="font-medium">{holding.ticker}</div>
                      {holding.companyName && (
                        <div className="text-sm text-muted-foreground">
                          {holding.companyName}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatNumber(holding.shares)}
                    </TableCell>
                    <TableCell className="text-right">
                      {holding.avgCost ? `$${holding.avgCost.toFixed(2)}` : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      {holding.avgCost
                        ? formatCurrency(holding.shares * holding.avgCost)
                        : '-'}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {holding.notes || '-'}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => removeHolding(holding.ticker)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
