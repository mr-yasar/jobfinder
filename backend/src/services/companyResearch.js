import { generateWithGroq, parseJsonResponse } from './groqFallback.js'

async function researchCompany({ company, role }) {
  const prompt = `Provide comprehensive research on this company for a job seeker.

Company: ${company}
Target Role: ${role || 'Software Engineer'}

Return JSON: {
  overview: "company description in 2-3 sentences",
  culture: { pros: ["..."], cons: ["..."], workLifeBalance: "rating 1-5" },
  salary: { range: "₹X-Y LPA", source: "estimated" },
  techStack: ["..."],
  growthOpportunities: ["..."],
  interviewProcess: { steps: ["..."], difficulty: "Easy/Medium/Hard", tips: ["..."] },
  redFlags: ["..."],
  bestFor: "who thrives here",
  applyTips: ["..."]
}`
  const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
  const parsed = parseJsonResponse(result)
  if (parsed) return parsed
  return {}
}

export { researchCompany }
