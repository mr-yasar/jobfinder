import { analyzeSkillGaps, generateNextActions, simulateSkillLearning } from '../services/skillGap.js'
import { generateDailyPlan, analyzeJobDescription } from '../services/planning.js'
import { cacheGet, cacheSet, TTL } from '../lib/cache.js'

export default function skillRoutes(app, { supabase, rateLimit, requireAuth }) {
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
    } catch (err) { console.error('Skill gap error:', err); res.status(500).json({ error: 'Failed to analyze skill gaps' }) }
  })

  app.get('/api/actions/next', rateLimit(60000, 20), requireAuth, async (req, res) => {
    const userId = req.user.id
    const cacheKey = `actions:${userId}`
    const cached = cacheGet(cacheKey)
    if (cached) return res.json(cached)
    try {
      const actions = await generateNextActions(userId)
      cacheSet(cacheKey, actions, TTL.READINESS)
      res.json(actions)
    } catch (err) { console.error('Next actions error:', err); res.status(500).json({ error: 'Failed to generate actions' }) }
  })

  app.get('/api/skills/simulate', rateLimit(60000, 20), requireAuth, async (req, res) => {
    const userId = req.user.id
    const skill = req.query.skill
    if (!skill) return res.status(400).json({ error: 'skill required' })
    try {
      const result = await simulateSkillLearning(userId, skill)
      if (!result) return res.status(404).json({ error: 'Profile not found' })
      res.json(result)
    } catch (err) { console.error('Skill simulation error:', err); res.status(500).json({ error: 'Failed to simulate skill learning' }) }
  })

  app.get('/api/plan/daily', rateLimit(60000, 20), requireAuth, async (req, res) => {
    const userId = req.user.id
    const minutes = parseInt(req.query.minutes) || 60
    try {
      const plan = await generateDailyPlan(userId, minutes)
      if (!plan) return res.status(404).json({ error: 'Profile not found' })
      res.json(plan)
    } catch (err) { console.error('Daily plan error:', err); res.status(500).json({ error: 'Failed to generate plan' }) }
  })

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
    } catch (err) { console.error('JD analysis error:', err); res.status(400).json({ error: err.message }) }
  })
}
