import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "@/contexts/AuthContext"
import { Navigation } from "@/components/Navigation"
import { TooltipProvider } from "@/components/ui/tooltip"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
})

export const metadata: Metadata = {
  title: "ask13f - Track Superinvestor Portfolios",
  description: "Track and analyze 13F filings from legendary investors. Research like the best, invest with confidence.",
  keywords: ["13F", "SEC", "investing", "hedge funds", "portfolio tracking", "Warren Buffett", "superinvestors"],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <AuthProvider>
          <TooltipProvider>
            <div className="relative min-h-screen flex flex-col">
              <Navigation />
              <main className="flex-1">
                {children}
              </main>
              <footer className="border-t py-6 md:py-0">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-between gap-4 md:h-16 md:flex-row">
                  <p className="text-sm text-muted-foreground">
                    Data sourced from SEC EDGAR. Not financial advice.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Built with Next.js and love for value investing.
                  </p>
                </div>
              </footer>
            </div>
          </TooltipProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
