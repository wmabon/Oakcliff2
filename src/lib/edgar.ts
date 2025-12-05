// SEC EDGAR API integration for 13F filings
// API Documentation: https://www.sec.gov/edgar/searchedgar/accessing-edgar-data.htm

const SEC_BASE_URL = 'https://data.sec.gov'
const SEC_SEARCH_URL = 'https://efts.sec.gov/LATEST/search-index'
const USER_AGENT = process.env.SEC_EDGAR_USER_AGENT || 'ask13f contact@example.com'

interface EdgarFiling {
  accessionNumber: string
  filingDate: string
  reportDate: string
  form: string
  size: string
  primaryDocument: string
}

interface EdgarCompanyInfo {
  cik: string
  name: string
  filings: {
    recent: {
      accessionNumber: string[]
      filingDate: string[]
      reportDate: string[]
      form: string[]
      primaryDocument: string[]
    }
  }
}

interface InfoTableEntry {
  nameOfIssuer: string
  titleOfClass: string
  cusip: string
  value: number
  shrsOrPrnAmt: {
    sshPrnamt: number
    sshPrnamtType: string
  }
  investmentDiscretion: string
  votingAuthority: {
    sole: number
    shared: number
    none: number
  }
}

// Rate limiting helper
let lastRequestTime = 0
const MIN_REQUEST_INTERVAL = 100 // SEC recommends max 10 requests per second

async function throttledFetch(url: string): Promise<Response> {
  const now = Date.now()
  const timeSinceLastRequest = now - lastRequestTime

  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    await new Promise(resolve => setTimeout(resolve, MIN_REQUEST_INTERVAL - timeSinceLastRequest))
  }

  lastRequestTime = Date.now()

  const response = await fetch(url, {
    headers: {
      'User-Agent': USER_AGENT,
      'Accept': 'application/json'
    }
  })

  if (!response.ok) {
    throw new Error(`SEC API error: ${response.status} ${response.statusText}`)
  }

  return response
}

// Format CIK with leading zeros (SEC requires 10 digits)
export function formatCik(cik: string): string {
  return cik.replace(/^0+/, '').padStart(10, '0')
}

// Get company information and recent filings
export async function getCompanyInfo(cik: string): Promise<EdgarCompanyInfo | null> {
  try {
    const formattedCik = formatCik(cik)
    const url = `${SEC_BASE_URL}/submissions/CIK${formattedCik}.json`
    const response = await throttledFetch(url)
    return await response.json()
  } catch (error) {
    console.error(`Error fetching company info for CIK ${cik}:`, error)
    return null
  }
}

// Get 13F filings for a company
export async function get13FFilings(cik: string, limit: number = 10): Promise<EdgarFiling[]> {
  const companyInfo = await getCompanyInfo(cik)
  if (!companyInfo) return []

  const filings: EdgarFiling[] = []
  const recent = companyInfo.filings.recent

  for (let i = 0; i < recent.form.length && filings.length < limit; i++) {
    if (recent.form[i] === '13F-HR' || recent.form[i] === '13F-HR/A') {
      filings.push({
        accessionNumber: recent.accessionNumber[i],
        filingDate: recent.filingDate[i],
        reportDate: recent.reportDate[i],
        form: recent.form[i],
        size: '',
        primaryDocument: recent.primaryDocument[i]
      })
    }
  }

  return filings
}

// Format accession number for URL
function formatAccessionNumber(accessionNumber: string): string {
  return accessionNumber.replace(/-/g, '')
}

// Parse 13F information table XML
export async function parse13FHoldings(cik: string, accessionNumber: string): Promise<InfoTableEntry[]> {
  try {
    const formattedCik = formatCik(cik)
    const formattedAccession = formatAccessionNumber(accessionNumber)

    // Try to get the infotable.xml file
    const baseUrl = `${SEC_BASE_URL}/Archives/edgar/data/${formattedCik}/${formattedAccession}`

    // First, get the filing index to find the information table file
    const indexUrl = `${baseUrl}/index.json`
    const indexResponse = await throttledFetch(indexUrl)
    const indexData = await indexResponse.json()

    // Find the information table file
    let infoTableFile = ''
    for (const item of indexData.directory.item) {
      const name = item.name.toLowerCase()
      if (name.includes('infotable') && name.endsWith('.xml')) {
        infoTableFile = item.name
        break
      }
    }

    if (!infoTableFile) {
      // Try alternative naming
      for (const item of indexData.directory.item) {
        const name = item.name.toLowerCase()
        if (name.includes('13f') && name.endsWith('.xml') && !name.includes('primary')) {
          infoTableFile = item.name
          break
        }
      }
    }

    if (!infoTableFile) {
      console.warn(`No information table found for ${accessionNumber}`)
      return []
    }

    // Fetch and parse the information table
    const infoTableUrl = `${baseUrl}/${infoTableFile}`
    const xmlResponse = await throttledFetch(infoTableUrl)
    const xmlText = await xmlResponse.text()

    return parseInfoTableXml(xmlText)
  } catch (error) {
    console.error(`Error parsing 13F holdings for ${accessionNumber}:`, error)
    return []
  }
}

// Parse the XML content of a 13F information table
function parseInfoTableXml(xml: string): InfoTableEntry[] {
  const entries: InfoTableEntry[] = []

  // Simple regex-based XML parsing (works for SEC's consistent format)
  const infoTableRegex = /<infoTable[^>]*>([\s\S]*?)<\/infoTable>/gi
  const matches = xml.matchAll(infoTableRegex)

  for (const match of matches) {
    const entry = match[1]

    const nameMatch = entry.match(/<nameOfIssuer[^>]*>([\s\S]*?)<\/nameOfIssuer>/i)
    const titleMatch = entry.match(/<titleOfClass[^>]*>([\s\S]*?)<\/titleOfClass>/i)
    const cusipMatch = entry.match(/<cusip[^>]*>([\s\S]*?)<\/cusip>/i)
    const valueMatch = entry.match(/<value[^>]*>([\s\S]*?)<\/value>/i)
    const sharesMatch = entry.match(/<sshPrnamt[^>]*>([\s\S]*?)<\/sshPrnamt>/i)
    const shareTypeMatch = entry.match(/<sshPrnamtType[^>]*>([\s\S]*?)<\/sshPrnamtType>/i)
    const discretionMatch = entry.match(/<investmentDiscretion[^>]*>([\s\S]*?)<\/investmentDiscretion>/i)
    const soleMatch = entry.match(/<Sole[^>]*>([\s\S]*?)<\/Sole>/i)
    const sharedMatch = entry.match(/<Shared[^>]*>([\s\S]*?)<\/Shared>/i)
    const noneMatch = entry.match(/<None[^>]*>([\s\S]*?)<\/None>/i)

    entries.push({
      nameOfIssuer: nameMatch?.[1]?.trim() || '',
      titleOfClass: titleMatch?.[1]?.trim() || '',
      cusip: cusipMatch?.[1]?.trim() || '',
      value: parseInt(valueMatch?.[1]?.trim() || '0') * 1000, // SEC reports in thousands
      shrsOrPrnAmt: {
        sshPrnamt: parseInt(sharesMatch?.[1]?.trim() || '0'),
        sshPrnamtType: shareTypeMatch?.[1]?.trim() || 'SH'
      },
      investmentDiscretion: discretionMatch?.[1]?.trim() || 'SOLE',
      votingAuthority: {
        sole: parseInt(soleMatch?.[1]?.trim() || '0'),
        shared: parseInt(sharedMatch?.[1]?.trim() || '0'),
        none: parseInt(noneMatch?.[1]?.trim() || '0')
      }
    })
  }

  return entries
}

// CUSIP to ticker mapping (partial list - would need a proper database in production)
const CUSIP_TICKER_MAP: Record<string, string> = {
  '594918104': 'MSFT',
  '037833100': 'AAPL',
  '02079K305': 'GOOG',
  '02079K107': 'GOOGL',
  '023135106': 'AMZN',
  '30303M102': 'META',
  '67066G104': 'NVDA',
  '88160R101': 'TSLA',
  '084670702': 'BRK.B',
  '084670108': 'BRK.A',
  '478160104': 'JNJ',
  '92826C839': 'V',
  '91324P102': 'UNH',
  '459200101': 'IBM',
  '78462F103': 'SPY',
  '46625H100': 'JPM',
  '931142103': 'WMT',
  '742718109': 'PG',
  '17275R102': 'CSCO',
  '58933Y105': 'MRK',
  '747525103': 'QCOM',
  '00724F101': 'ADBE',
  '68389X105': 'ORCL',
  '79466L302': 'CRM',
  '11135F101': 'AVGO',
  '607059104': 'MCD',
  '532457108': 'LLY',
  '718172109': 'PFE',
  '126650100': 'CVX',
  '30231G102': 'XOM',
  '375558103': 'GILD',
  '20030N101': 'CMCSA',
  '260543103': 'DIS',
  '464287614': 'TQQQ',
  '500754106': 'KO',
  '585055106': 'PEP',
  '88579Y101': 'MMM',
  '007903107': 'AMD',
  '22160K105': 'COST',
  '872540109': 'TXN',
  '713448108': 'PEP',
  '92343V104': 'VZ',
  '110122108': 'BMY',
  '191216100': 'KO',
  '29670G102': 'SBUX'
}

// Get ticker from CUSIP
export function cusipToTicker(cusip: string): string | undefined {
  return CUSIP_TICKER_MAP[cusip]
}

// Calculate holdings changes between two filings
export function calculateHoldingsChanges(
  currentHoldings: InfoTableEntry[],
  previousHoldings: InfoTableEntry[]
): Array<InfoTableEntry & { changeInShares: number; changeType: string }> {
  const previousMap = new Map(
    previousHoldings.map(h => [h.cusip, h])
  )

  return currentHoldings.map(holding => {
    const previous = previousMap.get(holding.cusip)

    if (!previous) {
      return {
        ...holding,
        changeInShares: holding.shrsOrPrnAmt.sshPrnamt,
        changeType: 'NEW'
      }
    }

    const changeInShares = holding.shrsOrPrnAmt.sshPrnamt - previous.shrsOrPrnAmt.sshPrnamt
    let changeType = 'UNCHANGED'

    if (changeInShares > 0) {
      changeType = 'ADD'
    } else if (changeInShares < 0) {
      changeType = 'REDUCE'
    }

    return {
      ...holding,
      changeInShares,
      changeType
    }
  })
}

// Get sold positions (positions that were in previous but not in current)
export function getSoldPositions(
  currentHoldings: InfoTableEntry[],
  previousHoldings: InfoTableEntry[]
): Array<InfoTableEntry & { changeInShares: number; changeType: string }> {
  const currentCusips = new Set(currentHoldings.map(h => h.cusip))

  return previousHoldings
    .filter(h => !currentCusips.has(h.cusip))
    .map(h => ({
      ...h,
      changeInShares: -h.shrsOrPrnAmt.sshPrnamt,
      changeType: 'SOLD'
    }))
}
