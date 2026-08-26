import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { supabase } from './lib/supabase.js'
import { fetchAllJobs } from './services/jobSources.js'
import { cacheGet, cacheSet } from './lib/cache.js'

import authRoutes from './routes/auth.js'
import jobRoutes from './routes/jobs.js'
import profileRoutes from './routes/profile.js'
import applicationRoutes from './routes/applications.js'
import bookmarkRoutes from './routes/bookmarks.js'
import skillRoutes from './routes/skills.js'
import resumeRoutes from './routes/resume.js'
import exportRoutes from './routes/export.js'
import aiRoutes from './routes/ai.js'

const app = express()
const PORT = process.env.PORT || 3001
app.set('trust proxy', 1)

app.use(helmet({ contentSecurityPolicy: false }))
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173', credentials: true }))
app.use(express.json({ limit: '1mb' }))

// Request logger (dev only)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    const start = Date.now()
    res.on('finish', () => {
      const ms = Date.now() - start
      if (req.path !== '/api/health') {
        console.log(`${req.method} ${req.path} ${res.statusCode} ${ms}ms`)
      }
    })
    next()
  })
}

// --- Rate Limiting (in-memory) ---
const rateLimits = new Map()
function rateLimit(windowMs = 60000, max = 30) {
  return (req, res, next) => {
    const key = req.ip + req.path
    const now = Date.now()
    const entry = rateLimits.get(key)
    if (!entry || now - entry.start > windowMs) {
      rateLimits.set(key, { start: now, count: 1 })
      res.set('X-RateLimit-Limit', String(max))
      res.set('X-RateLimit-Remaining', String(max - 1))
      return next()
    }
    entry.count++
    const remaining = Math.max(0, max - entry.count)
    res.set('X-RateLimit-Limit', String(max))
    res.set('X-RateLimit-Remaining', String(remaining))
    res.set('X-RateLimit-Reset', String(Math.ceil((entry.start + windowMs) / 1000)))
    if (entry.count > max) {
      return res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' })
    }
    next()
  }
}
setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of rateLimits) {
    if (now - entry.start > 300000) rateLimits.delete(key)
  }
}, 300000)

// --- Auth Middleware ---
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

// Shared context for route modules
const ctx = { supabase, rateLimit, requireAuth }

// Health check
app.get('/api/health', async (req, res) => {
  try { await supabase.from('profiles').select('id').limit(1) } catch {}
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Register all route modules
authRoutes(app, ctx)
jobRoutes(app, ctx)
profileRoutes(app, ctx)
applicationRoutes(app, ctx)
bookmarkRoutes(app, ctx)
skillRoutes(app, ctx)
resumeRoutes(app, ctx)
exportRoutes(app, ctx)
aiRoutes(app, ctx)

// API versioning: /api/v1/* -> /api/*
app.use('/api/v1', (req, res, next) => {
  const newUrl = req.originalUrl.replace('/api/v1', '/api')
  return res.redirect(newUrl)
})

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err)
  res.status(500).json({ error: 'Internal server error' })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' })
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`JobFit backend running on port ${PORT}`)

  // Initial sync on startup - batch upsert
  fetchAllJobs()
    .then(async (jobs) => {
      // Validate jobs data
      const validJobs = jobs.filter(j => j && j.source_id && j.title)
      if (validJobs.length === 0) {
        console.warn('No valid jobs found during initial sync')
        return
      }
      const BATCH_SIZE = 50
      let synced = 0
      const dedupedJobs = [...new Map(validJobs.map(j => [`${j.source_id}:${j.source}`, j])).values()]
      for (let i = 0; i < dedupedJobs.length; i += BATCH_SIZE) {
        const batch = dedupedJobs.slice(i, i + BATCH_SIZE).map(job => ({
          source_id: job.source_id, source: job.source, title: job.title,
          company: job.company, location: job.location, url: job.url,
          description: job.description, required_skills: job.required_skills,
          min_experience: job.min_experience, work_mode: job.work_mode,
          company_tier: job.company_tier || 'other', tier_label: job.tier_label || 'Elite',
          salary_min: job.salary_min || 0, salary_max: job.salary_max || 0,
          salary_currency: job.salary_currency || 'LPA', last_verified_at: new Date().toISOString(),
        }))
        const { error } = await supabase.from('jobs').upsert(batch, { onConflict: 'source_id,source' })
        if (!error) synced += batch.length
        else console.error('Batch upsert error:', error.message)
      }
      console.log(`Synced ${synced}/${dedupedJobs.length} jobs from all sources`)
    })
    .catch(err => console.error('Initial sync failed:', err.message))

  // Keep Supabase free-tier alive
  setInterval(async () => {
    try { await fetch(`http://localhost:${PORT}/api/health`) } catch {}
  }, 5 * 24 * 60 * 60 * 1000)
})
