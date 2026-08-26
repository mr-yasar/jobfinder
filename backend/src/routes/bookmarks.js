import { calculateReadinessScore, calculateOpportunityScore } from '../services/scoring.js'
import { cacheGet, cacheSet, cacheInvalidate, TTL } from '../lib/cache.js'

function sanitizeString(str, maxLen = 500) {
  if (typeof str !== 'string') return ''
  return str.trim().substring(0, maxLen)
}
function sanitizeArray(arr, maxItems = 20) {
  if (!Array.isArray(arr)) return []
  return arr.filter(x => typeof x === 'string').map(x => x.trim().substring(0, 100)).slice(0, maxItems)
}

export default function bookmarkRoutes(app, { supabase, rateLimit, requireAuth }) {
  app.get('/api/bookmarks', requireAuth, async (req, res) => {
    try {
      const { data, error } = await supabase.from('bookmarks').select('*').eq('user_id', req.user.id).order('created_at', { ascending: false })
      if (error) throw error
      res.json(data || [])
    } catch (err) { res.status(500).json({ error: 'Internal server error' }) }
  })

  app.post('/api/bookmarks', requireAuth, async (req, res) => {
    try {
      const { job_id, job_title, company, location, url, salary_min, salary_max, salary_currency, required_skills, source } = req.body
      if (!job_id) return res.status(400).json({ error: 'job_id required' })
      const { data, error } = await supabase.from('bookmarks').upsert({
        user_id: req.user.id, job_id: sanitizeString(job_id, 200),
        job_title: sanitizeString(job_title, 200), company: sanitizeString(company, 200),
        location: sanitizeString(location, 200), url: sanitizeString(url, 500),
        salary_min: Number(salary_min) || 0, salary_max: Number(salary_max) || 0,
        salary_currency: sanitizeString(salary_currency, 10),
        required_skills: sanitizeArray(required_skills), source: sanitizeString(source, 50),
      }, { onConflict: 'user_id,job_id' }).select().single()
      if (error) throw error
      res.json(data)
    } catch (err) { res.status(500).json({ error: 'Internal server error' }) }
  })

  app.delete('/api/bookmarks/:jobId', requireAuth, async (req, res) => {
    try {
      const { error } = await supabase.from('bookmarks').delete().eq('user_id', req.user.id).eq('job_id', req.params.jobId)
      if (error) throw error
      res.json({ ok: true })
    } catch (err) { res.status(500).json({ error: 'Internal server error' }) }
  })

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
    } catch (err) { console.error('Readiness score error:', err); res.status(500).json({ error: 'Failed to calculate readiness score' }) }
  })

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
    } catch (err) { console.error('Opportunity score error:', err); res.status(500).json({ error: 'Failed to calculate opportunity score' }) }
  })

  app.get('/api/scores/history', requireAuth, async (req, res) => {
    try {
      const { data, error } = await supabase.from('score_history').select('*').eq('user_id', req.user.id).order('recorded_at', { ascending: true }).limit(60)
      if (error) throw error
      res.json(data || [])
    } catch (err) { res.status(500).json({ error: 'Internal server error' }) }
  })

  app.post('/api/scores/snapshot', requireAuth, async (req, res) => {
    try {
      const [readinessRes, opportunityRes] = await Promise.allSettled([
        calculateReadinessScore(req.user.id), calculateOpportunityScore(req.user.id),
      ])
      const readiness = readinessRes.status === 'fulfilled' ? readinessRes.value : null
      const opportunity = opportunityRes.status === 'fulfilled' ? opportunityRes.value : null
      if (!readiness && !opportunity) return res.json({ skipped: true })
      const { data, error } = await supabase.from('score_history').insert({
        user_id: req.user.id, readiness_score: readiness?.score || 0,
        opportunity_score: opportunity?.score || 0, recorded_at: new Date().toISOString(),
      }).select().single()
      if (error) throw error
      res.json(data)
    } catch (err) { res.status(500).json({ error: 'Internal server error' }) }
  })
}
