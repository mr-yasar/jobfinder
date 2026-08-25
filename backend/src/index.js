import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import multer from 'multer'
import { supabase } from './lib/supabase.js'
import { fetchAllJobs, fetchArbeitnowJobs } from './services/jobSources.js'
import { extractTextFromBuffer, validateFileSize, validateFileType } from './services/resumeParser.js'
import { extractProfileWithAI, extractWithKeywords } from './services/aiExtractor.js'
import { calculateReadinessScore, calculateOpportunityScore } from './services/scoring.js'
import { calculateFitScore, getDecisionLabel } from './services/fitScore.js'
import { analyzeSkillGaps, generateNextActions, simulateSkillLearning } from './services/skillGap.js'
import { generateDailyPlan, analyzeJobDescription } from './services/planning.js'
import { handleDemoLogin } from './services/demoLogin.js'
import { cacheGet, cacheSet, cacheInvalidate, TTL } from './lib/cache.js'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json({ limit: '1mb' }))

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } })

// --- Rate Limiting (in-memory) ---
const rateLimits = new Map()
function rateLimit(windowMs = 60000, max = 30) {
  return (req, res, next) => {
    const key = req.ip + req.path
    const now = Date.now()
    const entry = rateLimits.get(key)
    if (!entry || now - entry.start > windowMs) {
      rateLimits.set(key, { start: now, count: 1 })
      return next()
    }
    entry.count++
    if (entry.count > max) {
      return res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' })
    }
    next()
  }
}
// Cleanup old rate limit entries every 5 minutes
setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of rateLimits) {
    if (now - entry.start > 300000) rateLimits.delete(key)
  }
}, 300000)

// --- Input Validation ---
function sanitizeString(str, maxLen = 500) {
  if (typeof str !== 'string') return ''
  return str.trim().substring(0, maxLen)
}
function sanitizeArray(arr, maxItems = 20) {
  if (!Array.isArray(arr)) return []
  return arr.filter(x => typeof x === 'string').map(x => x.trim().substring(0, 100)).slice(0, maxItems)
}
function isValidUUID(s) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)
}
const VALID_STATUSES = ['saved', 'applied', 'assessment', 'interview', 'offer', 'rejected', 'withdrawn']

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// --- Auth Middleware ---
// Verifies Supabase JWT from Authorization header.
// All protected routes use this middleware. The user's ID is available as req.user.id.
//
// Email confirmation is disabled in Supabase Auth settings because the free tier
// only allows a few auth emails per hour without custom SMTP configured.
// To re-enable: connect a free SMTP provider (e.g. Resend's free tier) in
// Supabase Auth settings and turn confirmation back on.
async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' })
  }
  const token = authHeader.slice(7)
  try {
    const { data: { user }, error } = await supabase.auth.getUser(token)
    if (error || !user) {
      return res.status(401).json({ error: 'Invalid or expired token. Please sign in again.' })
    }
    req.user = user
    next()
  } catch (err) {
    console.error('Auth middleware error:', err)
    return res.status(401).json({ error: 'Authentication failed.' })
  }
}

// --- Auth Routes ---
app.post('/api/auth/signup', rateLimit(300000, 5), async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' })
    if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' })

    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) return res.status(400).json({ error: error.message })
    res.json({ user: data.user, session: data.session })
  } catch (err) {
    console.error('Signup error:', err)
    res.status(500).json({ error: 'Signup failed' })
  }
})

app.post('/api/auth/signin', rateLimit(300000, 10), async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' })

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return res.status(401).json({ error: error.message })
    res.json({ user: data.user, session: data.session })
  } catch (err) {
    console.error('Signin error:', err)
    res.status(500).json({ error: 'Signin failed' })
  }
})

// ============================================================
// DEMO LOGIN — FOR DEVELOPMENT TESTING ONLY
//
// Demo login (MR.TRUSTK) is for development testing only.
// Set ENABLE_DEMO_LOGIN=false before any real deployment,
// and remove this feature entirely once all modules are
// complete and real user testing begins.
//
// This entire section should be deleted when cleaning up.
// ============================================================

const DEMO_ENABLED = process.env.ENABLE_DEMO_LOGIN === 'true'

app.get('/api/auth/demo-status', (req, res) => {
  res.json({ enabled: DEMO_ENABLED })
})

app.post('/api/auth/demo-login', rateLimit(300000, 10), async (req, res) => {
  if (!DEMO_ENABLED) {
    return res.status(403).json({ error: 'Demo login is not enabled.' })
  }
  try {
    const result = await handleDemoLogin()
    res.json(result)
  } catch (err) {
    console.error('Demo login error:', err)
    res.status(500).json({ error: 'Demo login failed' })
  }
})

// Resume upload and parse
app.post('/api/resume/parse', rateLimit(60000, 10), requireAuth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded. Please select a PDF or DOCX file.' })
    }

    validateFileType(req.file.mimetype)
    validateFileSize(req.file.buffer)

    const text = await extractTextFromBuffer(req.file.buffer, req.file.mimetype)

    if (!text || text.trim().length < 50) {
      return res.status(400).json({ 
        error: 'Could not extract readable text from this file. It may be scanned or image-based. Please try a different file, or enter your profile manually.',
        fallback: true 
      })
    }

    const crypto = await import('crypto')
    const textHash = crypto.createHash('md5').update(text.substring(0, 2000)).digest('hex')
    const cached = cacheGet(`resume:${textHash}`)
    if (cached) return res.json({ profile: cached, raw_text: text.substring(0, 2000) })

    let profile
    try {
      profile = await extractProfileWithAI(text)
    } catch (aiErr) {
      profile = extractWithKeywords(text)
      if (!profile.skills || profile.skills.length === 0) {
        return res.status(500).json({
          error: 'AI extraction unavailable and no skills found by keyword matching. Please enter your profile manually.',
          fallback: true,
          raw_text: text.substring(0, 2000)
        })
      }
      cacheSet(`resume:${textHash}`, profile, TTL.AI_RESULT)
      return res.json({ profile, raw_text: text.substring(0, 2000), extracted_by: 'keyword' })
    }

    cacheSet(`resume:${textHash}`, profile, TTL.AI_RESULT)
    res.json({ profile, raw_text: text.substring(0, 2000) })
  } catch (err) {
    console.error('Resume parse error:', err)
    res.status(400).json({ error: err.message, fallback: true })
  }
})

// Job sync trigger (GET for easy browser access)
app.get('/api/jobs/sync', rateLimit(300000, 5), requireAuth, async (req, res) => {
  try {
    const jobs = await fetchAllJobs()
    
    let synced = 0
    let errors = []
    for (const job of jobs) {
      const { error } = await supabase
        .from('jobs')
        .upsert({
          source_id: job.source_id,
          source: job.source,
          title: job.title,
          company: job.company,
          location: job.location,
          url: job.url,
          description: job.description,
          required_skills: job.required_skills,
          min_experience: job.min_experience,
          work_mode: job.work_mode,
          company_tier: job.company_tier,
          tier_label: job.tier_label,
          salary_min: job.salary_min,
          salary_max: job.salary_max,
          salary_currency: job.salary_currency,
          last_verified_at: new Date().toISOString(),
        }, { onConflict: 'source_id,source' })

      if (!error) synced++
      else errors.push(error.message)
    }

    res.json({ synced, total: jobs.length, errors: errors.slice(0, 5) })
  } catch (err) {
    console.error('Job sync error:', err)
    res.status(500).json({ error: 'Failed to sync jobs', details: err.message })
  }
})

// Get jobs with geographic distribution sorting
app.get('/api/jobs', rateLimit(60000, 60), async (req, res) => {
  try {
    const { limit = 150, offset = 0 } = req.query

    const cacheKey = 'jobs:all'
    const cached = cacheGet(cacheKey)
    if (cached) return res.json(cached.slice(0, parseInt(limit)))

    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(500)

    if (error) {
      return res.status(500).json({ error: error.message })
    }

    const tamilNadu = []
    const southIndia = []
    const restIndia = []
    const remote = []

    for (const job of (data || [])) {
      const loc = (job.location || '').toLowerCase()
      const isTN = ['chennai', 'coimbatore', 'madurai', 'trichy', 'salem', 'tirunelveli', 'erode', 'vellore', 'hosur', 'namakkal', 'karur', 'chengalpattu'].some(c => loc.includes(c))
      const isSouth = isTN || ['bangalore', 'bengaluru', 'mysore', 'kochi', 'thiruvananthapuram', 'trivandrum', 'hyderabad', 'visakhapatnam', 'vijayawada', 'secunderabad', 'warangal', 'mangalore', 'hubli'].some(c => loc.includes(c))
      const isIndia = isSouth || ['delhi', 'noida', 'mumbai', 'pune', 'kolkata', 'jaipur', 'lucknow', 'chandigarh', 'ahmedabad', 'indore', 'bhopal'].some(c => loc.includes(c)) || loc.includes('india')
      const isRemote = loc.includes('remote') || !isIndia

      if (isTN) tamilNadu.push(job)
      else if (isSouth) southIndia.push(job)
      else if (isIndia) restIndia.push(job)
      else remote.push(job)
    }

    const tierSort = (a, b) => {
      const tierOrder = { super_dream: 0, dream: 1, other: 2 }
      const ta = tierOrder[a.company_tier] ?? 2
      const tb = tierOrder[b.company_tier] ?? 2
      if (ta !== tb) return ta - tb
      return new Date(b.created_at) - new Date(a.created_at)
    }

    tamilNadu.sort(tierSort)
    southIndia.sort(tierSort)
    restIndia.sort(tierSort)
    remote.sort(tierSort)

    const tnCount = Math.min(tamilNadu.length, 50)
    const southCount = Math.min(southIndia.length, 50)
    const restCount = Math.min(restIndia.length, 50)

    const result = [
      ...tamilNadu.slice(0, tnCount),
      ...southIndia.slice(0, southCount),
      ...restIndia.slice(0, restCount),
    ]

    const remaining = parseInt(limit) - result.length
    if (remaining > 0) {
      result.push(...remote.slice(0, remaining))
    }

    const finalResult = result.slice(0, parseInt(limit)).map(job => ({
      ...job,
      outdated: job.last_verified_at && (Date.now() - new Date(job.last_verified_at).getTime() > 21 * 24 * 60 * 60 * 1000),
    }))

    cacheSet(cacheKey, finalResult, TTL.JOBS)
    res.json(finalResult)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// Career Readiness Score
app.get('/api/scores/readiness', rateLimit(60000, 20), requireAuth, async (req, res) => {
  const userId = req.user.id
  const cacheKey = `readiness:${userId}`
  const cached = cacheGet(cacheKey)
  if (cached) return res.json(cached)

  try {
    const score = await calculateReadinessScore(userId)
    if (!score) return res.status(404).json({ error: 'Profile not found' })
    cacheSet(cacheKey, score, TTL.READINESS)
    res.json(score)
  } catch (err) {
    console.error('Readiness score error:', err)
    res.status(500).json({ error: 'Failed to calculate readiness score' })
  }
})

// Career Opportunity Score
app.get('/api/scores/opportunity', rateLimit(60000, 20), requireAuth, async (req, res) => {
  const userId = req.user.id
  const cacheKey = `opportunity:${userId}`
  const cached = cacheGet(cacheKey)
  if (cached) return res.json(cached)

  try {
    const score = await calculateOpportunityScore(userId)
    if (!score) return res.status(404).json({ error: 'Profile not found' })
    cacheSet(cacheKey, score, TTL.OPPORTUNITY)
    res.json(score)
  } catch (err) {
    console.error('Opportunity score error:', err)
    res.status(500).json({ error: 'Failed to calculate opportunity score' })
  }
})

// Fit score for a specific job
app.get('/api/scores/fit/:jobId', rateLimit(60000, 30), requireAuth, async (req, res) => {
  const userId = req.user.id
  const { jobId } = req.params

  try {
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single()

    if (!profile) return res.status(404).json({ error: 'Profile not found' })

    const { data: job } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', jobId)
      .single()

    if (!job) return res.status(404).json({ error: 'Job not found' })

    const fitScore = calculateFitScore(job, profile)
    const decision = getDecisionLabel(fitScore.score)

    res.json({ ...fitScore, decision })
  } catch (err) {
    console.error('Fit score error:', err)
    res.status(500).json({ error: 'Failed to calculate fit score' })
  }
})

// All jobs with fit scores
app.get('/api/jobs/scored', rateLimit(60000, 20), requireAuth, async (req, res) => {
  const userId = req.user.id

  try {
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single()

    if (!profile) return res.status(404).json({ error: 'Profile not found' })

    const { data: jobs, error } = await supabase
      .from('jobs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100)

    if (error) throw error

    const scoredJobs = (jobs || []).map(job => {
      const fitScore = calculateFitScore(job, profile)
      const decision = getDecisionLabel(fitScore.score)
      return { ...job, fit: fitScore, decision }
    })

    // Sort by fit score
    scoredJobs.sort((a, b) => b.fit.score - a.fit.score)

    res.json(scoredJobs)
  } catch (err) {
    console.error('Scored jobs error:', err)
    res.status(500).json({ error: 'Failed to calculate fit scores' })
  }
})

// Skill gap analysis
app.get('/api/skills/gaps', rateLimit(60000, 20), requireAuth, async (req, res) => {
  const userId = req.user.id

  const cacheKey = `skillGaps:${userId}`
  const cached = cacheGet(cacheKey)
  if (cached) return res.json(cached)

  try {
    const gaps = await analyzeSkillGaps(userId)
    if (!gaps) return res.status(404).json({ error: 'Profile not found' })
    cacheSet(cacheKey, gaps, TTL.SKILL_GAPS)
    res.json(gaps)
  } catch (err) {
    console.error('Skill gap error:', err)
    res.status(500).json({ error: 'Failed to analyze skill gaps' })
  }
})

// Next best actions
app.get('/api/actions/next', rateLimit(60000, 20), requireAuth, async (req, res) => {
  const userId = req.user.id

  const cacheKey = `actions:${userId}`
  const cached = cacheGet(cacheKey)
  if (cached) return res.json(cached)

  try {
    const actions = await generateNextActions(userId)
    cacheSet(cacheKey, actions, TTL.READINESS)
    res.json(actions)
  } catch (err) {
    console.error('Next actions error:', err)
    res.status(500).json({ error: 'Failed to generate actions' })
  }
})

// What-if skill simulation
app.get('/api/skills/simulate', rateLimit(60000, 20), requireAuth, async (req, res) => {
  const userId = req.user.id
  const skill = req.query.skill
  if (!skill) return res.status(400).json({ error: 'skill required' })

  try {
    const result = await simulateSkillLearning(userId, skill)
    if (!result) return res.status(404).json({ error: 'Profile not found' })
    res.json(result)
  } catch (err) {
    console.error('Skill simulation error:', err)
    res.status(500).json({ error: 'Failed to simulate skill learning' })
  }
})

// Daily action plan
app.get('/api/plan/daily', rateLimit(60000, 20), requireAuth, async (req, res) => {
  const userId = req.user.id
  const minutes = parseInt(req.query.minutes) || 60

  try {
    const plan = await generateDailyPlan(userId, minutes)
    if (!plan) return res.status(404).json({ error: 'Profile not found' })
    res.json(plan)
  } catch (err) {
    console.error('Daily plan error:', err)
    res.status(500).json({ error: 'Failed to generate plan' })
  }
})

// Job description analyzer
app.post('/api/jd/analyze', rateLimit(60000, 15), requireAuth, async (req, res) => {
  const { jd_text } = req.body
  const userId = req.user.id
  if (!jd_text || typeof jd_text !== 'string') return res.status(400).json({ error: 'jd_text required' })
  if (jd_text.length > 10000) return res.status(400).json({ error: 'Job description too long (max 10,000 characters)' })

  try {
    const crypto = await import('crypto')
    const hash = crypto.createHash('md5').update(jd_text.trim().toLowerCase()).digest('hex')
    const cacheKey = `jd:${hash}:${userId}`
    const cached = cacheGet(cacheKey)
    if (cached) return res.json(cached)

    const analysis = await analyzeJobDescription(jd_text, userId)
    cacheSet(cacheKey, analysis, TTL.AI_RESULT)
    res.json(analysis)
  } catch (err) {
    console.error('JD analysis error:', err)
    res.status(400).json({ error: err.message })
  }
})

// Profile CRUD
app.get('/api/profile', rateLimit(60000, 30), requireAuth, async (req, res) => {
  try {
    const user_id = req.user.id
    const { data, error } = await supabase.from('profiles').select('*').eq('user_id', user_id).single()
    if (error && error.code !== 'PGRST116') throw error
    res.json(data || null)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

app.put('/api/profile', rateLimit(60000, 20), requireAuth, async (req, res) => {
  try {
    const user_id = req.user.id
    const allowed = ['target_role', 'education', 'github', 'portfolio', 'location', 'work_mode', 'experience_level', 'skills', 'certifications', 'projects']
    const fields = { user_id }
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        fields[key] = req.body[key]
      }
    }
    fields.target_role = sanitizeString(fields.target_role, 200)
    fields.education = sanitizeString(fields.education, 200)
    fields.github = sanitizeString(fields.github, 500)
    fields.portfolio = sanitizeString(fields.portfolio, 500)
    fields.location = sanitizeString(fields.location, 200)
    fields.work_mode = sanitizeString(fields.work_mode, 50)
    fields.experience_level = sanitizeString(fields.experience_level, 100)
    fields.skills = sanitizeArray(fields.skills, 30)
    fields.certifications = sanitizeArray(fields.certifications, 15)
    fields.projects = sanitizeArray(fields.projects, 20)
    fields.updated_at = new Date().toISOString()
    const existing = await supabase.from('profiles').select('id').eq('user_id', user_id).single()
    const { data, error } = existing.data
      ? await supabase.from('profiles').update(fields).eq('user_id', user_id).select().single()
      : await supabase.from('profiles').insert(fields).select().single()
    if (error) throw error
    cacheInvalidate(`readiness:${user_id}`)
    cacheInvalidate(`opportunity:${user_id}`)
    cacheInvalidate(`skillGaps:${user_id}`)
    cacheInvalidate(`actions:${user_id}`)
    res.json(data)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// ==================== APPLICATION TRACKER ====================

// List applications
app.get('/api/applications', rateLimit(60000, 60), requireAuth, async (req, res) => {
  try {
    const user_id = req.user.id
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .eq('user_id', user_id)
      .order('updated_at', { ascending: false })
    if (error) throw error
    res.json(data || [])
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// Create application
app.post('/api/applications', rateLimit(60000, 30), requireAuth, async (req, res) => {
  try {
    const user_id = req.user.id
    const { job_id, job_title, company, location, url, status, notes, salary_min, salary_max, salary_currency, required_skills } = req.body
    if (!job_title || !company) return res.status(400).json({ error: 'job_title and company required' })
    const statusVal = VALID_STATUSES.includes(status) ? status : 'saved'
    const insert = {
      user_id,
      job_id: sanitizeString(job_id, 200),
      job_title: sanitizeString(job_title, 300),
      company: sanitizeString(company, 200),
      location: sanitizeString(location, 200),
      url: sanitizeString(url, 1000),
      status: statusVal,
      notes: sanitizeString(notes, 2000),
      salary_min: Number(salary_min) || 0,
      salary_max: Number(salary_max) || 0,
      salary_currency: sanitizeString(salary_currency, 10) || 'LPA',
      required_skills: sanitizeArray(required_skills, 20),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    const { data, error } = await supabase.from('applications').insert(insert).select().single()
    if (error) throw error
    res.json(data)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// Update application (status change, notes, etc.)
app.put('/api/applications/:id', rateLimit(60000, 60), requireAuth, async (req, res) => {
  try {
    const { id } = req.params
    const user_id = req.user.id
    const { status, notes, ...rest } = req.body
    const update = { updated_at: new Date().toISOString() }
    if (status && VALID_STATUSES.includes(status)) {
      update.status = status
    }
    if (notes !== undefined) update.notes = sanitizeString(notes, 2000)
    const { data, error } = await supabase
      .from('applications')
      .update(update)
      .eq('id', id)
      .eq('user_id', user_id)
      .select()
      .single()
    if (error) throw error
    res.json(data)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// Delete application
app.delete('/api/applications/:id', rateLimit(60000, 30), requireAuth, async (req, res) => {
  try {
    const { id } = req.params
    const user_id = req.user.id
    const { error } = await supabase.from('applications').delete().eq('id', id).eq('user_id', user_id)
    if (error) throw error
    res.json({ ok: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// Application stats
app.get('/api/applications/stats', rateLimit(60000, 30), requireAuth, async (req, res) => {
  try {
    const user_id = req.user.id
    const { data, error } = await supabase
      .from('applications')
      .select('status')
      .eq('user_id', user_id)
    if (error) throw error
    const apps = data || []
    const total = apps.length
    const byStatus = {}
    VALID_STATUSES.forEach(s => byStatus[s] = 0)
    apps.forEach(a => { if (byStatus[a.status] !== undefined) byStatus[a.status]++ })
    const responded = byStatus.interview + byStatus.offer + byStatus.rejected
    const responseRate = total > 0 ? Math.round((responded / total) * 100) : 0
    const interviewRate = total > 0 ? Math.round((byStatus.interview / total) * 100) : 0
    const offerRate = total > 0 ? Math.round((byStatus.offer / total) * 100) : 0
    res.json({ total, byStatus, responseRate, interviewRate, offerRate })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// ==================== DELETE DATA ====================

app.delete('/api/profile', rateLimit(60000, 5), requireAuth, async (req, res) => {
  try {
    const user_id = req.user.id
    const { error } = await supabase.from('profiles').delete().eq('user_id', user_id)
    if (error) throw error
    cacheInvalidate(`readiness:${user_id}`)
    cacheInvalidate(`opportunity:${user_id}`)
    cacheInvalidate(`skillGaps:${user_id}`)
    cacheInvalidate(`actions:${user_id}`)
    res.json({ ok: true, message: 'Profile deleted.' })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

app.delete('/api/applications', rateLimit(60000, 5), requireAuth, async (req, res) => {
  try {
    const user_id = req.user.id
    const { error } = await supabase.from('applications').delete().eq('user_id', user_id)
    if (error) throw error
    cacheInvalidate(`apps:${user_id}`)
    res.json({ ok: true, message: 'All applications deleted.' })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

app.delete('/api/account', rateLimit(60000, 3), requireAuth, async (req, res) => {
  try {
    const user_id = req.user.id
    await supabase.from('applications').delete().eq('user_id', user_id)
    await supabase.from('profiles').delete().eq('user_id', user_id)
    cacheInvalidate(`readiness:${user_id}`)
    cacheInvalidate(`opportunity:${user_id}`)
    cacheInvalidate(`skillGaps:${user_id}`)
    cacheInvalidate(`actions:${user_id}`)
    cacheInvalidate(`apps:${user_id}`)
    res.json({ ok: true, message: 'All your data has been deleted.' })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// ==================== DATA EXPORT ====================

app.get('/api/export', rateLimit(60000, 10), requireAuth, async (req, res) => {
  try {
    const user_id = req.user.id
    const [profileRes, appsRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('user_id', user_id).single(),
      supabase.from('applications').select('*').eq('user_id', user_id).order('created_at', { ascending: false }),
    ])
    const exportData = {
      exported_at: new Date().toISOString(),
      user_id,
      profile: profileRes.data || null,
      applications: appsRes.data || [],
    }
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Content-Disposition', `attachment; filename="jobfit-export-${Date.now()}.json"`)
    res.json(exportData)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

app.get('/api/export/csv', rateLimit(60000, 10), requireAuth, async (req, res) => {
  try {
    const user_id = req.user.id
    const [profileRes, appsRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('user_id', user_id).single(),
      supabase.from('applications').select('*').eq('user_id', user_id).order('created_at', { ascending: false }),
    ])
    if (appsRes.error) throw appsRes.error
    const profile = profileRes.data || null
    const data = appsRes.data || []

    const profileHeader = profile ? [
      `# Profile`,
      `Target Role,"${(profile.target_role || '').replace(/"/g, '""')}"`,
      `Experience,"${(profile.experience_level || '').replace(/"/g, '""')}"`,
      `Skills,"${(profile.skills || []).join('; ')}"`,
      `Location,"${(profile.location || '').replace(/"/g, '""')}"`,
      `Education,"${(profile.education || '').replace(/"/g, '""')}"`,
      '',
    ] : ['# Profile', 'No profile data', '']

    const headers = ['Job Title', 'Company', 'Location', 'Status', 'Applied Date', 'Notes', 'Salary Min', 'Salary Max']
    const rows = data.map(a => [
      a.job_title, a.company, a.location, a.status,
      a.applied_at || '', a.notes || '', a.salary_min || '', a.salary_max || ''
    ])
    const csv = [...profileHeader, headers.join(','), ...rows.map(r => r.map(c => `"${(c || '').replace(/"/g, '""')}"`).join(','))].join('\n')
    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', `attachment; filename="jobfit-applications-${Date.now()}.csv"`)
    res.send(csv)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

// ==================== ALTERNATIVE CAREER PATHS (Phase 8) ====================

app.get('/api/alternatives', rateLimit(60000, 10), requireAuth, async (req, res) => {
  try {
    const userId = req.user.id
    const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', userId).single()
    if (!profile) return res.status(404).json({ error: 'Profile not found' })

    const { data: jobs } = await supabase.from('jobs').select('*').order('created_at', { ascending: false }).limit(200)
    if (!jobs || jobs.length === 0) return res.json([])

    const userSkills = (profile.skills || []).map(s => s.toLowerCase())
    const currentRole = (profile.target_role || '').toLowerCase()

    // Group jobs by title pattern, find roles the user has skills for but isn't targeting
    const roleGroups = {}
    for (const job of jobs) {
      const title = (job.title || '').toLowerCase()
      if (title.includes(currentRole) && currentRole.length > 2) continue
      const normalized = title.replace(/(junior|trainee|senior|sr\.|lead|intern|fresher|entry level)/gi, '').trim()
      if (!roleGroups[normalized]) roleGroups[normalized] = { title: normalized, jobs: [], allSkills: new Set() }
      roleGroups[normalized].jobs.push(job)
      ;(job.required_skills || []).forEach(s => roleGroups[normalized].allSkills.add(s.toLowerCase()))
    }

    const alternatives = []
    for (const [, group] of Object.entries(roleGroups)) {
      if (group.jobs.length < 2) continue
      const jobSkills = [...group.allSkills]
      const matched = userSkills.filter(us => jobSkills.some(js => js.includes(us) || us.includes(js)))
      const missing = jobSkills.filter(js => !userSkills.some(us => us.includes(js) || js.includes(us)))
      const fitPct = jobSkills.length > 0 ? Math.round((matched.length / jobSkills.length) * 100) : 0
      if (fitPct < 20 || fitPct > 90) continue

      const tiers = group.jobs.map(j => j.company_tier)
      const hasSuperDream = tiers.includes('super_dream')
      const hasDream = tiers.includes('dream')
      const opportunityLevel = hasSuperDream ? 'High' : hasDream ? 'Medium' : 'Standard'

      const gapSize = missing.length
      const transitionDifficulty = gapSize <= 2 ? 'Low' : gapSize <= 4 ? 'Medium' : 'High'

      const companies = [...new Set(group.jobs.map(j => j.company))].slice(0, 5)

      alternatives.push({
        role: group.title.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
        fit_score: fitPct,
        matched_skills: matched,
        missing_skills: missing.slice(0, 5),
        transition_difficulty: transitionDifficulty,
        opportunity_level: opportunityLevel,
        job_count: group.jobs.length,
        top_companies: companies,
        sample_salary: {
          min: Math.min(...group.jobs.filter(j => j.salary_min > 0).map(j => j.salary_min), 0),
          max: Math.max(...group.jobs.filter(j => j.salary_max > 0).map(j => j.salary_max), 0),
        },
      })
    }

    alternatives.sort((a, b) => b.fit_score - a.fit_score)
    res.json(alternatives.slice(0, 5))
  } catch (e) {
    console.error('Alternatives error:', e)
    res.status(500).json({ error: 'Failed to generate alternatives' })
  }
})

// ==================== OUTCOME LEARNING (Phase 9) ====================

app.get('/api/outcomes/patterns', rateLimit(60000, 10), requireAuth, async (req, res) => {
  try {
    const userId = req.user.id
    const { data: apps } = await supabase
      .from('applications')
      .select('*')
      .eq('user_id', userId)
      .in('status', ['rejected', 'interview', 'offer'])
    if (!apps || apps.length === 0) return res.json({ patterns: [], total_rejections: 0, total_interviews: 0, total_offers: 0 })

    const rejections = apps.filter(a => a.status === 'rejected')
    const interviews = apps.filter(a => a.status === 'interview')
    const offers = apps.filter(a => a.status === 'offer')
    const patterns = []

    if (rejections.length >= 2) {
      const expGaps = rejections.filter(a => {
        const skills = a.required_skills || []
        return skills.length > 3
      })
      if (expGaps.length >= 2) {
        patterns.push({
          type: 'skill_mismatch',
          description: `${expGaps.length} of ${rejections.length} rejections had 4+ required skills you may not match`,
          count: expGaps.length,
          total: rejections.length,
        })
      }

      const tierPattern = rejections.filter(a => {
        const job = apps.find(x => x.id === a.id)
        return a.salary_min > 8
      })
      if (tierPattern.length >= 2) {
        patterns.push({
          type: 'ambitious_tier',
          description: `${tierPattern.length} of ${rejections.length} rejections were at higher-tier companies. Consider building more experience first.`,
          count: tierPattern.length,
          total: rejections.length,
        })
      }
    }

    res.json({
      patterns,
      total_rejections: rejections.length,
      total_interviews: interviews.length,
      total_offers: offers.length,
      conversion_rate: rejections.length + interviews.length + offers.length > 0
        ? Math.round(((interviews.length + offers.length) / (rejections.length + interviews.length + offers.length)) * 100)
        : 0,
    })
  } catch (e) {
    console.error('Outcome patterns error:', e)
    res.status(500).json({ error: 'Failed to analyze patterns' })
  }
})

app.get('/api/outcomes/suggestions', rateLimit(60000, 10), requireAuth, async (req, res) => {
  try {
    const userId = req.user.id
    const suggestions = []
    const [patternsRes, gapsRes] = await Promise.all([
      supabase.from('applications').select('*').eq('user_id', userId),
      supabase.from('profiles').select('skills').eq('user_id', userId).single(),
    ])
    const apps = patternsRes.data || []
    const profile = gapsRes.data
    const rejections = apps.filter(a => a.status === 'rejected')

    if (rejections.length >= 3) {
      suggestions.push({
        id: 'review_approach',
        text: `You have ${rejections.length} rejections. Review the common missing skills and consider prioritizing one high-demand skill.`,
        type: 'strategy',
        dismissible: true,
      })
    }

    if (apps.filter(a => a.status === 'saved').length >= 5) {
      suggestions.push({
        id: 'apply_more',
        text: `You have ${apps.filter(a => a.status === 'saved').length} saved jobs waiting. Apply to at least 2-3 today to increase your chances.`,
        type: 'action',
        dismissible: true,
      })
    }

    if (apps.filter(a => a.status === 'interview').length > 0) {
      suggestions.push({
        id: 'prep_interview',
        text: `You have ${apps.filter(a => a.status === 'interview').length} upcoming interviews. Review the matched and missing skills for each role.`,
        type: 'action',
        dismissible: true,
      })
    }

    const noApps = apps.length === 0
    if (noApps) {
      suggestions.push({
        id: 'start_tracking',
        text: 'Start tracking your applications to get personalized insights and pattern analysis.',
        type: 'action',
        dismissible: true,
      })
    }

    res.json(suggestions)
  } catch (e) {
    console.error('Suggestions error:', e)
    res.status(500).json({ error: 'Failed to generate suggestions' })
  }
})

// Interview prep
app.get('/api/outcomes/interview-prep', rateLimit(60000, 10), requireAuth, async (req, res) => {
  try {
    const user_id = req.user.id
    const { application_id } = req.query
    if (!application_id) return res.status(400).json({ error: 'application_id required' })
    const { data: app } = await supabase.from('applications').select('*').eq('id', application_id).eq('user_id', user_id).single()
    if (!app) return res.status(404).json({ error: 'Application not found' })
    const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', user_id).single()
    if (!profile) return res.status(404).json({ error: 'Profile not found' })

    const userSkills = (profile.skills || []).map(s => s.toLowerCase())
    const jobSkills = (app.required_skills || []).map(s => s.toLowerCase())
    const matched = jobSkills.filter(js => userSkills.some(us => us.includes(js) || js.includes(us)))
    const missing = jobSkills.filter(js => !userSkills.some(us => us.includes(js) || js.includes(us)))

    res.json({
      job_title: app.job_title,
      company: app.company,
      matched_skills: matched,
      missing_skills: missing,
      review_topics: missing.map(s => `Review ${s} fundamentals — it's required for this role but not in your skill set.`),
      strength_topics: matched.map(s => `Be ready to discuss your experience with ${s}.`),
    })
  } catch (e) {
    console.error('Interview prep error:', e)
    res.status(500).json({ error: 'Failed to generate prep' })
  }
})

// --- Bookmarks ---
app.get('/api/bookmarks', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('bookmarks')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
    if (error) throw error
    res.json(data || [])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/bookmarks', requireAuth, async (req, res) => {
  try {
    const { job_id, job_title, company, location, url, salary_min, salary_max, salary_currency, required_skills, source } = req.body
    if (!job_id) return res.status(400).json({ error: 'job_id required' })
    const { data, error } = await supabase
      .from('bookmarks')
      .upsert({
        user_id: req.user.id,
        job_id: sanitizeString(job_id, 200),
        job_title: sanitizeString(job_title, 200),
        company: sanitizeString(company, 200),
        location: sanitizeString(location, 200),
        url: sanitizeString(url, 500),
        salary_min: Number(salary_min) || 0,
        salary_max: Number(salary_max) || 0,
        salary_currency: sanitizeString(salary_currency, 10),
        required_skills: sanitizeArray(required_skills),
        source: sanitizeString(source, 50),
      }, { onConflict: 'user_id,job_id' })
      .select()
      .single()
    if (error) throw error
    res.json(data)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.delete('/api/bookmarks/:jobId', requireAuth, async (req, res) => {
  try {
    const { error } = await supabase
      .from('bookmarks')
      .delete()
      .eq('user_id', req.user.id)
      .eq('job_id', req.params.jobId)
    if (error) throw error
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// --- Score History ---
app.get('/api/scores/history', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('score_history')
      .select('*')
      .eq('user_id', req.user.id)
      .order('recorded_at', { ascending: true })
      .limit(60)
    if (error) throw error
    res.json(data || [])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/scores/snapshot', requireAuth, async (req, res) => {
  try {
    const [readinessRes, opportunityRes] = await Promise.allSettled([
      calculateReadinessScore(req.user.id),
      calculateOpportunityScore(req.user.id),
    ])
    const readiness = readinessRes.status === 'fulfilled' ? readinessRes.value : null
    const opportunity = opportunityRes.status === 'fulfilled' ? opportunityRes.value : null

    if (!readiness && !opportunity) return res.json({ skipped: true })

    const { data, error } = await supabase
      .from('score_history')
      .insert({
        user_id: req.user.id,
        readiness_score: readiness?.score || 0,
        opportunity_score: opportunity?.score || 0,
        recorded_at: new Date().toISOString(),
      })
      .select()
      .single()
    if (error) throw error
    res.json(data)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// --- Auth: Forgot Password ---
app.post('/api/auth/forgot-password', rateLimit(300000, 3), async (req, res) => {
  try {
    const { email } = req.body
    if (!email) return res.status(400).json({ error: 'Email required' })
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${req.headers.origin || 'http://localhost:5173'}/signin`,
    })
    if (error) throw error
    res.json({ ok: true, message: 'If this email is registered, you will receive a password reset link.' })
  } catch (err) {
    res.json({ ok: true, message: 'If this email is registered, you will receive a password reset link.' })
  }
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`JobFit backend running on port ${PORT}`)
  
  // Initial sync on startup - all sources
  fetchAllJobs()
    .then(async (jobs) => {
      let synced = 0
      for (const job of jobs) {
        const { error } = await supabase
          .from('jobs')
          .upsert({
            source_id: job.source_id,
            source: job.source,
            title: job.title,
            company: job.company,
            location: job.location,
            url: job.url,
            description: job.description,
            required_skills: job.required_skills,
            min_experience: job.min_experience,
            work_mode: job.work_mode,
            company_tier: job.company_tier || 'other',
            tier_label: job.tier_label || 'Elite',
            salary_min: job.salary_min || 0,
            salary_max: job.salary_max || 0,
            salary_currency: job.salary_currency || 'LPA',
            last_verified_at: new Date().toISOString(),
          }, { onConflict: 'source_id,source' })
        if (!error) synced++
      }
      console.log(`Synced ${synced}/${jobs.length} jobs from all sources`)
    })
    .catch(err => console.error('Initial sync failed:', err))
})
