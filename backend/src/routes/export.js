function skillsMatch(userSkill, jobSkill) {
  if (userSkill === jobSkill) return true
  if (userSkill.includes(jobSkill) || jobSkill.includes(userSkill)) return true
  const aliases = { js: 'javascript', ts: 'typescript', py: 'python', rb: 'ruby', k8s: 'kubernetes', reactjs: 'react', vuejs: 'vue', angularjs: 'angular', nodejs: 'node', postgresql: 'postgres', mongo: 'mongodb', ml: 'machine learning', ai: 'artificial intelligence', dl: 'deep learning', ds: 'data science', devops: 'development operations' }
  const expanded = aliases[userSkill] || aliases[jobSkill]
  if (expanded && (userSkill.includes(expanded) || jobSkill.includes(expanded) || expanded.includes(userSkill) || expanded.includes(jobSkill))) return true
  return false
}

export default function exportRoutes(app, { supabase, rateLimit, requireAuth }) {
  app.get('/api/export', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const user_id = req.user.id
      const [profileRes, appsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('user_id', user_id).single(),
        supabase.from('applications').select('*').eq('user_id', user_id).order('created_at', { ascending: false }),
      ])
      res.setHeader('Content-Type', 'application/json')
      res.setHeader('Content-Disposition', `attachment; filename="jobfit-export-${Date.now()}.json"`)
      res.json({ exported_at: new Date().toISOString(), user_id, profile: profileRes.data || null, applications: appsRes.data || [] })
    } catch (e) { res.status(500).json({ error: 'Internal server error' }) }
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
        '# Profile', `Target Role,"${(profile.target_role || '').replace(/"/g, '""')}"`,
        `Experience,"${(profile.experience_level || '').replace(/"/g, '""')}"`,
        `Skills,"${(profile.skills || []).join('; ')}"`,
        `Location,"${(profile.location || '').replace(/"/g, '""')}"`,
        `Education,"${(profile.education || '').replace(/"/g, '""')}"`, '',
      ] : ['# Profile', 'No profile data', '']
      const headers = ['Job Title', 'Company', 'Location', 'Status', 'Applied Date', 'Notes', 'Salary Min', 'Salary Max']
      const rows = data.map(a => [a.job_title, a.company, a.location, a.status, a.applied_at || '', a.notes || '', a.salary_min || '', a.salary_max || ''])
      const csv = [...profileHeader, headers.join(','), ...rows.map(r => r.map(c => `"${(c || '').replace(/"/g, '""')}"`).join(','))].join('\n')
      res.setHeader('Content-Type', 'text/csv')
      res.setHeader('Content-Disposition', `attachment; filename="jobfit-applications-${Date.now()}.csv"`)
      res.send(csv)
    } catch (e) { res.status(500).json({ error: 'Internal server error' }) }
  })

  app.get('/api/alternatives', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const userId = req.user.id
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', userId).single()
      if (!profile) return res.status(404).json({ error: 'Profile not found' })
      const { data: jobs } = await supabase.from('jobs').select('*').order('created_at', { ascending: false }).limit(200)
      if (!jobs || jobs.length === 0) return res.json([])
      const userSkills = (profile.skills || []).map(s => s.toLowerCase())
      const currentRole = (profile.target_role || '').toLowerCase()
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
        const matched = userSkills.filter(us => jobSkills.some(js => skillsMatch(us, js)))
        const missing = jobSkills.filter(js => !userSkills.some(us => skillsMatch(us, js)))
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
          fit_score: fitPct, matched_skills: matched, missing_skills: missing.slice(0, 5),
          transition_difficulty: transitionDifficulty, opportunity_level: opportunityLevel,
          job_count: group.jobs.length, top_companies: companies,
          sample_salary: { min: Math.min(...group.jobs.filter(j => j.salary_min > 0).map(j => j.salary_min), 0), max: Math.max(...group.jobs.filter(j => j.salary_max > 0).map(j => j.salary_max), 0) },
        })
      }
      alternatives.sort((a, b) => b.fit_score - a.fit_score)
      res.json(alternatives.slice(0, 5))
    } catch (e) { console.error('Alternatives error:', e); res.status(500).json({ error: 'Failed to generate alternatives' }) }
  })

  app.get('/api/outcomes/patterns', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const userId = req.user.id
      const { data: apps } = await supabase.from('applications').select('*').eq('user_id', userId).in('status', ['rejected', 'interview', 'offer'])
      if (!apps || apps.length === 0) return res.json({ patterns: [], total_rejections: 0, total_interviews: 0, total_offers: 0 })
      const rejections = apps.filter(a => a.status === 'rejected')
      const interviews = apps.filter(a => a.status === 'interview')
      const offers = apps.filter(a => a.status === 'offer')
      const patterns = []
      if (rejections.length >= 2) {
        const expGaps = rejections.filter(a => (a.required_skills || []).length > 3)
        if (expGaps.length >= 2) patterns.push({ type: 'skill_mismatch', description: `${expGaps.length} of ${rejections.length} rejections had 4+ required skills`, count: expGaps.length, total: rejections.length })
      }
      res.json({ patterns, total_rejections: rejections.length, total_interviews: interviews.length, total_offers: offers.length, conversion_rate: rejections.length + interviews.length + offers.length > 0 ? Math.round(((interviews.length + offers.length) / (rejections.length + interviews.length + offers.length)) * 100) : 0 })
    } catch (e) { console.error('Outcome patterns error:', e); res.status(500).json({ error: 'Failed to analyze patterns' }) }
  })

  app.get('/api/outcomes/suggestions', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const userId = req.user.id
      const suggestions = []
      const { data: apps } = await supabase.from('applications').select('*').eq('user_id', userId)
      const rejections = (apps || []).filter(a => a.status === 'rejected')
      if (rejections.length >= 3) suggestions.push({ id: 'review_approach', text: `You have ${rejections.length} rejections. Review common missing skills.`, type: 'strategy', dismissible: true })
      if ((apps || []).filter(a => a.status === 'saved').length >= 5) suggestions.push({ id: 'apply_more', text: `You have ${(apps || []).filter(a => a.status === 'saved').length} saved jobs. Apply to 2-3 today.`, type: 'action', dismissible: true })
      if ((apps || []).filter(a => a.status === 'interview').length > 0) suggestions.push({ id: 'prep_interview', text: `You have ${(apps || []).filter(a => a.status === 'interview').length} upcoming interviews.`, type: 'action', dismissible: true })
      if (!apps || apps.length === 0) suggestions.push({ id: 'start_tracking', text: 'Start tracking applications for personalized insights.', type: 'action', dismissible: true })
      res.json(suggestions)
    } catch (e) { console.error('Suggestions error:', e); res.status(500).json({ error: 'Failed to generate suggestions' }) }
  })

  app.get('/api/outcomes/interview-prep', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const user_id = req.user.id
      const { application_id } = req.query
      if (!application_id) return res.status(400).json({ error: 'application_id required' })
      const { data: appData } = await supabase.from('applications').select('*').eq('id', application_id).eq('user_id', user_id).single()
      if (!appData) return res.status(404).json({ error: 'Application not found' })
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', user_id).single()
      if (!profile) return res.status(404).json({ error: 'Profile not found' })
      const userSkills = (profile.skills || []).map(s => s.toLowerCase())
      const jobSkills = (appData.required_skills || []).map(s => s.toLowerCase())
      const matched = jobSkills.filter(js => userSkills.some(us => skillsMatch(us, js)))
      const missing = jobSkills.filter(js => !userSkills.some(us => skillsMatch(us, js)))
      res.json({ job_title: appData.job_title, company: appData.company, matched_skills: matched, missing_skills: missing, review_topics: missing.map(s => `Review ${s} fundamentals.`), strength_topics: matched.map(s => `Be ready to discuss ${s}.`) })
    } catch (e) { console.error('Interview prep error:', e); res.status(500).json({ error: 'Failed to generate prep' }) }
  })
}
