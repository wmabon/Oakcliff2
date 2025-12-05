# ask13f

A modern web application for tracking superinvestor portfolios through SEC 13F filings. Built as a cleaner, more delightful alternative to dataroma.com.

## Features

### Superinvestor Tracking
- Track portfolios of legendary investors like Warren Buffett, Bill Ackman, Michael Burry, and more
- View current holdings with detailed position information
- See historical filing data from SEC EDGAR

### Stock Analysis
- Discover which stocks are popular among superinvestors
- View which investors hold a particular stock
- Sort by investor count and total value held

### Activity Feed
- Real-time activity feed showing recent portfolio changes
- Track new positions, increases, decreases, and exits
- Filter by date and activity type

### Stock Screener
- Filter stocks by number of investors holding them
- Set minimum/maximum value thresholds
- Save custom screening filters

### Personal Research Tools
- **Portfolio Tracking**: Enter your own holdings to compare with superinvestors
- **Watchlist**: Save stocks and investors you want to follow
- **Notes**: Keep research notes attached to stocks or investors

## Tech Stack

- **Frontend**: Next.js 14 with App Router, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui with Radix primitives
- **Data Source**: SEC EDGAR (free, no API key required)
- **Database**: JSON file-based storage (easily upgradable to SQLite/PostgreSQL)
- **Authentication**: JWT-based simple auth with bcrypt password hashing

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ask13f
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (optional - defaults are provided):
```bash
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
SEC_EDGAR_USER_AGENT="ask13f contact@example.com"
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   │   ├── auth/          # Authentication endpoints
│   │   ├── investors/     # Superinvestor data
│   │   ├── stocks/        # Stock data
│   │   ├── activities/    # Activity feed
│   │   ├── portfolio/     # User portfolio
│   │   ├── watchlist/     # User watchlist
│   │   ├── notes/         # User notes
│   │   └── screen/        # Stock screener
│   ├── investors/         # Investor list and detail pages
│   ├── stocks/            # Stock analysis page
│   ├── activity/          # Activity feed page
│   ├── screener/          # Stock screener page
│   ├── portfolio/         # User portfolio page
│   ├── watchlist/         # User watchlist page
│   ├── notes/             # User notes page
│   ├── login/             # Login page
│   └── register/          # Registration page
├── components/            # React components
│   └── ui/               # shadcn/ui components
├── contexts/              # React contexts (Auth)
└── lib/                   # Utility functions and services
    ├── utils.ts          # Helper functions
    ├── db.ts             # Database operations
    ├── auth.ts           # Authentication utilities
    ├── edgar.ts          # SEC EDGAR API integration
    └── seed-data.ts      # Sample superinvestor data
```

## Data Source

This application uses the SEC EDGAR API to fetch 13F filings. The API is free and does not require authentication, but does require a User-Agent header identifying your application.

13F filings are required quarterly disclosures for institutional investment managers with over $100 million in assets under management. The filings report equity holdings and are typically filed within 45 days of the end of each calendar quarter.

## Sample Data

The application comes pre-loaded with sample data for demonstration purposes, including:
- 20 well-known superinvestors with real CIK numbers
- Sample portfolio holdings for several investors
- Sample activity feed entries

When running in production, you can implement real-time syncing with SEC EDGAR to fetch actual filing data.

## Disclaimer

This application is for informational purposes only. The data shown is sourced from SEC EDGAR public filings and may have a lag of up to 45 days from the actual portfolio positions. This is not financial advice - always do your own research before making investment decisions.
