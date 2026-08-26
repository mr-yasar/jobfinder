import { generateWithGroq, parseJsonResponse } from './groqFallback.js'

async function scoreLinkedIn({ headline, summary, experience, skills, education }) {
  const skillsArr = Array.isArray(skills) ? skills : typeof skills === 'string' ? skills.split(',').map(s => s.trim()).filter(Boolean) : []
  const prompt = `Score this LinkedIn profile out of 100. Be specific and actionable.

Headline: ${headline || 'Not provided'}
Summary: ${summary || 'Not provided'}
Experience: ${experience || 'Not provided'}
Skills: ${skillsArr.join(', ')}
Education: ${education || 'Not provided'}

Return JSON: { 
  overallScore: 0-100, 
  sections: { headline: 0-100, summary: 0-100, experience: 0-100, skills: 0-100, education: 0-100 },
  strengths: ["..."],
  improvements: ["..."],
  optimizedHeadline: "better headline",
  optimizedSummary: "better summary",
  topKeywords: ["..."]
}`

  const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
  const parsed = parseJsonResponse(result)
  if (parsed) return parsed
  return { overallScore: 0, sections: {}, strengths: [], improvements: [], optimizedHeadline: '', optimizedSummary: '', topKeywords: [] }
}

export { scoreLinkedIn }
