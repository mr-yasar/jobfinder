import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { supabase } from './lib/supabase.js'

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

// --- Rate Limiting (database-backed with in-memory cache) ---
const rateLimitCache = new Map()

function rateLimit(windowMs = 60000, max = 30) {
  return async (req, res, next) => {
    const key = `${req.ip}:${req.path}`
    const now = Date.now()
    const windowStart = new Date(now - windowMs).toISOString()

    // Short-circuit: check if local memory cache indicates user is already rate-limited
    const cached = rateLimitCache.get(key)
    if (cached && now < cached.expiresAt) {
      if (cached.count > max) {
        const remaining = 0
        const resetTime = Math.ceil(cached.expiresAt / 1000)
        res.set('X-RateLimit-Limit', String(max))
        res.set('X-RateLimit-Remaining', String(remaining))
        res.set('X-RateLimit-Reset', String(resetTime))
        return res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' })
      }
    }

    try {
      const { data, error } = await supabase
        .from('rate_limits')
        .select('count, start_time')
        .eq('key', key)
        .maybeSingle()

      if (error) {
        console.error('Rate limit query error:', error.message)
        return next() // fallback: allow request if DB query fails
      }

      let count = 1
      let startTime = new Date(now).toISOString()

      if (data) {
        const entryStart = new Date(data.start_time)
        if (entryStart < new Date(windowStart)) {
          // Reset window
          const { error: upsertError } = await supabase
            .from('rate_limits')
            .upsert({ key, count: 1, start_time: new Date(now).toISOString() })
          if (upsertError) console.error('Rate limit reset error:', upsertError.message)
        } else {
          // Increment count
          count = data.count + 1
          startTime = data.start_time
          const { error: updateError } = await supabase
            .from('rate_limits')
            .update({ count })
            .eq('key', key)
          if (updateError) console.error('Rate limit increment error:', updateError.message)
        }
      } else {
        // Create new entry
        const { error: insertError } = await supabase
          .from('rate_limits')
          .insert({ key, count: 1, start_time: new Date(now).toISOString() })
        if (insertError) console.error('Rate limit insert error:', insertError.message)
      }

      const expiresAt = new Date(startTime).getTime() + windowMs
      // Sync local memory cache
      rateLimitCache.set(key, { count, expiresAt })

      const remaining = Math.max(0, max - count)
      res.set('X-RateLimit-Limit', String(max))
      res.set('X-RateLimit-Remaining', String(remaining))
      res.set('X-RateLimit-Reset', String(Math.ceil(expiresAt / 1000)))

      if (count > max) {
        return res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' })
      }
      next()
    } catch (err) {
      console.error('Rate limit middleware exception:', err)
      next() // fallback: allow request if middleware crashes
    }
  }
}

// --- Internal API Auth ---
// Used ONLY for server-to-server or cron/scheduled backend calls.
// Never expose INTERNAL_API_SECRET to the browser or frontend.
// Set INTERNAL_API_SECRET to a random 32+ character string in .env.
const _internalSecret = process.env.INTERNAL_API_SECRET
if (!_internalSecret) {
  // Warn loudly on startup — fall back to refusing all internal-auth calls
  console.warn('[SECURITY] INTERNAL_API_SECRET is not set. Internal-auth routes will be blocked.')
}

function requireInternalAuth(req, res, next) {
  const provided = req.headers['x-internal-secret']
  if (!_internalSecret || !provided || provided !== _internalSecret) {
    return res.status(401).json({ error: 'Internal authentication required.' })
  }
  req.user = { id: 'service-role', role: 'service-role' }
  next()
}

// --- User Auth Middleware ---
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
const ctx = { supabase, rateLimit, requireAuth, requireInternalAuth }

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

export { app }
