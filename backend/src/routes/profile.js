import { cacheInvalidate } from '../lib/cache.js'

function sanitizeString(str, maxLen = 500) {
  if (typeof str !== 'string') return ''
  return str.trim().substring(0, maxLen)
}
function sanitizeArray(arr, maxItems = 20) {
  if (!Array.isArray(arr)) return []
  return arr.filter(x => typeof x === 'string').map(x => x.trim().substring(0, 100)).slice(0, maxItems)
}

export default function profileRoutes(app, { supabase, rateLimit, requireAuth }) {
  app.get('/api/profile', rateLimit(60000, 30), requireAuth, async (req, res) => {
    try {
      const user_id = req.user.id
      const { data, error } = await supabase.from('profiles').select('*').eq('user_id', user_id).single()
      if (error && error.code !== 'PGRST116') throw error
      res.json(data || null)
    } catch (e) { res.status(500).json({ error: 'Internal server error' }) }
  })

  app.put('/api/profile', rateLimit(60000, 20), requireAuth, async (req, res) => {
    try {
      const user_id = req.user.id
      const allowed = ['target_role', 'education', 'github', 'portfolio', 'location', 'work_mode', 'experience_level', 'skills', 'certifications', 'projects']
      const fields = { user_id }
      for (const key of allowed) {
        if (req.body[key] !== undefined) fields[key] = req.body[key]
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
    } catch (e) { res.status(500).json({ error: 'Internal server error' }) }
  })

  app.delete('/api/profile', rateLimit(60000, 5), requireAuth, async (req, res) => {
    try {
      const user_id = req.user.id
      const { error: profileError } = await supabase.from('profiles').delete().eq('user_id', user_id)
      if (profileError) throw profileError
      // Delete Supabase Auth user
      const { error: authError } = await supabase.auth.admin.deleteUser(user_id)
      if (authError) throw authError
      cacheInvalidate(`readiness:${user_id}`)
      cacheInvalidate(`opportunity:${user_id}`)
      cacheInvalidate(`skillGaps:${user_id}`)
      cacheInvalidate(`actions:${user_id}`)
      res.json({ ok: true, message: 'Account and all data deleted.' })
    } catch (e) { res.status(500).json({ error: 'Internal server error' }) }
  })
}
