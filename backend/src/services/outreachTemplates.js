import { generateWithGroq, parseJsonResponse } from './groqFallback.js'

async function generateOutreachTemplates({ type, contact, company, role, context }) {
  const prompt = `Generate LinkedIn outreach templates for job seekers.

Type: ${type} (connection request/follow-up/cold message/referral request)
Contact: ${contact || 'Recruiter'}
Company: ${company}
Role: ${role}
Context: ${context || 'None'}

Return JSON: {
  templates: [
    { version: "formal", body: "...", characterCount: 0 },
    { version: "casual", body: "...", characterCount: 0 },
    { version: "referral", body: "...", characterCount: 0 }
  ],
  tips: ["..."],
  dosAndDonts: { dos: ["..."], donts: ["..."] }
}`
  const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
  const parsed = parseJsonResponse(result)
  if (parsed) return parsed
  return {}
}

export { generateOutreachTemplates }
