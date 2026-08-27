const ARBEITNOW_API = 'https://www.arbeitnow.com/api/job-board-api'
const REMOTEOK_API = 'https://remoteok.com/api'
const ADZUNA_API_BASE = 'https://api.adzuna.com/v1/api/jobs'

// Company tier classification
const COMPANY_TIERS = {
  super_dream: [
    // FAANG+ global
    'google', 'alphabet', 'meta', 'facebook', 'apple', 'amazon', 'aws', 'microsoft',
    'netflix', 'nvidia', 'tesla', 'openai', 'anthropic', 'salesforce', 'adobe',
    'oracle', 'intel', 'amd', 'qualcomm', 'broadcom', 'cisco', 'vmware',
    'uber', 'lyft', 'airbnb', 'doordash', 'instacart', 'snowflake', 'databricks',
    'palantir', 'crowdstrike', 'palo alto networks', 'fortinet',
    'twitter', 'x corp', 'snap', 'tiktok', 'bytedance',
    'stripe', 'square', 'block', 'paypal', 'visa', 'mastercard',
    'goldman sachs', 'jpmorgan', 'morgan stanley',
    'ibm', 'sap', 'service now', 'workday', 'splunk', 'datadog',
    // Indian super dream (30-80 LPA)
    'razorpay', 'phonepe', 'flipkart', 'meesho', 'cred', 'groww', 'zerodha',
    'swiggy', 'zomato', 'ola', 'policybazaar', 'nykaa', 'paytm',
    'freshworks', 'zoho', 'postman', 'hasura',
    'tower research', 'google india', 'microsoft india', 'amazon india',
    'walmart labs', 'intuit india', 'adobe india', 'salesforce india',
    'goldman sachs india', 'jpmorgan india', 'morgan stanley india',
    'uber india', 'amazon web services india', 'apple india',
    'myntra', 'ajio', 'tata cliq', 'snapdeal',
    'browserstack', 'postman labs', 'figma india',
  ],
  dream: [
    // Global dream
    'spotify', 'shopify', 'twilio', 'dropbox', 'slack', 'atlassian',
    'gitlab', 'github', 'hashicorp', 'confluent', 'elastic',
    'figma', 'canva', 'notion', 'vercel', 'netlify', 'cloudflare',
    'mongodb', 'redis', 'cockroach labs', 'supabase', 'planetscale',
    'zoom', 'robinhood', 'coinbase', 'plaid', 'rippling',
    'bolt', 'rappi', 'grab', 'gojek', 'coupang', 'rakuten',
    'red hat', 'ubuntu', 'canonical', 'suse',
    // Indian dream (15-45 LPA)
    'ixigo', 'slice', 'jupiter', 'fi money', 'cuelink',
    'rubrik', 'nutanix', 'dell india', 'hp india',
    'samsung india', 'sony india', 'cisco india', 'vmware india',
    'thoughtworks', 'infosys', 'wipro', 'hcl', 'tech mahindra',
    'tcs', 'ltimindtree', 'mphasis', 'persistent systems',
    'hexaware', 'birlasoft', 'mindtree', 'sonata software',
    'airtel', 'jio', 'vi', 'bsnl',
    'dream11', 'mobile premier league', 'winzo', 'gamezy',
    'unacademy', 'byju', 'toppr', 'vedantu', 'whitehat junior',
    'noBroker', 'housing', 'magicbricks', 'square yards',
    'practo', '1mg', 'pharmeasy', 'medlife', 'cult.fit',
    'urban company', 'bigbasket', 'grofers', 'blinkit',
    'pine labs', 'billdesk', 'easebuzz', 'cashfree',
    'instamojo', 'febpay',
    'ola electric', 'ather energy', 'rivian india',
    'delhivery', 'dunzo', 'porter', 'blackbuck',
    'lenskart', 'pepperfry', 'wakefit', 'sleepwell',
    'efranchise', 'frugatti', 'tendercute',
  ],
}

// Salary estimation by tier (in LPA - Indian Rupees) — Fresher level
const TIER_SALARY = {
  super_dream: { min: 8, max: 15, currency: 'LPA' },
  dream: { min: 4, max: 10, currency: 'LPA' },
  other: { min: 2.5, max: 5, currency: 'LPA' },
}

// Salary estimation by experience level — Fresher focused
const EXPERIENCE_MULTIPLIER = {
  0: 0.7, 1: 0.85, 2: 1.0,
}

// Indian cities — Tamil Nadu priority, then South India, then all India
const TAMIL_NADU_CITIES = [
  'chennai', 'coimbatore', 'madurai', 'trichy', 'tiruchirappalli', 'salem',
  'tirunelveli', 'erode', 'vellore', 'thoothukudi', 'dindigul', 'thanjavur',
  'rameswaram', 'kanchipuram', ' Hosur', 'ambur', 'vaniyambadi',
  'namakkal', 'karur', 'nagapattinam', 'puddukkottai', 'aryalur',
  'chengalpattu', 'kancheepuram', 'tiruvallur', 'arani', 'polur',
  'hosur', 'bangalore', 'bengaluru', // TN border tech hub
]

const SOUTH_INDIA_CITIES = [
  ...TAMIL_NADU_CITIES,
  // Karnataka
  'bangalore', 'bengaluru', 'mysore', 'mysuru', 'hubli', 'mangalore', 'mangaluru',
  'belgaum', 'belagavi', 'gulbarga', 'kalaburagi',
  // Kerala
  'kochi', 'kochin', 'thiruvananthapuram', 'trivandrum', 'kozhikode', 'calicut',
  'thrissur', 'malappuram', 'kottayam', 'alappuzha',
  // Andhra Pradesh
  'hyderabad', 'visakhapatnam', 'vijayawada', 'guntur', 'nellore', 'tirupati',
  'kakinada', 'rajahmundry', 'anantapur', 'kurnool',
  // Telangana
  'hyderabad', 'secunderabad', 'warangal', 'nizamabad', 'karimnagar',
]

const ALL_INDIAN_CITIES = [
  ...SOUTH_INDIA_CITIES,
  // North India
  'delhi', 'noida', 'gurgaon', 'gurugram', 'faridabad', 'ghaziabad',
  'mumbai', 'navi mumbai', 'thane', 'pune', 'nagpur',
  'kolkata', 'howrah', 'durgapur', 'siliguri',
  'jaipur', 'jodhpur', 'udaipur', 'lucknow', 'kanpur', 'agra',
  'chandigarh', 'dehradun', 'ranchi', 'patna', 'bhopal', 'indore',
  'raipur', 'guwahati', 'bhubaneswar',
]

function classifyIndianLocation(loc) {
  if (!loc) return 'other'
  const lower = loc.toLowerCase()
  if (TAMIL_NADU_CITIES.some(c => lower.includes(c))) return 'tamil_nadu'
  if (SOUTH_INDIA_CITIES.some(c => lower.includes(c))) return 'south_india'
  if (ALL_INDIAN_CITIES.some(c => lower.includes(c))) return 'india'
  if (lower.includes('india')) return 'india'
  return 'other' // foreign / remote
}

function isIndianLocation(loc) {
  if (!loc) return false
  const lower = loc.toLowerCase()
  return ALL_INDIAN_CITIES.some(city => lower.includes(city)) || lower.includes('india')
}

function normalizeLocation(loc) {
  if (!loc) return 'Remote'
  if (isIndianLocation(loc)) return loc
  return 'Remote'
}

function getCompanyTier(company) {
  const lower = (company || '').toLowerCase()
  for (const [tier, companies] of Object.entries(COMPANY_TIERS)) {
    if (companies.some(c => lower.includes(c) || c.includes(lower))) return tier
  }
  return 'other'
}

function estimateSalary(company, experience, roleTitle = '') {
  const tier = getCompanyTier(company)
  const base = TIER_SALARY[tier]
  const exp = experience || 2
  const mult = EXPERIENCE_MULTIPLIER[exp] || 1.0

  const role = (roleTitle || '').toLowerCase()
  let roleMult = 1.0
  if (role.includes('staff') || role.includes('principal') || role.includes('distinguished')) roleMult = 1.4
  else if (role.includes('senior') || role.includes('sr.')) roleMult = 1.2
  else if (role.includes('lead') || role.includes('manager')) roleMult = 1.3
  else if (role.includes('intern')) roleMult = 0.3
  else if (role.includes('junior') || role.includes('entry')) roleMult = 0.6

  const salary = Math.round(base.min + (base.max - base.min) * 0.5 * mult * roleMult)
  return { min: Math.round(base.min * mult * roleMult), max: Math.round(base.max * mult * roleMult), currency: 'LPA' }
}

function getTierLabel(tier) {
  if (tier === 'super_dream') return 'Super Dream'
  if (tier === 'dream') return 'Dream'
  return 'Elite'
}

function getTierColor(tier) {
  if (tier === 'super_dream') return { bg: '#FEF2F2', fg: '#B04632', border: '#FECACA' }
  if (tier === 'dream') return { bg: '#FDF3E7', fg: '#C97A2B', border: '#FDE68A' }
  return { bg: '#E8F5F4', fg: '#0F6B66', border: '#B2DFDB' }
}

// Skill extraction from job description
function extractSkills(text) {
  if (!text) return []
  const skillKeywords = [
    'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'go', 'golang', 'rust', 'ruby', 'swift', 'kotlin',
    'react', 'vue', 'angular', 'svelte', 'next.js', 'nextjs', 'nuxt', 'node.js', 'nodejs', 'express',
    'django', 'flask', 'fastapi', 'spring boot', 'spring', 'rails', 'laravel', '.net',
    'html', 'css', 'sass', 'tailwind', 'bootstrap', 'material ui',
    'sql', 'postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch', 'dynamodb', 'cassandra',
    'aws', 'gcp', 'azure', 'docker', 'kubernetes', 'k8s', 'terraform', 'ansible',
    'git', 'ci/cd', 'jenkins', 'github actions', 'circle ci',
    'rest api', 'rest', 'graphql', 'grpc', 'websockets',
    'machine learning', 'ml', 'deep learning', 'dl', 'nlp', 'data science', 'ai', 'artificial intelligence',
    'figma', 'sketch', 'adobe xd', 'framer',
    'agile', 'scrum', 'jira', 'confluence',
    'linux', 'bash', 'shell scripting',
    'microservices', 'serverless', 'event-driven',
    'kafka', 'rabbitmq', 'celery',
    'react native', 'flutter', 'ios', 'android',
    'blockchain', 'solidity', 'web3',
    'cybersecurity', 'penetration testing', 'soc',
  ]
  const lowerText = text.toLowerCase()
  return [...new Set(skillKeywords.filter(skill => lowerText.includes(skill)))].slice(0, 10)
}

function inferWorkMode(text, remote) {
  if (remote) return 'Remote'
  if (!text) return 'No preference'
  const lower = text.toLowerCase()
  if (lower.includes('remote')) return 'Remote'
  if (lower.includes('hybrid')) return 'Hybrid'
  if (lower.includes('on-site') || lower.includes('onsite')) return 'On-site'
  return 'No preference'
}

function inferExperience(text) {
  if (!text) return 0
  const patterns = [
    { regex: /(\d+)\+?\s*years?\s*(of\s*)?experience/i, group: 1 },
    { regex: /(\d+)\+?\s*years?\s*(of\s*)?(professional|relevant)/i, group: 1 },
  ]
  for (const { regex, group } of patterns) {
    const match = text.match(regex)
    if (match) {
      const years = parseInt(match[group])
      if (years >= 0 && years <= 2) return years
    }
  }
  // Check for fresher keywords
  const lower = (text || '').toLowerCase()
  if (lower.includes('fresher') || lower.includes('fresh graduate') || lower.includes('entry level') || lower.includes('no experience')) return 0
  if (lower.includes('0-2') || lower.includes('0 to 2') || lower.includes('0+')) return 0
  return 0
}

function deduplicateJobs(jobs) {
  const seen = new Map()
  return jobs.filter(job => {
    const key = `${job.company.toLowerCase()}|${job.title.toLowerCase()}|${(job.location || '').toLowerCase()}|${job.source_id || ''}`
    if (seen.has(key)) return false
    seen.set(key, true)
    return true
  })
}

// Enrich job with tier and salary
function enrichJob(job) {
  const tier = getCompanyTier(job.company)
  const salary = estimateSalary(job.company, job.min_experience, job.title)
  const region = classifyIndianLocation(job.location)
  return {
    ...job,
    company_tier: tier,
    tier_label: getTierLabel(tier),
    tier_color: getTierColor(tier),
    salary_min: salary.min,
    salary_max: salary.max,
    salary_currency: salary.currency,
    region,
  }
}

import { generateMNCJobs } from './indianMNCs.js'

// Fetch from Arbeitnow (Indian job board)
export async function fetchArbeitnowJobs() {
  try {
    const ctrl = new AbortController(); setTimeout(() => ctrl.abort(), 8000)
    const response = await fetch(ARBEITNOW_API, { signal: ctrl.signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data = await response.json()
    if (!data.data || !Array.isArray(data.data)) return []
    return data.data.map(job => enrichJob({
      source_id: `arbeitnow-${job.id}`,
      source: 'Arbeitnow',
      title: job.title || 'Untitled Position',
      company: job.company_name || 'Unknown Company',
      location: normalizeLocation(job.location),
      url: job.url || null,
      description: job.description || '',
      required_skills: extractSkills(job.description),
      min_experience: inferExperience(job.description),
      work_mode: inferWorkMode(job.description, job.remote),
    }))
  } catch (err) {
    console.error('Arbeitnow failed:', err.message)
    return []
  }
}

// Fetch from RemoteOK
export async function fetchRemoteOKJobs() {
  try {
    const ctrl = new AbortController(); setTimeout(() => ctrl.abort(), 8000)
    const response = await fetch(REMOTEOK_API, { signal: ctrl.signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data = await response.json()
    if (!Array.isArray(data)) return []
    return data.slice(1).filter(j => j && j.position).map(job => enrichJob({
      source_id: `remoteok-${job.id}`,
      source: 'RemoteOK',
      title: job.position || 'Untitled Position',
      company: job.company || 'Unknown Company',
      location: normalizeLocation(job.location),
      url: job.url || job.apply_url || null,
      description: job.description || '',
      required_skills: extractSkills(`${job.description} ${job.tags?.join(' ') || ''}`),
      min_experience: inferExperience(job.description),
      work_mode: 'Remote',
    }))
  } catch (err) {
    console.error('RemoteOK failed:', err.message)
    return []
  }
}

// Fetch from Adzuna
export async function fetchAdzunaJobs(country = 'us', page = 1) {
  const apiKey = process.env.ADZUNA_API_KEY
  const appId = process.env.ADZUNA_APP_ID || 'jobfit'
  if (!apiKey) return []
  try {
    const ctrl = new AbortController(); setTimeout(() => ctrl.abort(), 8000)
    const response = await fetch(
      `${ADZUNA_API_BASE}/${country}/search/${page}?app_id=${appId}&app_key=${apiKey}&results_per_page=50&content-type=application/json`,
      { signal: ctrl.signal }
    )
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data = await response.json()
    if (!data.results || !Array.isArray(data.results)) return []
    return data.results.map(job => enrichJob({
      source_id: `adzuna-${job.id}`,
      source: 'Adzuna',
      title: job.title || 'Untitled Position',
      company: job.company?.display_name || 'Unknown Company',
      location: normalizeLocation(job.location?.display_name),
      url: job.redirect_url || null,
      description: job.description || '',
      required_skills: extractSkills(job.description),
      min_experience: inferExperience(job.description),
      work_mode: inferWorkMode(job.description, false),
    }))
  } catch (err) {
    console.error('Adzuna failed:', err.message)
    return []
  }
}

// Greenhouse — expanded list of real companies
export async function fetchGreenhouseJobs(boards = [
  // Global
  'stripe', 'airbnb', 'figma', 'notion', 'gitlab', 'spotify', 'netflix',
  'shopify', 'twilio', 'dropbox', 'slack', 'cloudflare', 'mongodb',
  'redis', 'hashicorp', 'databricks', 'snowflake', 'canva', 'postman',
  'elastic', 'confluent', 'posthog', 'linear',
  'ramp', 'mercury', 'brex', 'navan', 'rippling',
  'plaid', 'square', 'coinbase', 'robinhood',
  'revolut', 'wise', 'chime',
  'zapier', 'segment', 'amplitude', 'mixpanel',
  'vercel', 'netlify', 'supabase', 'planetscale', 'railway',
  'render', 'pipedrive', 'hubspot', 'intercom',
  'superhuman', 'replit', 'perplexity',
  // Indian companies — 45+
  'razorpay', 'freshworks', 'postman', 'hasura', 'meesho',
  'cred', 'groww', 'zerodha', 'phonepe', 'swiggy',
  'nykaa', 'policybazaar', 'urbancompany', 'nobroker',
  'practo', 'dream11', 'unacademy', 'byjus',
  'pinelabs', 'cuelink', 'instamojo', 'cashfree',
  'ixigo', 'slice', 'jupiter', 'fi',
  'myntra', 'browserstack', 'delhivery', 'dunzo',
  'lenskart', 'pepperfry', 'wakefit', 'cultfit',
  'ola', 'ola electric', 'ather', 'blackbuck',
  'zomato', 'bigbasket', 'blinkit', 'porter',
  'tatacliq', 'ajio', 'snapdeal',
]) {
  const allJobs = []
  for (const board of boards) {
    try {
      const response = await fetch(`https://boards-api.greenhouse.io/v1/boards/${board}/jobs`)
      if (!response.ok) continue
      const data = await response.json()
      if (!data.jobs || !Array.isArray(data.jobs)) continue
      for (const job of data.jobs) {
        allJobs.push(enrichJob({
          source_id: `greenhouse-${board}-${job.id}`,
          source: 'Greenhouse',
          title: job.title || 'Untitled Position',
          company: board.charAt(0).toUpperCase() + board.slice(1),
          location: normalizeLocation(job.location?.name),
          url: job.absolute_url || null,
          description: job.description || '',
          required_skills: extractSkills(job.description),
          min_experience: inferExperience(job.description),
          work_mode: inferWorkMode(job.description, false),
        }))
      }
    } catch (err) {
      console.error(`Greenhouse ${board} failed:`, err.message)
    }
  }
  return allJobs
}

// Lever — expanded list of real companies
export async function fetchLeverJobs(companies = [
  // Global
  'spotify', 'netflix', 'shopify', 'unity', 'figma',
  'cloudflare', 'postman', 'segment',
  'databricks', 'contentful', 'gitlab',
  'retool', 'circle', 'plaid',
  'vercel', 'supabase', 'railway', 'render',
  'mercury', 'ramp', 'brex', 'navan',
  'gong', 'highspot', 'ironclad', 'frame.io',
  'zapier', 'zynga',
  // Indian companies — 40+
  'razorpay', 'phonepe', 'freshworks', 'swiggy', 'olacabs',
  'meesho', 'cred', 'groww', 'zerodha', 'policybazaar',
  'dream11', 'unacademy', 'byjus', 'practo',
  'nobroker', 'urbancompany', 'bigbasket', 'blinkit',
  'ixigo', 'pinelabs', 'cashfree', 'instamojo',
  'nykaa', 'vedantu', 'toppr', 'whitehat',
  'myntra', 'browserstack', 'delhivery', 'dunzo',
  'lenskart', 'pepperfry', 'wakefit', 'cultfit',
  'ola', 'ola electric', 'ather', 'blackbuck',
  'zomato', 'porter', 'tatacliq', 'ajio',
]) {
  const allJobs = []
  for (const company of companies) {
    try {
      const response = await fetch(`https://api.lever.co/v0/postings/${company}?mode=json`)
      if (!response.ok) continue
      const data = await response.json()
      if (!Array.isArray(data)) continue
      for (const job of data) {
        allJobs.push(enrichJob({
          source_id: `lever-${company}-${job.id}`,
          source: 'Lever',
          title: job.text || 'Untitled Position',
          company: company.charAt(0).toUpperCase() + company.slice(1),
          location: normalizeLocation(job.categories?.location),
          url: job.hostedUrl || null,
          description: job.descriptionPlain || job.description || '',
          required_skills: extractSkills(job.descriptionPlain || job.description || ''),
          min_experience: inferExperience(job.descriptionPlain || job.description || ''),
          work_mode: inferWorkMode(job.descriptionPlain || job.description || '', false),
        }))
      }
    } catch (err) {
      console.error(`Lever ${company} failed:`, err.message)
    }
  }
  return allJobs
}

// Fetch all sources and deduplicate
export async function fetchAllJobs() {
  const results = await Promise.allSettled([
    fetchArbeitnowJobs(),
    fetchRemoteOKJobs(),
    fetchAdzunaJobs(),
    fetchGreenhouseJobs(),
    fetchLeverJobs(),
  ])
  const allJobs = results
    .filter(r => r.status === 'fulfilled')
    .flatMap(r => r.value)

  // Add Indian MNC direct jobs
  const mncJobs = generateMNCJobs(enrichJob)

  return deduplicateJobs([...allJobs, ...mncJobs])
}
