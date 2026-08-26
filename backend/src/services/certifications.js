import { generateWithGroq, parseJsonResponse } from './groqFallback.js'

async function getCertificationRoadmap({ role, skills, experience, goals }) {
  const skillsArr = Array.isArray(skills) ? skills : typeof skills === 'string' ? skills.split(',').map(s => s.trim()).filter(Boolean) : []
  const prompt = `You are a career advisor. Recommend certifications for career growth.

Current Role: ${role || 'Software Engineer'}
Current Skills: ${skillsArr.join(', ')}
Experience: ${experience || 'fresher'} years
Career Goals: ${goals || 'Get a better job'}

Return JSON: {
  certifications: [
    { name, provider, cost, duration, difficulty, relevance, url, why, order }
  ],
  learningPath: ["step 1", "step 2", ...],
  estimatedTimeline: "X months",
  totalInvestment: "₹X or Free"
}

Prioritize free/affordable certifications. Include Google, Microsoft, AWS, freeCodeCamp, Coursera (audit), etc.`

  const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
  const parsed = parseJsonResponse(result)
  if (parsed) return parsed
  return { certifications: [], learningPath: [], estimatedTimeline: '', totalInvestment: '' }
}

export { getCertificationRoadmap }
