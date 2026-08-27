import { cacheInvalidate } from '../lib/cache.js'
import { sanitizeString, sanitizeArray } from '../lib/sanitize.js'

const VALID_STATUSES = ['saved', 'applied', 'assessment', 'interview', 'offer', 'rejected', 'withdrawn']


export default function applicationRoutes(app, { supabase, rateLimit, requireAuth }) {
  app.get('/api/applications', rateLimit(60000, 60), requireAuth, async (req, res) => {
    try {
      const user_id = req.user.id
      const { data, error } = await supabase.from('applications').select('*').eq('user_id', user_id).order('updated_at', { ascending: false })
      if (error) throw error
      res.json(data || [])
    } catch (e) { res.status(500).json({ error: 'Internal server error' }) }
  })

  app.post('/api/applications', rateLimit(60000, 30), requireAuth, async (req, res) => {
    try {
      const user_id = req.user.id
      const { job_id, job_title, company, location, url, status, notes, salary_min, salary_max, salary_currency, required_skills } = req.body
      if (!job_title || !company) return res.status(400).json({ error: 'job_title and company required' })
      const statusVal = VALID_STATUSES.includes(status) ? status : 'saved'
      const insert = {
        user_id, job_id: sanitizeString(job_id, 200), job_title: sanitizeString(job_title, 300),
        company: sanitizeString(company, 200), location: sanitizeString(location, 200),
        url: sanitizeString(url, 1000), status: statusVal, notes: sanitizeString(notes, 2000),
        salary_min: Number(salary_min) || 0, salary_max: Number(salary_max) || 0,
        salary_currency: sanitizeString(salary_currency, 10) || 'LPA',
        required_skills: sanitizeArray(required_skills, 20),
        created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      }
      const { data, error } = await supabase.from('applications').insert(insert).select().single()
      if (error) throw error
      res.json(data)
    } catch (e) { res.status(500).json({ error: 'Internal server error' }) }
  })

  app.put('/api/applications/:id', rateLimit(60000, 60), requireAuth, async (req, res) => {
    try {
      const { id } = req.params
      const user_id = req.user.id
      const { status, notes } = req.body
      const update = { updated_at: new Date().toISOString() }
      if (status && VALID_STATUSES.includes(status)) update.status = status
      if (notes !== undefined) update.notes = sanitizeString(notes, 2000)
      const { data, error } = await supabase.from('applications').update(update).eq('id', id).eq('user_id', user_id).select().single()
      if (error) throw error
      res.json(data)
    } catch (e) { res.status(500).json({ error: 'Internal server error' }) }
  })

  app.delete('/api/applications/:id', rateLimit(60000, 30), requireAuth, async (req, res) => {
    try {
      const { id } = req.params
      const user_id = req.user.id
      const { error } = await supabase.from('applications').delete().eq('id', id).eq('user_id', user_id)
      if (error) throw error
      res.json({ ok: true })
    } catch (e) { res.status(500).json({ error: 'Internal server error' }) }
  })

  app.get('/api/applications/stats', rateLimit(60000, 30), requireAuth, async (req, res) => {
    try {
      const user_id = req.user.id
      const { data, error } = await supabase.from('applications').select('status').eq('user_id', user_id)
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
    } catch (e) { res.status(500).json({ error: 'Internal server error' }) }
  })

  app.delete('/api/applications', rateLimit(60000, 5), requireAuth, async (req, res) => {
    try {
      const user_id = req.user.id
      const { error } = await supabase.from('applications').delete().eq('user_id', user_id)
      if (error) throw error
      cacheInvalidate(`apps:${user_id}`)
      res.json({ ok: true, message: 'All applications deleted.' })
    } catch (e) { res.status(500).json({ error: 'Internal server error' }) }
  })

  app.delete('/api/account', rateLimit(60000, 3), requireAuth, async (req, res) => {
    try {
      const user_id = req.user.id
      // Delete Supabase Auth user first. PostgreSQL cascade deletes will handle:
      // - profiles
      // - applications
      // - bookmarks
      // - score_history
      const { error: authError } = await supabase.auth.admin.deleteUser(user_id)
      if (authError) {
        console.error('Account deletion - Supabase auth error:', authError)
        return res.status(400).json({ error: authError.message || 'Failed to delete auth user.' })
      }

      // Explicit database cleanup safety net
      try {
        await supabase.from('profiles').delete().eq('user_id', user_id)
        await supabase.from('applications').delete().eq('user_id', user_id)
        await supabase.from('bookmarks').delete().eq('user_id', user_id)
        await supabase.from('score_history').delete().eq('user_id', user_id)
      } catch (dbErr) {
        console.warn('Backup database deletion cleanup warning:', dbErr)
      }

      cacheInvalidate(`readiness:${user_id}`)
      cacheInvalidate(`opportunity:${user_id}`)
      cacheInvalidate(`skillGaps:${user_id}`)
      cacheInvalidate(`actions:${user_id}`)
      cacheInvalidate(`apps:${user_id}`)
      res.json({ ok: true, message: 'All your data and account has been deleted.' })
    } catch (e) {
      console.error('Account deletion unhandled error:', e)
      res.status(500).json({ error: e.message || 'Internal server error' })
    }
  })
}
