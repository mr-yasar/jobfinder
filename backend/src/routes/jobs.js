import { fetchAllJobs } from '../services/jobSources.js'
import { calculateFitScore, getDecisionLabel } from '../services/fitScore.js'
import { cacheGet, cacheSet, TTL } from '../lib/cache.js'

export default function jobRoutes(app, { supabase, rateLimit, requireAuth }) {
  app.post('/api/jobs/sync', rateLimit(300000, 5), requireAuth, async (req, res) => {
    try {
      const jobs = await fetchAllJobs()
      const BATCH_SIZE = 50
      let synced = 0
      let errors = []
      const dedupedJobs = [...new Map(jobs.map(j => [`${j.source_id}:${j.source}`, j])).values()]
      for (let i = 0; i < dedupedJobs.length; i += BATCH_SIZE) {
        const batch = dedupedJobs.slice(i, i + BATCH_SIZE).map(job => ({
          source_id: job.source_id, source: job.source, title: job.title,
          company: job.company, location: job.location, url: job.url,
          description: job.description, required_skills: job.required_skills,
          min_experience: job.min_experience, work_mode: job.work_mode,
          company_tier: job.company_tier, tier_label: job.tier_label,
          salary_min: job.salary_min, salary_max: job.salary_max,
          salary_currency: job.salary_currency, last_verified_at: new Date().toISOString(),
        }))
        const { error } = await supabase.from('jobs').upsert(batch, { onConflict: 'source_id,source' })
        if (!error) synced += batch.length
        else errors.push(error.message)
      }
      // Prune jobs older than 30 days to protect database storage (Supabase free-tier: 500MB limit)
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
      const { error: pruneError, count: pruned } = await supabase
        .from('jobs')
        .delete({ count: 'exact' })
        .lt('last_verified_at', thirtyDaysAgo)
      if (pruneError) console.warn('Job pruning error:', pruneError.message)
      else console.log(`Pruned ${pruned ?? 0} jobs older than 30 days`)

      res.json({ synced, total: jobs.length, errors: errors.slice(0, 5), pruned: pruned ?? 0 })
    } catch (err) {
      console.error('Job sync error:', err)
      res.status(500).json({ error: 'Failed to sync jobs' })
    }
  })

  app.get('/api/jobs', rateLimit(60000, 60), requireAuth, async (req, res) => {
    try {
      const { limit = 150 } = req.query
      const userId = req.user.id

      // Fetch user profile to calculate fit scores
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', userId).single()

      const cacheKey = 'jobs:all'
      let finalResult = cacheGet(cacheKey)

      if (!finalResult) {
        const { data, error } = await supabase.from('jobs').select('*').order('created_at', { ascending: false }).limit(500)
        if (error) return res.status(500).json({ error: error.message })

        const tamilNadu = [], southIndia = [], restIndia = [], remote = []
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

        tamilNadu.sort(tierSort); southIndia.sort(tierSort); restIndia.sort(tierSort); remote.sort(tierSort)
        
        const sortedJobs = [
          ...tamilNadu,
          ...southIndia,
          ...restIndia,
          ...remote,
        ].map(job => ({
          ...job,
          outdated: job.last_verified_at && (Date.now() - new Date(job.last_verified_at).getTime() > 21 * 24 * 60 * 60 * 1000),
        }))

        finalResult = sortedJobs
        cacheSet(cacheKey, finalResult, TTL.JOBS)
      }

      // Slice the result according to request limit
      const resultSlice = finalResult.slice(0, parseInt(limit))

      // Dynamically attach fit score for this user's profile
      const scoredResult = resultSlice.map(job => {
        const fitScore = calculateFitScore(job, profile)
        const decision = getDecisionLabel(fitScore.score)
        return { ...job, fit: fitScore, decision }
      })

      res.json(scoredResult)
    } catch (e) {
      console.error('API jobs fetch error:', e)
      res.status(500).json({ error: 'Internal server error' })
    }
  })

  app.get('/api/jobs/scored', rateLimit(60000, 20), requireAuth, async (req, res) => {
    const userId = req.user.id
    try {
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', userId).single()
      if (!profile) return res.status(404).json({ error: 'Profile not found' })
      const { data: jobs, error } = await supabase.from('jobs').select('*').order('created_at', { ascending: false }).limit(100)
      if (error) throw error
      const scoredJobs = (jobs || []).map(job => {
        const fitScore = calculateFitScore(job, profile)
        const decision = getDecisionLabel(fitScore.score)
        return { ...job, fit: fitScore, decision }
      })
      scoredJobs.sort((a, b) => b.fit.score - a.fit.score)
      res.json(scoredJobs)
    } catch (err) {
      console.error('Scored jobs error:', err)
      res.status(500).json({ error: 'Failed to calculate fit scores' })
    }
  })

  app.get('/api/scores/fit/:jobId', rateLimit(60000, 30), requireAuth, async (req, res) => {
    const userId = req.user.id
    const { jobId } = req.params
    try {
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', userId).single()
      if (!profile) return res.status(404).json({ error: 'Profile not found' })
      const { data: job } = await supabase.from('jobs').select('*').eq('id', jobId).single()
      if (!job) return res.status(404).json({ error: 'Job not found' })
      const fitScore = calculateFitScore(job, profile)
      const decision = getDecisionLabel(fitScore.score)
      res.json({ ...fitScore, decision })
    } catch (err) {
      console.error('Fit score error:', err)
      res.status(500).json({ error: 'Failed to calculate fit score' })
    }
  })
}
