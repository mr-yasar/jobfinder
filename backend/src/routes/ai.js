import { calculateATSScore } from '../services/atsScore.js'
import { generateCoverLetter } from '../services/coverLetter.js'
import { generateInterviewQuestions, evaluateAnswer } from '../services/mockInterview.js'
import { cacheGet, cacheSet, TTL } from '../lib/cache.js'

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

function validateString(val, maxLen, required = true) {
  if (required && (!val || typeof val !== 'string')) return false
  if (val !== undefined && (typeof val !== 'string' || val.length > maxLen)) return false
  return true
}

function validateStringArray(arr, maxItems, maxItemLen, required = true) {
  if (required && !Array.isArray(arr)) return false
  if (arr !== undefined) {
    if (!Array.isArray(arr) || arr.length > maxItems) return false
    for (const item of arr) {
      if (typeof item !== 'string' || item.length > maxItemLen) return false
    }
  }
  return true
}

export default function aiRoutes(app, { supabase, rateLimit, requireAuth }) {
  app.post('/api/career-assistant', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { message } = req.body
      if (!validateString(message, 5000)) return res.status(400).json({ error: 'message required (max 5,000 characters)' })
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', req.user.id).single()
      const systemInstruction = `You are JobFit AI's career assistant. Help job seekers with resume review, interview prep, career advice, skill recommendations, and job search strategy. Be concise and actionable.

User profile context: Target role: ${profile?.target_role || 'not set'}, Skills: ${(profile?.skills || []).join(', ') || 'none listed'}, Experience: ${profile?.experience_level || 'not set'}, Location: ${profile?.location || 'not set'}`
      const { generateWithGroq } = await import('../services/groqFallback.js')
      let reply = await generateWithGroq(message, systemInstruction, { maxTokens: 1024 })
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
      if (!validateString(job_title, 200) || !validateString(company, 200)) {
        return res.status(400).json({ error: 'job_title and company required (max 200 characters)' })
      }
      if (!validateString(jd_text, 10000, false)) {
        return res.status(400).json({ error: 'jd_text too long (max 10,000 characters)' })
      }
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', req.user.id).single()
      res.json(await generateCoverLetter({ name: profile?.target_role || '', targetRole: profile?.target_role || '', skills: profile?.skills || [], experience: profile?.experience_level || '', location: profile?.location || '', education: profile?.education || '', jobTitle: job_title, company, jdText: jd_text || '' }))
    } catch (err) { console.error('Cover letter error:', err); res.status(500).json({ error: 'Failed to generate cover letter' }) }
  })

  app.post('/api/mock-interview/questions', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { role, skills, experience } = req.body
      if (!role && !skills) return res.status(400).json({ error: 'role or skills required' })
      if (!validateString(role, 200, false)) return res.status(400).json({ error: 'Invalid role' })
      if (!validateString(experience, 100, false)) return res.status(400).json({ error: 'Invalid experience' })
      if (!validateStringArray(skills, 30, 100, false)) return res.status(400).json({ error: 'Invalid skills array' })
      res.json({ questions: await generateInterviewQuestions({ role, skills, experience }) })
    } catch (err) { console.error('Mock interview error:', err); res.status(500).json({ error: 'Failed to generate questions' }) }
  })

  app.post('/api/mock-interview/evaluate', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { question, answer, role } = req.body
      if (!validateString(question, 1000) || !validateString(answer, 5000)) {
        return res.status(400).json({ error: 'question (max 1000) and answer (max 5000) required' })
      }
      if (!validateString(role, 200, false)) return res.status(400).json({ error: 'Invalid role' })
      res.json(await evaluateAnswer({ question, answer, role }))
    } catch (err) { console.error('Evaluate answer error:', err); res.status(500).json({ error: 'Failed to evaluate answer' }) }
  })

  app.post('/api/linkedin/score', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { headline, summary, experience, skills, education } = req.body
      if (!headline && !summary) return res.status(400).json({ error: 'headline or summary required' })
      if (!validateString(headline, 500, false) || !validateString(summary, 5000, false)) {
        return res.status(400).json({ error: 'Invalid headline or summary' })
      }
      if (!validateString(education, 5000, false)) return res.status(400).json({ error: 'Invalid education' })
      if (!validateStringArray(skills, 50, 100, false)) return res.status(400).json({ error: 'Invalid skills' })
      if (experience !== undefined) {
        if (typeof experience === 'string') {
          if (experience.length > 10000) return res.status(400).json({ error: 'Invalid experience' })
        } else if (Array.isArray(experience)) {
          if (!validateStringArray(experience, 20, 1000)) return res.status(400).json({ error: 'Invalid experience' })
        } else {
          return res.status(400).json({ error: 'Invalid experience' })
        }
      }

      const crypto = await import('crypto')
      const payloadString = JSON.stringify({ headline, summary, experience, skills, education })
      const payloadHash = crypto.createHash('md5').update(payloadString.trim().toLowerCase()).digest('hex')
      const cacheKey = `linkedin:${payloadHash}`
      
      const cached = cacheGet(cacheKey)
      if (cached) return res.json(cached)

      const result = await scoreLinkedIn({ headline, summary, experience, skills, education })
      cacheSet(cacheKey, result, TTL.AI_RESULT)
      res.json(result)
    } catch (err) { console.error('LinkedIn score error:', err); res.status(500).json({ error: 'Failed to score LinkedIn profile' }) }
  })

  app.post('/api/salary/benchmark', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { role, experience, location, skills } = req.body
      if (!validateString(role, 200)) return res.status(400).json({ error: 'role required (max 200)' })
      if (!validateString(experience, 100, false) || !validateString(location, 200, false)) {
        return res.status(400).json({ error: 'Invalid experience or location' })
      }
      if (!validateStringArray(skills, 30, 100, false)) return res.status(400).json({ error: 'Invalid skills' })
      res.json(await getSalaryBenchmark({ role, experience, location, skills }))
    } catch (err) { console.error('Salary benchmark error:', err); res.status(500).json({ error: 'Failed to get salary benchmark' }) }
  })

  app.post('/api/certifications/roadmap', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { role, skills, experience, goals } = req.body
      if (!role && !skills) return res.status(400).json({ error: 'role or skills required' })
      if (!validateString(role, 200, false) || !validateString(experience, 100, false) || !validateString(goals, 1000, false)) {
        return res.status(400).json({ error: 'Invalid inputs' })
      }
      if (!validateStringArray(skills, 30, 100, false)) return res.status(400).json({ error: 'Invalid skills' })
      res.json(await getCertificationRoadmap({ role, skills, experience, goals }))
    } catch (err) { console.error('Certification roadmap error:', err); res.status(500).json({ error: 'Failed to generate roadmap' }) }
  })

  app.post('/api/pitch/generate', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { name, role, skills, experience, achievements, targetCompany } = req.body
      if (!role && !skills) return res.status(400).json({ error: 'role or skills required' })
      if (!validateString(name, 100, false) || !validateString(role, 200, false) || !validateString(experience, 100, false) || !validateString(achievements, 5000, false) || !validateString(targetCompany, 200, false)) {
        return res.status(400).json({ error: 'Invalid inputs' })
      }
      if (!validateStringArray(skills, 30, 100, false)) return res.status(400).json({ error: 'Invalid skills' })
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
      if (contacts !== undefined) {
        if (!Array.isArray(contacts) || contacts.length > 50) return res.status(400).json({ error: 'Invalid contacts list' })
        for (const c of contacts) {
          if (c && typeof c === 'object') {
            if (c.name !== undefined && (typeof c.name !== 'string' || c.name.length > 200)) return res.status(400).json({ error: 'Invalid contact name' })
            if (c.role !== undefined && (typeof c.role !== 'string' || c.role.length > 200)) return res.status(400).json({ error: 'Invalid contact role' })
            if (c.company !== undefined && (typeof c.company !== 'string' || c.company.length > 200)) return res.status(400).json({ error: 'Invalid contact company' })
          }
        }
      }
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', req.user.id).single()
      res.json(await suggestNetworkingActions({ contacts: contacts || [], profile }))
    } catch (err) { console.error('Networking suggest error:', err); res.status(500).json({ error: 'Failed to generate suggestions' }) }
  })

  app.get('/api/company/search', rateLimit(60000, 30), requireAuth, async (req, res) => {
    try {
      const q = req.query.q || ''
      if (typeof q === 'string' && q.length > 100) return res.status(400).json({ error: 'Query string too long (max 100 characters)' })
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
    try {
      const { company, role } = req.body
      if (!validateString(company, 200) || !validateString(role, 200, false)) {
        return res.status(400).json({ error: 'Invalid company or role (max 200 characters)' })
      }
      res.json(await researchCompany({ company, role }))
    }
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
      if (!validateString(company, 200) || !validateString(role, 200)) {
        return res.status(400).json({ error: 'company and role required (max 200 characters)' })
      }
      if (!validateString(contact, 200, false) || !validateString(status, 50, false)) {
        return res.status(400).json({ error: 'Invalid contact or status' })
      }
      if (daysSinceApplied !== undefined) {
        const daysNum = Number(daysSinceApplied)
        if (isNaN(daysNum) || daysNum < 0 || daysNum > 3650) {
          return res.status(400).json({ error: 'Invalid daysSinceApplied' })
        }
      }
      res.json(await generateFollowUp({ contact, company, role, daysSinceApplied, status }))
    } catch (err) { console.error('Follow-up generate error:', err); res.status(500).json({ error: 'Failed to generate follow-up' }) }
  })

  app.post('/api/thankyou/generate', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { company, role, interviewerName, interviewHighlights, offer } = req.body
      if (!validateString(company, 200) || !validateString(role, 200)) {
        return res.status(400).json({ error: 'company and role required (max 200 characters)' })
      }
      if (!validateString(interviewerName, 200, false) || !validateString(interviewHighlights, 2000, false) || !validateString(offer, 1000, false)) {
        return res.status(400).json({ error: 'Invalid inputs' })
      }
      res.json(await generateThankYou({ company, role, interviewerName, interviewHighlights, offer }))
    } catch (err) { console.error('Thank you note error:', err); res.status(500).json({ error: 'Failed to generate thank you note' }) }
  })

  app.post('/api/skills/trending', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { role, currentSkills } = req.body
      if (!validateString(role, 200)) return res.status(400).json({ error: 'role required (max 200 characters)' })
      if (!validateStringArray(currentSkills, 50, 100, false)) {
        return res.status(400).json({ error: 'Invalid currentSkills' })
      }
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
      if (!validateString(type, 100) || !validateString(company, 200)) {
        return res.status(400).json({ error: 'type (max 100) and company (max 200) required' })
      }
      if (!validateString(contact, 200, false) || !validateString(role, 200, false) || !validateString(context, 2000, false)) {
        return res.status(400).json({ error: 'Invalid inputs' })
      }
      res.json(await generateOutreachTemplates({ type, contact, company, role, context }))
    } catch (err) { console.error('Outreach templates error:', err); res.status(500).json({ error: 'Failed to generate templates' }) }
  })
}
