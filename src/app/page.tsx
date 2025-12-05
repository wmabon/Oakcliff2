import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Users,
  TrendingUp,
  Activity,
  Search,
  ArrowRight,
  Zap
} from 'lucide-react'

const features = [
  {
    icon: Users,
    title: 'Track Superinvestors',
    description: 'Follow the portfolios of legendary investors like Warren Buffett, Bill Ackman, and Michael Burry.',
    href: '/investors'
  },
  {
    icon: TrendingUp,
    title: 'Stock Analysis',
    description: 'See which stocks are popular among top investors and discover new opportunities.',
    href: '/stocks'
  },
  {
    icon: Activity,
    title: 'Real-time Activity',
    description: 'Stay updated with the latest buys, sells, and portfolio changes from 13F filings.',
    href: '/activity'
  },
  {
    icon: Search,
    title: 'Smart Screener',
    description: 'Filter stocks by investor count, portfolio value, and more to find your next investment.',
    href: '/screener'
  }
]

const highlights = [
  { label: 'Investors Tracked', value: '20+' },
  { label: 'Holdings Analyzed', value: '1,000+' },
  { label: 'Data Updated', value: 'Quarterly' },
  { label: 'Free Forever', value: '100%' }
]

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-primary/5 via-background to-background">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="secondary" className="mb-4">
              Powered by SEC EDGAR Data
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              Research like the{' '}
              <span className="text-primary">best investors</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Track the portfolios of legendary investors. Analyze their latest 13F filings.
              Make informed investment decisions based on what the pros are buying.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Button size="lg" asChild>
                <Link href="/investors">
                  Explore Investors
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/activity">
                  View Activity
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-b py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {highlights.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-bold text-primary">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything you need to invest smarter
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Powerful tools to track, analyze, and learn from the world&apos;s best investors.
            </p>
          </div>

          <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <Card key={feature.title} className="group relative overflow-hidden transition-all hover:shadow-lg">
                <CardHeader>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link
                    href={feature.href}
                    className="inline-flex items-center text-sm font-medium text-primary hover:underline"
                  >
                    Learn more
                    <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="border-t bg-muted/50 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              How it works
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Understanding 13F filings has never been easier.
            </p>
          </div>

          <div className="mt-16 grid gap-8 md:grid-cols-3">
            <div className="relative text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold">
                1
              </div>
              <h3 className="mt-6 text-xl font-semibold">SEC Files 13F</h3>
              <p className="mt-2 text-muted-foreground">
                Institutional investors managing over $100M must disclose their holdings quarterly.
              </p>
            </div>
            <div className="relative text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold">
                2
              </div>
              <h3 className="mt-6 text-xl font-semibold">We Parse & Analyze</h3>
              <p className="mt-2 text-muted-foreground">
                Our system automatically processes filings and calculates changes from previous quarters.
              </p>
            </div>
            <div className="relative text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold">
                3
              </div>
              <h3 className="mt-6 text-xl font-semibold">You Research</h3>
              <p className="mt-2 text-muted-foreground">
                Explore portfolios, track your own holdings, and make informed investment decisions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-20 text-center sm:px-16">
            <h2 className="text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl">
              Ready to invest like a pro?
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg text-primary-foreground/80">
              Create a free account to track your portfolio, save watchlists, and take notes on your research.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Button size="lg" variant="secondary" asChild>
                <Link href="/register">
                  Get Started Free
                  <Zap className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent text-primary-foreground border-primary-foreground/20 hover:bg-primary-foreground/10" asChild>
                <Link href="/investors">
                  Browse Investors
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Investors Preview */}
      <section className="border-t py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Featured Investors</h2>
              <p className="mt-2 text-muted-foreground">
                Some of the legendary investors we track.
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/investors">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              { name: 'Warren Buffett', firm: 'Berkshire Hathaway', description: 'The Oracle of Omaha' },
              { name: 'Bill Ackman', firm: 'Pershing Square', description: 'Activist investor' },
              { name: 'Michael Burry', firm: 'Scion Asset Management', description: 'The Big Short' }
            ].map((investor) => (
              <Card key={investor.name} className="transition-all hover:shadow-md">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-lg">
                      {investor.name[0]}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{investor.name}</CardTitle>
                      <CardDescription>{investor.firm}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{investor.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
