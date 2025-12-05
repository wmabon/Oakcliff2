// Seed data for well-known superinvestors
// CIK numbers are real - from SEC EDGAR

export interface SuperinvestorSeed {
  cik: string
  name: string
  firm: string
  description: string
  imageUrl?: string
}

export const SUPERINVESTORS: SuperinvestorSeed[] = [
  {
    cik: '1067983',
    name: 'Warren Buffett',
    firm: 'Berkshire Hathaway',
    description: 'The Oracle of Omaha. CEO of Berkshire Hathaway. Known for value investing and long-term holdings.'
  },
  {
    cik: '1649339',
    name: 'Bill Ackman',
    firm: 'Pershing Square Capital',
    description: 'Founder of Pershing Square. Known for activist investing and concentrated portfolio.'
  },
  {
    cik: '1336528',
    name: 'David Einhorn',
    firm: 'Greenlight Capital',
    description: 'Founder of Greenlight Capital. Known for value investing and short selling.'
  },
  {
    cik: '1037389',
    name: 'Seth Klarman',
    firm: 'Baupost Group',
    description: 'Founder of Baupost Group. Author of "Margin of Safety". Deep value investor.'
  },
  {
    cik: '1350694',
    name: 'David Tepper',
    firm: 'Appaloosa Management',
    description: 'Founder of Appaloosa Management. Known for distressed debt investing.'
  },
  {
    cik: '1029160',
    name: 'Carl Icahn',
    firm: 'Icahn Enterprises',
    description: 'Legendary activist investor. Known for taking large stakes and pushing for change.'
  },
  {
    cik: '1061768',
    name: 'Howard Marks',
    firm: 'Oaktree Capital',
    description: 'Co-founder of Oaktree Capital. Known for credit investing and market wisdom.'
  },
  {
    cik: '1167483',
    name: 'Chase Coleman',
    firm: 'Tiger Global Management',
    description: 'Founder of Tiger Global. Tiger Cub focused on technology investments.'
  },
  {
    cik: '1510607',
    name: 'Philippe Laffont',
    firm: 'Coatue Management',
    description: 'Founder of Coatue Management. Tiger Cub specializing in technology.'
  },
  {
    cik: '1159159',
    name: 'Ken Griffin',
    firm: 'Citadel Advisors',
    description: 'Founder of Citadel. One of the largest hedge funds in the world.'
  },
  {
    cik: '1273087',
    name: 'Dan Loeb',
    firm: 'Third Point',
    description: 'Founder of Third Point. Activist investor known for public letters.'
  },
  {
    cik: '1336545',
    name: 'Bill Gates',
    firm: 'Bill & Melinda Gates Foundation',
    description: 'Microsoft co-founder. Foundation manages significant equity portfolio.'
  },
  {
    cik: '921669',
    name: 'Michael Burry',
    firm: 'Scion Asset Management',
    description: 'Founder of Scion. Famous for predicting 2008 financial crisis. Featured in "The Big Short".'
  },
  {
    cik: '1061165',
    name: 'Ray Dalio',
    firm: 'Bridgewater Associates',
    description: 'Founder of Bridgewater. Largest hedge fund in the world. Pioneer of risk parity.'
  },
  {
    cik: '1103804',
    name: 'Stanley Druckenmiller',
    firm: 'Duquesne Family Office',
    description: 'Legendary macro investor. Former Soros Fund Management partner.'
  },
  {
    cik: '1040273',
    name: 'Lee Ainslie',
    firm: 'Maverick Capital',
    description: 'Founder of Maverick Capital. Tiger Cub with long/short equity focus.'
  },
  {
    cik: '1112520',
    name: 'Steve Mandel',
    firm: 'Lone Pine Capital',
    description: 'Founder of Lone Pine Capital. Tiger Cub known for concentrated growth investing.'
  },
  {
    cik: '1540903',
    name: 'Terry Smith',
    firm: 'Fundsmith',
    description: 'Founder of Fundsmith. Known for buy and hold quality investing.'
  },
  {
    cik: '1048445',
    name: 'Bruce Berkowitz',
    firm: 'Fairholme Capital',
    description: 'Founder of Fairholme. Deep value investor with concentrated portfolio.'
  },
  {
    cik: '1079114',
    name: 'Mohnish Pabrai',
    firm: 'Pabrai Investment Funds',
    description: 'Founder of Pabrai Funds. Value investor inspired by Buffett and Munger.'
  }
]

// Sample holdings data for demo (when EDGAR API isn't accessible)
export const SAMPLE_HOLDINGS = {
  '1067983': [ // Berkshire Hathaway
    { cusip: '037833100', ticker: 'AAPL', companyName: 'Apple Inc', shares: 915560382, value: 174302000000, percentOfPortfolio: 49.2 },
    { cusip: '084670702', ticker: 'BAC', companyName: 'Bank of America Corp', shares: 1032852006, value: 29533000000, percentOfPortfolio: 8.3 },
    { cusip: '023135106', ticker: 'AMZN', companyName: 'Amazon.com Inc', shares: 10000000, value: 17879000000, percentOfPortfolio: 5.0 },
    { cusip: '191216100', ticker: 'KO', companyName: 'Coca-Cola Co', shares: 400000000, value: 24984000000, percentOfPortfolio: 7.1 },
    { cusip: '30231G102', ticker: 'AXP', companyName: 'American Express Co', shares: 151610700, value: 28571000000, percentOfPortfolio: 8.1 },
    { cusip: '126650100', ticker: 'CVX', companyName: 'Chevron Corp', shares: 118610534, value: 17544000000, percentOfPortfolio: 5.0 },
    { cusip: '68389X105', ticker: 'OXY', companyName: 'Occidental Petroleum', shares: 248018128, value: 14277000000, percentOfPortfolio: 4.0 },
    { cusip: '459200101', ticker: 'KHC', companyName: 'Kraft Heinz Co', shares: 325634818, value: 11291000000, percentOfPortfolio: 3.2 },
    { cusip: '571903202', ticker: 'MCO', companyName: 'Moodys Corp', shares: 24669778, value: 10935000000, percentOfPortfolio: 3.1 },
    { cusip: '29670G102', ticker: 'DVA', companyName: 'DaVita Inc', shares: 36095570, value: 3812000000, percentOfPortfolio: 1.1 }
  ],
  '1649339': [ // Pershing Square
    { cusip: '125509109', ticker: 'CMG', companyName: 'Chipotle Mexican Grill', shares: 2986767, value: 9156000000, percentOfPortfolio: 15.8 },
    { cusip: '45687V106', ticker: 'HLT', companyName: 'Hilton Worldwide', shares: 10042831, value: 2241000000, percentOfPortfolio: 3.9 },
    { cusip: '902973304', ticker: 'UBER', companyName: 'Uber Technologies', shares: 30000000, value: 2310000000, percentOfPortfolio: 4.0 },
    { cusip: '742718109', ticker: 'LOW', companyName: 'Lowes Companies', shares: 8000000, value: 2021000000, percentOfPortfolio: 3.5 },
    { cusip: '00507V109', ticker: 'GOOGL', companyName: 'Alphabet Inc', shares: 7000000, value: 1204000000, percentOfPortfolio: 2.1 }
  ],
  '921669': [ // Scion Asset Management (Michael Burry)
    { cusip: '007903107', ticker: 'AMD', companyName: 'Advanced Micro Devices', shares: 500000, value: 77500000, percentOfPortfolio: 8.2 },
    { cusip: '02079K305', ticker: 'GOOG', companyName: 'Alphabet Inc Class C', shares: 100000, value: 17200000, percentOfPortfolio: 1.8 },
    { cusip: '67066G104', ticker: 'NVDA', companyName: 'NVIDIA Corporation', shares: 50000, value: 61250000, percentOfPortfolio: 6.5 },
    { cusip: '78462F103', ticker: 'SPY', companyName: 'SPDR S&P 500 ETF Trust', shares: 100000, value: 58800000, percentOfPortfolio: 6.2 },
    { cusip: '594918104', ticker: 'MSFT', companyName: 'Microsoft Corp', shares: 150000, value: 63000000, percentOfPortfolio: 6.7 }
  ]
}

// Sample activities for the activity feed
export const SAMPLE_ACTIVITIES = [
  {
    type: 'NEW_POSITION' as const,
    superinvestorName: 'Warren Buffett',
    ticker: 'OXY',
    companyName: 'Occidental Petroleum',
    shares: 248018128,
    value: 14277000000,
    changePercent: 100,
    filingDate: '2024-11-14'
  },
  {
    type: 'INCREASE' as const,
    superinvestorName: 'Bill Ackman',
    ticker: 'CMG',
    companyName: 'Chipotle Mexican Grill',
    shares: 500000,
    value: 1532000000,
    changePercent: 20.1,
    filingDate: '2024-11-14'
  },
  {
    type: 'DECREASE' as const,
    superinvestorName: 'Michael Burry',
    ticker: 'GOOGL',
    companyName: 'Alphabet Inc',
    shares: -50000,
    value: -8600000,
    changePercent: -33.3,
    filingDate: '2024-11-14'
  },
  {
    type: 'NEW_POSITION' as const,
    superinvestorName: 'David Einhorn',
    ticker: 'NVDA',
    companyName: 'NVIDIA Corporation',
    shares: 200000,
    value: 245000000,
    changePercent: 100,
    filingDate: '2024-11-13'
  },
  {
    type: 'EXIT_POSITION' as const,
    superinvestorName: 'Seth Klarman',
    ticker: 'META',
    companyName: 'Meta Platforms',
    shares: -100000,
    value: -58900000,
    changePercent: -100,
    filingDate: '2024-11-12'
  },
  {
    type: 'INCREASE' as const,
    superinvestorName: 'Carl Icahn',
    ticker: 'CVX',
    companyName: 'Chevron Corp',
    shares: 1000000,
    value: 147900000,
    changePercent: 15.2,
    filingDate: '2024-11-11'
  }
]
