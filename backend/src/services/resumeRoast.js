import { generateWithGroq, parseJsonResponse } from './groqFallback.js'

async function roastResume({ resumeText, role }) {
  const prompt = `You are a brutally honest resume reviewer. No sugarcoating. Tear this resume apart with constructive criticism.

Resume:
${resumeText || 'No resume provided'}

Target Role: ${role || 'Software Engineer'}

Be direct, harsh but helpful. Use humor where appropriate.

Return JSON: {
  "roastScore": 0-100,
  "brutalTruth": "the honest truth about this resume in 2-3 sentences",
  "roast": [
    { "section": "...", "rating": "1-5 stars", "comment": "brutally honest feedback" }
  ],
  "whatWorks": ["..."],
  "whatDoesnt": ["..."],
  "before": "worst part of the resume",
  "after": "how it should look",
  "finalVerdict": "overall roast in one sentence"
}`

  const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
  const parsed = parseJsonResponse(result)
  if (parsed) return parsed
  return { roastScore: 0, brutalTruth: '', roast: [], whatWorks: [], whatDoesnt: [], before: '', after: '', finalVerdict: '' }
}

export { roastResume }
