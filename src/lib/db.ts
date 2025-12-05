// Simple in-memory database with file persistence
// This approach works without Prisma's binary downloads

import fs from 'fs'
import path from 'path'

const DATA_FILE = path.join(process.cwd(), 'data', 'db.json')

export interface User {
  id: string
  email: string
  password: string
  name?: string
  createdAt: string
  updatedAt: string
}

export interface Superinvestor {
  id: string
  cik: string
  name: string
  firm: string
  description?: string
  imageUrl?: string
  totalValue: number
  holdingsCount: number
  lastUpdated?: string
  createdAt: string
  updatedAt: string
}

export interface Filing {
  id: string
  superinvestorId: string
  filingDate: string
  periodOfReport: string
  accessionNumber: string
  totalValue: number
  holdingsCount: number
  createdAt: string
}

export interface Holding {
  id: string
  filingId: string
  superinvestorId: string
  cusip: string
  ticker?: string
  companyName: string
  shares: number
  value: number
  percentOfPortfolio: number
  changeInShares: number
  changeType?: 'NEW' | 'ADD' | 'REDUCE' | 'SOLD' | 'UNCHANGED'
  createdAt: string
}

export interface Stock {
  id: string
  cusip: string
  ticker?: string
  companyName: string
  sector?: string
  industry?: string
  investorCount: number
  totalShares: number
  totalValue: number
  lastUpdated?: string
}

export interface Activity {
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
  createdAt: string
}

export interface PortfolioHolding {
  id: string
  userId: string
  ticker: string
  companyName?: string
  shares: number
  avgCost?: number
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface WatchlistItem {
  id: string
  userId: string
  ticker?: string
  superinvestorId?: string
  type: 'STOCK' | 'INVESTOR'
  createdAt: string
}

export interface Note {
  id: string
  userId: string
  ticker?: string
  superinvestorId?: string
  title?: string
  content: string
  createdAt: string
  updatedAt: string
}

export interface ScreeningFilter {
  id: string
  userId: string
  name: string
  filters: string
  createdAt: string
  updatedAt: string
}

interface Database {
  users: User[]
  superinvestors: Superinvestor[]
  filings: Filing[]
  holdings: Holding[]
  stocks: Stock[]
  activities: Activity[]
  portfolioHoldings: PortfolioHolding[]
  watchlistItems: WatchlistItem[]
  notes: Note[]
  screeningFilters: ScreeningFilter[]
}

const defaultDb: Database = {
  users: [],
  superinvestors: [],
  filings: [],
  holdings: [],
  stocks: [],
  activities: [],
  portfolioHoldings: [],
  watchlistItems: [],
  notes: [],
  screeningFilters: []
}

let dbCache: Database | null = null

function ensureDataDir(): void {
  const dataDir = path.join(process.cwd(), 'data')
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
  }
}

export function loadDb(): Database {
  if (dbCache) return dbCache

  try {
    ensureDataDir()
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf-8')
      dbCache = JSON.parse(data)
      return dbCache!
    }
  } catch (error) {
    console.error('Error loading database:', error)
  }

  dbCache = { ...defaultDb }
  return dbCache
}

export function saveDb(db: Database): void {
  ensureDataDir()
  dbCache = db
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2))
}

export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

// User functions
export function createUser(data: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): User {
  const db = loadDb()
  const user: User = {
    ...data,
    id: generateId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  db.users.push(user)
  saveDb(db)
  return user
}

export function findUserByEmail(email: string): User | undefined {
  const db = loadDb()
  return db.users.find(u => u.email === email)
}

export function findUserById(id: string): User | undefined {
  const db = loadDb()
  return db.users.find(u => u.id === id)
}

// Superinvestor functions
export function getAllSuperinvestors(): Superinvestor[] {
  const db = loadDb()
  return db.superinvestors
}

export function getSuperinvestorById(id: string): Superinvestor | undefined {
  const db = loadDb()
  return db.superinvestors.find(s => s.id === id)
}

export function getSuperinvestorByCik(cik: string): Superinvestor | undefined {
  const db = loadDb()
  return db.superinvestors.find(s => s.cik === cik)
}

export function upsertSuperinvestor(data: Omit<Superinvestor, 'id' | 'createdAt' | 'updatedAt'>): Superinvestor {
  const db = loadDb()
  const existing = db.superinvestors.find(s => s.cik === data.cik)

  if (existing) {
    Object.assign(existing, data, { updatedAt: new Date().toISOString() })
    saveDb(db)
    return existing
  }

  const superinvestor: Superinvestor = {
    ...data,
    id: generateId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  db.superinvestors.push(superinvestor)
  saveDb(db)
  return superinvestor
}

// Filing functions
export function getFilingsBySuperinvestor(superinvestorId: string): Filing[] {
  const db = loadDb()
  return db.filings
    .filter(f => f.superinvestorId === superinvestorId)
    .sort((a, b) => new Date(b.filingDate).getTime() - new Date(a.filingDate).getTime())
}

export function getLatestFiling(superinvestorId: string): Filing | undefined {
  const filings = getFilingsBySuperinvestor(superinvestorId)
  return filings[0]
}

export function upsertFiling(data: Omit<Filing, 'id' | 'createdAt'>): Filing {
  const db = loadDb()
  const existing = db.filings.find(f => f.accessionNumber === data.accessionNumber)

  if (existing) {
    Object.assign(existing, data)
    saveDb(db)
    return existing
  }

  const filing: Filing = {
    ...data,
    id: generateId(),
    createdAt: new Date().toISOString()
  }
  db.filings.push(filing)
  saveDb(db)
  return filing
}

// Holdings functions
export function getHoldingsByFiling(filingId: string): Holding[] {
  const db = loadDb()
  return db.holdings
    .filter(h => h.filingId === filingId)
    .sort((a, b) => b.value - a.value)
}

export function getLatestHoldingsBySuperinvestor(superinvestorId: string): Holding[] {
  const latestFiling = getLatestFiling(superinvestorId)
  if (!latestFiling) return []
  return getHoldingsByFiling(latestFiling.id)
}

export function upsertHolding(data: Omit<Holding, 'id' | 'createdAt'>): Holding {
  const db = loadDb()
  const existing = db.holdings.find(
    h => h.filingId === data.filingId && h.cusip === data.cusip
  )

  if (existing) {
    Object.assign(existing, data)
    saveDb(db)
    return existing
  }

  const holding: Holding = {
    ...data,
    id: generateId(),
    createdAt: new Date().toISOString()
  }
  db.holdings.push(holding)
  saveDb(db)
  return holding
}

// Stock functions
export function getAllStocks(): Stock[] {
  const db = loadDb()
  return db.stocks.sort((a, b) => b.investorCount - a.investorCount)
}

export function getStockByTicker(ticker: string): Stock | undefined {
  const db = loadDb()
  return db.stocks.find(s => s.ticker?.toUpperCase() === ticker.toUpperCase())
}

export function getStockByCusip(cusip: string): Stock | undefined {
  const db = loadDb()
  return db.stocks.find(s => s.cusip === cusip)
}

export function getInvestorsByStock(ticker: string): { superinvestor: Superinvestor; holding: Holding }[] {
  const db = loadDb()
  const results: { superinvestor: Superinvestor; holding: Holding }[] = []

  for (const superinvestor of db.superinvestors) {
    const latestFiling = getLatestFiling(superinvestor.id)
    if (!latestFiling) continue

    const holding = db.holdings.find(
      h => h.filingId === latestFiling.id &&
           h.ticker?.toUpperCase() === ticker.toUpperCase()
    )

    if (holding) {
      results.push({ superinvestor, holding })
    }
  }

  return results.sort((a, b) => b.holding.value - a.holding.value)
}

export function upsertStock(data: Omit<Stock, 'id'>): Stock {
  const db = loadDb()
  const existing = db.stocks.find(s => s.cusip === data.cusip)

  if (existing) {
    Object.assign(existing, data)
    saveDb(db)
    return existing
  }

  const stock: Stock = {
    ...data,
    id: generateId()
  }
  db.stocks.push(stock)
  saveDb(db)
  return stock
}

// Activity functions
export function getRecentActivities(limit: number = 50): Activity[] {
  const db = loadDb()
  return db.activities
    .sort((a, b) => new Date(b.filingDate).getTime() - new Date(a.filingDate).getTime())
    .slice(0, limit)
}

export function addActivity(data: Omit<Activity, 'id' | 'createdAt'>): Activity {
  const db = loadDb()
  const activity: Activity = {
    ...data,
    id: generateId(),
    createdAt: new Date().toISOString()
  }
  db.activities.push(activity)
  saveDb(db)
  return activity
}

// Portfolio functions
export function getUserPortfolio(userId: string): PortfolioHolding[] {
  const db = loadDb()
  return db.portfolioHoldings.filter(p => p.userId === userId)
}

export function addPortfolioHolding(data: Omit<PortfolioHolding, 'id' | 'createdAt' | 'updatedAt'>): PortfolioHolding {
  const db = loadDb()
  const existing = db.portfolioHoldings.find(
    p => p.userId === data.userId && p.ticker === data.ticker
  )

  if (existing) {
    Object.assign(existing, data, { updatedAt: new Date().toISOString() })
    saveDb(db)
    return existing
  }

  const holding: PortfolioHolding = {
    ...data,
    id: generateId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  db.portfolioHoldings.push(holding)
  saveDb(db)
  return holding
}

export function removePortfolioHolding(userId: string, ticker: string): boolean {
  const db = loadDb()
  const index = db.portfolioHoldings.findIndex(
    p => p.userId === userId && p.ticker === ticker
  )
  if (index >= 0) {
    db.portfolioHoldings.splice(index, 1)
    saveDb(db)
    return true
  }
  return false
}

// Watchlist functions
export function getUserWatchlist(userId: string): WatchlistItem[] {
  const db = loadDb()
  return db.watchlistItems.filter(w => w.userId === userId)
}

export function addWatchlistItem(data: Omit<WatchlistItem, 'id' | 'createdAt'>): WatchlistItem {
  const db = loadDb()
  const existing = db.watchlistItems.find(
    w => w.userId === data.userId &&
         w.ticker === data.ticker &&
         w.superinvestorId === data.superinvestorId
  )

  if (existing) return existing

  const item: WatchlistItem = {
    ...data,
    id: generateId(),
    createdAt: new Date().toISOString()
  }
  db.watchlistItems.push(item)
  saveDb(db)
  return item
}

export function removeWatchlistItem(userId: string, ticker?: string, superinvestorId?: string): boolean {
  const db = loadDb()
  const index = db.watchlistItems.findIndex(
    w => w.userId === userId &&
         w.ticker === ticker &&
         w.superinvestorId === superinvestorId
  )
  if (index >= 0) {
    db.watchlistItems.splice(index, 1)
    saveDb(db)
    return true
  }
  return false
}

// Notes functions
export function getUserNotes(userId: string, ticker?: string, superinvestorId?: string): Note[] {
  const db = loadDb()
  return db.notes.filter(n => {
    if (n.userId !== userId) return false
    if (ticker && n.ticker !== ticker) return false
    if (superinvestorId && n.superinvestorId !== superinvestorId) return false
    return true
  }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
}

export function addNote(data: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): Note {
  const db = loadDb()
  const note: Note = {
    ...data,
    id: generateId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  db.notes.push(note)
  saveDb(db)
  return note
}

export function updateNote(id: string, data: Partial<Note>): Note | undefined {
  const db = loadDb()
  const note = db.notes.find(n => n.id === id)
  if (note) {
    Object.assign(note, data, { updatedAt: new Date().toISOString() })
    saveDb(db)
    return note
  }
  return undefined
}

export function deleteNote(id: string): boolean {
  const db = loadDb()
  const index = db.notes.findIndex(n => n.id === id)
  if (index >= 0) {
    db.notes.splice(index, 1)
    saveDb(db)
    return true
  }
  return false
}

// Screening filter functions
export function getUserFilters(userId: string): ScreeningFilter[] {
  const db = loadDb()
  return db.screeningFilters.filter(f => f.userId === userId)
}

export function saveScreeningFilter(data: Omit<ScreeningFilter, 'id' | 'createdAt' | 'updatedAt'>): ScreeningFilter {
  const db = loadDb()
  const filter: ScreeningFilter = {
    ...data,
    id: generateId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  db.screeningFilters.push(filter)
  saveDb(db)
  return filter
}

export function deleteScreeningFilter(id: string): boolean {
  const db = loadDb()
  const index = db.screeningFilters.findIndex(f => f.id === id)
  if (index >= 0) {
    db.screeningFilters.splice(index, 1)
    saveDb(db)
    return true
  }
  return false
}
