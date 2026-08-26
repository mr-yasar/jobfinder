import { calculateATSScore } from '../services/atsScore.js'
import { generateCoverLetter } from '../services/coverLetter.js'
import { generateInterviewQuestions, evaluateAnswer } from '../services/mockInterview.js'
import { scoreLinkedIn } from '../services/linkedinScore.js'
import { getSalaryBenchmark } from '../services/salaryBenchmark.js'
import { getCertificationRoadmap } from '../services/certifications.js'
import { generateElevatorPitch } from '../services/elevatorPitch.js'
import { generateAlertDigest } from '../services/jobAlerts.js'
import { generateCareerProgress } from '../services/careerProgress.js'
import { suggestNetworkingActions } from '../services/networking.js'
import { researchCompany } from '../services/companyResearch.js'
import { searchCompanies } from '../services/companySearch.js'
import { getCopilotSuggestions } from '../services/aiCopilot.js'
import { generateFollowUp, getFollowUpReminders } from '../services/followUp.js'
import { generateThankYou } from '../services/thankYouNote.js'
import { getSkillsTrending } from '../services/skillsTrending.js'
import { generateWeeklyReport } from '../services/weeklyReport.js'
import { generateOutreachTemplates } from '../services/outreachTemplates.js'

export default function aiRoutes(app, { supabase, rateLimit, requireAuth }) {
  app.post('/api/career-assistant', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { message } = req.body
      if (!message) return res.status(400).json({ error: 'Message required' })
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', req.user.id).single()
      const context = profile ? `User profile: Target role: ${profile.target_role || 'not set'}, Skills: ${(profile.skills || []).join(', ')}, Experience: ${profile.experience_level || 'not set'}, Location: ${profile.location || 'not set'}` : 'User has no profile set up yet.'
      const prompt = `You are JobFit AI's career assistant. Help job seekers with resume review, interview prep, career advice, skill recommendations, and job search strategy. Be concise and actionable.\n\n${context}\n\nUser question: ${message}`
      const { generateWithGroq } = await import('../services/groqFallback.js')
      let reply = await generateWithGroq(prompt, null, { maxTokens: 1024 })
      if (!reply) reply = `I can help with career guidance! Ask about resume review, interview prep, skill gaps, career paths, salary negotiation, or cover letters.`
      res.json({ reply })
    } catch (err) { console.error('Career assistant error:', err); res.status(500).json({ error: 'Failed to generate response' }) }
  })

app.post('/api/ats/score', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { resume_text, jd_text } = req.body
      if (!resume_text || typeof resume_text !== 'string') return res.status(400).json({ error: 'resume_text required' })
      if (!jd_text || typeof jd_text !== 'string') return res.status(400).json({ error: 'jd_text required' })
      if (resume_text.length > 15000) return res.status(400).json({ error: 'Resume text too long (max 15,000 characters)' })
      if (jd_text.length > 10000) return res.status(400).json({ error: 'Job description too long (max 10,000 characters)' })
      const result = calculateATSScore(resume_text, jd_text)
      res.json(result)
    } catch (err) { console.error('ATS score error:', err); res.status(500).json({ error: 'Failed to calculate ATS score' }) }
  })

  app.post('/api/cover-letter/generate', rateLimit(60000, 5), requireAuth, async (req, res) => {
    try {
      const { job_title, company, jd_text } = req.body
      if (!job_title || !company) return res.status(400).json({ error: 'job_title and company required' })
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', req.user.id).single()
      res.json(await generateCoverLetter({ name: profile?.target_role || '', targetRole: profile?.target_role || '', skills: profile?.skills || [], experience: profile?.experience_level || '', location: profile?.location || '', education: profile?.education || '', jobTitle: job_title, company, jdText: jd_text || '' }))
    } catch (err) { console.error('Cover letter error:', err); res.status(500).json({ error: 'Failed to generate cover letter' }) }
  })

  app.post('/api/mock-interview/questions', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { role, skills, experience } = req.body
      if (!role && !skills) return res.status(400).json({ error: 'role or skills required' })
      res.json({ questions: await generateInterviewQuestions({ role, skills, experience }) })
    } catch (err) { console.error('Mock interview error:', err); res.status(500).json({ error: 'Failed to generate questions' }) }
  })

  app.post('/api/mock-interview/evaluate', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { question, answer, role } = req.body
      if (!question || !answer) return res.status(400).json({ error: 'question and answer required' })
      res.json(await evaluateAnswer({ question, answer, role }))
    } catch (err) { console.error('Evaluate answer error:', err); res.status(500).json({ error: 'Failed to evaluate answer' }) }
  })

  app.post('/api/linkedin/score', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { headline, summary, experience, skills, education } = req.body
      if (!headline && !summary) return res.status(400).json({ error: 'headline or summary required' })
      res.json(await scoreLinkedIn({ headline, summary, experience, skills, education }))
    } catch (err) { console.error('LinkedIn score error:', err); res.status(500).json({ error: 'Failed to score LinkedIn profile' }) }
  })

  app.post('/api/salary/benchmark', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { role, experience, location, skills } = req.body
      if (!role) return res.status(400).json({ error: 'role required' })
      res.json(await getSalaryBenchmark({ role, experience, location, skills }))
    } catch (err) { console.error('Salary benchmark error:', err); res.status(500).json({ error: 'Failed to get salary benchmark' }) }
  })

  app.post('/api/certifications/roadmap', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { role, skills, experience, goals } = req.body
      if (!role && !skills) return res.status(400).json({ error: 'role or skills required' })
      res.json(await getCertificationRoadmap({ role, skills, experience, goals }))
    } catch (err) { console.error('Certification roadmap error:', err); res.status(500).json({ error: 'Failed to generate roadmap' }) }
  })

  app.post('/api/pitch/generate', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { name, role, skills, experience, achievements, targetCompany } = req.body
      if (!role && !skills) return res.status(400).json({ error: 'role or skills required' })
      res.json(await generateElevatorPitch({ name, role, skills, experience, achievements, targetCompany }))
    } catch (err) { console.error('Elevator pitch error:', err); res.status(500).json({ error: 'Failed to generate pitch' }) }
  })

  app.get('/api/alerts/digest', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', req.user.id).single()
      const { data: jobs } = await supabase.from('jobs').select('*').limit(20)
      res.json(await generateAlertDigest({ profile, recentJobs: jobs || [], lastVisit: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() }))
    } catch (err) { console.error('Job alert digest error:', err); res.status(500).json({ error: 'Failed to generate digest' }) }
  })

  app.get('/api/career/progress', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', req.user.id).single()
      const { data: scoreHistory } = await supabase.from('score_history').select('*').eq('user_id', req.user.id).order('recorded_at', { ascending: true })
      const { data: apps } = await supabase.from('applications').select('*').eq('user_id', req.user.id)
      res.json(await generateCareerProgress({ profile, scoreHistory: scoreHistory || [], applications: apps || [], skillGaps: [] }))
    } catch (err) { console.error('Career progress error:', err); res.status(500).json({ error: 'Failed to generate progress' }) }
  })

  app.post('/api/networking/suggest', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { contacts } = req.body
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', req.user.id).single()
      res.json(await suggestNetworkingActions({ contacts: contacts || [], profile }))
    } catch (err) { console.error('Networking suggest error:', err); res.status(500).json({ error: 'Failed to generate suggestions' }) }
  })

  app.get('/api/company/search', rateLimit(60000, 30), requireAuth, async (req, res) => {
    try {
      const q = req.query.q || ''
      const hardcoded = searchCompanies(q)
      let dbCompanies = []
      if (q.length >= 2) {
        const { data: dbJobs } = await supabase
          .from('jobs')
          .select('company')
          .ilike('company', `%${q}%`)
          .limit(20)
        if (dbJobs) {
          const seen = new Set(hardcoded.map(c => c.name.toLowerCase()))
          dbCompanies = dbJobs
            .map(j => j.company)
            .filter(name => name && !seen.has(name.toLowerCase()))
            .map(name => ({ name, industry: '', hq: '' }))
          dbCompanies.forEach(c => seen.add(c.name.toLowerCase()))
        }
      }
      res.json([...hardcoded, ...dbCompanies].slice(0, 20))
    }
    catch (err) { console.error('Company search error:', err); res.status(500).json({ error: 'Failed to search companies' }) }
  })

  app.post('/api/company/research', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try { res.json(await researchCompany(req.body)) }
    catch (err) { console.error('Company research error:', err); res.status(500).json({ error: 'Failed to research company' }) }
  })

  app.get('/api/copilot/suggestions', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', req.user.id).single()
      const { data: apps } = await supabase.from('applications').select('*').eq('user_id', req.user.id)
      res.json(await getCopilotSuggestions({ profile, recentActivity: {}, jobs: [], applications: apps || [] }))
    } catch (err) { console.error('Copilot error:', err); res.status(500).json({ error: 'Failed to get suggestions' }) }
  })

  app.get('/api/followup/reminders', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { data: apps } = await supabase.from('applications').select('*').eq('user_id', req.user.id)
      res.json(getFollowUpReminders(apps || []))
    } catch (err) { console.error('Follow-up error:', err); res.status(500).json({ error: 'Failed to get reminders' }) }
  })

  app.post('/api/followup/generate', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { contact, company, role, daysSinceApplied, status } = req.body
      if (!company || !role) return res.status(400).json({ error: 'company and role required' })
      res.json(await generateFollowUp({ contact, company, role, daysSinceApplied, status }))
    } catch (err) { console.error('Follow-up generate error:', err); res.status(500).json({ error: 'Failed to generate follow-up' }) }
  })

  app.post('/api/thankyou/generate', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { company, role, interviewerName, interviewHighlights, offer } = req.body
      if (!company || !role) return res.status(400).json({ error: 'company and role required' })
      res.json(await generateThankYou({ company, role, interviewerName, interviewHighlights, offer }))
    } catch (err) { console.error('Thank you note error:', err); res.status(500).json({ error: 'Failed to generate thank you note' }) }
  })

  app.post('/api/skills/trending', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { role, currentSkills } = req.body
      if (!role) return res.status(400).json({ error: 'role required' })
      res.json(await getSkillsTrending({ role, currentSkills }))
    } catch (err) { console.error('Skills trending error:', err); res.status(500).json({ error: 'Failed to get trending skills' }) }
  })

  app.get('/api/weekly/report', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', req.user.id).single()
      const { data: apps } = await supabase.from('applications').select('*').eq('user_id', req.user.id)
      const { data: scoreHistory } = await supabase.from('score_history').select('*').eq('user_id', req.user.id).order('recorded_at', { ascending: true })
      res.json(await generateWeeklyReport({ applications: apps || [], scoreHistory: scoreHistory || [], profile }))
    } catch (err) { console.error('Weekly report error:', err); res.status(500).json({ error: 'Failed to generate report' }) }
  })

  app.post('/api/outreach/templates', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { type, contact, company, role, context } = req.body
      if (!type || !company) return res.status(400).json({ error: 'type and company required' })
      res.json(await generateOutreachTemplates({ type, contact, company, role, context }))
    } catch (err) { console.error('Outreach templates error:', err); res.status(500).json({ error: 'Failed to generate templates' }) }
  })
}
