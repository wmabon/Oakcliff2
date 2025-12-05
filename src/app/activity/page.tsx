'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency, formatNumber, formatDate } from '@/lib/utils'
import {
  TrendingUp,
  TrendingDown,
  Plus,
  Minus,
  LogOut,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react'

interface Activity {
  id: string
  type: 'BUY' | 'SELL' | 'NEW_POSITION' | 'EXIT_POSITION' | 'INCREASE' | 'DECREASE'
  superinvestorId?: string
  superinvestorName: string
  ticker?: string
  companyName: string
  shares: number
  value: number
  changePercent?: number
  filingDate: string
}

const activityConfig = {
  NEW_POSITION: {
    icon: Plus,
    label: 'New Position',
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/10',
    badge: 'success' as const
  },
  INCREASE: {
    icon: ArrowUpRight,
    label: 'Increased',
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/10',
    badge: 'success' as const
  },
  BUY: {
    icon: TrendingUp,
    label: 'Bought',
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/10',
    badge: 'success' as const
  },
  EXIT_POSITION: {
    icon: LogOut,
    label: 'Exited',
    color: 'text-red-500',
    bgColor: 'bg-red-500/10',
    badge: 'destructive' as const
  },
  DECREASE: {
    icon: ArrowDownRight,
    label: 'Reduced',
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/10',
    badge: 'warning' as const
  },
  SELL: {
    icon: TrendingDown,
    label: 'Sold',
    color: 'text-red-500',
    bgColor: 'bg-red-500/10',
    badge: 'destructive' as const
  }
}

export default function ActivityPage() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchActivities() {
      try {
        const res = await fetch('/api/activities?limit=50')
        const data = await res.json()
        setActivities(data.activities || [])
      } catch (error) {
        console.error('Error fetching activities:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchActivities()
  }, [])

  // Group activities by date
  const groupedActivities = activities.reduce((groups, activity) => {
    const date = activity.filingDate.split('T')[0]
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(activity)
    return groups
  }, {} as Record<string, Activity[]>)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Activity Feed</h1>
        <p className="mt-2 text-muted-foreground">
          Recent portfolio changes from superinvestor 13F filings.
        </p>
      </div>

      {/* Activity Timeline */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : activities.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No recent activity to display.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedActivities).map(([date, dateActivities]) => (
            <div key={date}>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-primary" />
                {formatDate(date)}
              </h2>
              <div className="space-y-4 pl-4 border-l-2 border-muted">
                {dateActivities.map((activity) => {
                  const config = activityConfig[activity.type]
                  const Icon = config.icon

                  return (
                    <Card key={activity.id} className="ml-4 animate-slide-up">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          <div className={`p-2 rounded-full ${config.bgColor}`}>
                            <Icon className={`h-5 w-5 ${config.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-4">
                              <div>
                                <p className="font-medium">
                                  <span className="text-muted-foreground">
                                    {activity.superinvestorName}
                                  </span>{' '}
                                  <Badge variant={config.badge} className="mx-1">
                                    {config.label}
                                  </Badge>{' '}
                                  {activity.ticker ? (
                                    <Link
                                      href={`/stocks?ticker=${activity.ticker}`}
                                      className="text-primary hover:underline"
                                    >
                                      {activity.ticker}
                                    </Link>
                                  ) : (
                                    activity.companyName
                                  )}
                                </p>
                                {activity.ticker && (
                                  <p className="text-sm text-muted-foreground">
                                    {activity.companyName}
                                  </p>
                                )}
                              </div>
                              <div className="text-right">
                                <p className="font-semibold">
                                  {formatCurrency(Math.abs(activity.value))}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {formatNumber(Math.abs(activity.shares))} shares
                                </p>
                              </div>
                            </div>
                            {activity.changePercent !== undefined && activity.changePercent !== 0 && (
                              <p className={`text-sm mt-1 ${activity.changePercent > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                {activity.changePercent > 0 ? '+' : ''}{activity.changePercent.toFixed(1)}% change
                              </p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
