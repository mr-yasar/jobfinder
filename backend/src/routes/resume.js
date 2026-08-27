import multer from 'multer'
import { extractTextFromBuffer, validateFileSize, validateFileType } from '../services/resumeParser.js'
import { extractProfileWithAI, extractWithKeywords } from '../services/aiExtractor.js'
import { scoreResumeQuality } from '../services/resumeQuality.js'
import { roastResume } from '../services/resumeRoast.js'
import { cacheGet, cacheSet, TTL } from '../lib/cache.js'

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } })

export default function resumeRoutes(app, { supabase, rateLimit, requireAuth }) {
  app.post('/api/resume/parse', rateLimit(60000, 10), requireAuth, upload.single('resume'), async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: 'No file uploaded. Please select a PDF or DOCX file.' })
      validateFileType(req.file.mimetype)
      validateFileSize(req.file.buffer)
      const text = await extractTextFromBuffer(req.file.buffer, req.file.mimetype)
      if (!text || text.trim().length < 50) return res.status(400).json({ error: 'Could not extract readable text from this file.', fallback: true })

      const crypto = await import('crypto')
      const textHash = crypto.createHash('md5').update(text.substring(0, 2000)).digest('hex')
      const cached = cacheGet(`resume:${textHash}`)
      if (cached) return res.json({ profile: cached, raw_text: text.substring(0, 2000) })

      let profile
      try {
        profile = await extractProfileWithAI(text)
      } catch (aiErr) {
        profile = extractWithKeywords(text)
        if (!profile.skills || profile.skills.length === 0) return res.status(500).json({ error: 'AI extraction unavailable and no skills found.', fallback: true, raw_text: text.substring(0, 2000) })
        cacheSet(`resume:${textHash}`, profile, TTL.AI_RESULT)
        return res.json({ profile, raw_text: text.substring(0, 2000), extracted_by: 'keyword' })
      }
      cacheSet(`resume:${textHash}`, profile, TTL.AI_RESULT)
      res.json({ profile, raw_text: text.substring(0, 2000) })
    } catch (err) { console.error('Resume parse error:', err); res.status(400).json({ error: err.message, fallback: true }) }
  })

  app.post('/api/resume/roast', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { resumeText, role } = req.body
      if (!resumeText) return res.status(400).json({ error: 'resumeText required' })
      if (typeof resumeText !== 'string') return res.status(400).json({ error: 'resumeText must be a string' })
      if (resumeText.length > 15000) return res.status(400).json({ error: 'Resume text too long (max 15,000 characters)' })
      
      const crypto = await import('crypto')
      const normalizedRole = (role || '').trim().toLowerCase()
      const textHash = crypto.createHash('md5').update(`${resumeText.substring(0, 5000)}:${normalizedRole}`).digest('hex')
      const cacheKey = `roast:${textHash}`
      
      const cached = cacheGet(cacheKey)
      if (cached) return res.json(cached)

      const result = await roastResume({ resumeText, role })
      cacheSet(cacheKey, result, TTL.AI_RESULT)
      res.json(result)
    } catch (err) { console.error('Resume roast error:', err); res.status(500).json({ error: 'Failed to roast resume' }) }
  })

  app.post('/api/resume/quality', rateLimit(60000, 10), requireAuth, async (req, res) => {
    try {
      const { resumeText, role, targetRole } = req.body
      if (!resumeText) return res.status(400).json({ error: 'resumeText required' })
      const result = await scoreResumeQuality({ resumeText, targetRole: targetRole || role })
      res.json(result)
    } catch (err) { console.error('Resume quality error:', err); res.status(500).json({ error: 'Failed to score resume quality' }) }
  })

  app.post('/api/resume/tailor', rateLimit(60000, 5), requireAuth, async (req, res) => {
    try {
      const { jd_text, resume_data } = req.body
      if (!jd_text || typeof jd_text !== 'string') return res.status(400).json({ error: 'jd_text required' })
      if (!resume_data) return res.status(400).json({ error: 'resume_data required' })
      const prompt = `You are an expert resume writer. Tailor this resume to match the job description. Keep all factual information, rewrite bullet points to use JD keywords, reorder skills to prioritize JD mentions. Return ONLY valid JSON with the same structure.\n\nResume: ${JSON.stringify(resume_data, null, 2)}\n\nJD: ${jd_text.substring(0, 2000)}`
      const { generateWithGroq, parseJsonResponse } = await import('../services/groqFallback.js')
      const raw = await generateWithGroq(prompt, null, { maxTokens: 4000, temperature: 0.5 })
      const tailored = parseJsonResponse(raw)
      res.json({ resume: tailored || resume_data, tailored: !!tailored })
    } catch (err) { console.error('Resume tailor error:', err); res.status(500).json({ error: 'Failed to tailor resume' }) }
  })

  app.post('/api/resume/generate', rateLimit(60000, 5), requireAuth, async (req, res) => {
    try {
      const { name, summary, experience, skills, education, projects } = req.body
      const { generateWithGroq, parseJsonResponse } = await import('../services/groqFallback.js')
      const prompt = `Enhance this resume content to be more professional and ATS-friendly. Return JSON with the same structure.\n\nName: ${name}\nSummary: ${summary}\nExperience: ${JSON.stringify(experience)}\nSkills: ${JSON.stringify(skills)}\nEducation: ${JSON.stringify(education)}\nProjects: ${JSON.stringify(projects)}`
      const raw = await generateWithGroq(prompt, null, { maxTokens: 4000, temperature: 0.5 })
      const enhanced = parseJsonResponse(raw)
      res.json({ resume: enhanced || { name, summary, experience, skills, education, projects } })
    } catch (err) { res.status(500).json({ error: 'Failed to generate resume' }) }
  })
}
