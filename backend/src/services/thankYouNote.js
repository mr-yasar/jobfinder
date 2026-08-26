import { generateWithGroq, parseJsonResponse } from './groqFallback.js'

async function generateThankYou({ company, role, interviewerName, interviewHighlights, offer }) {
  const prompt = `Write a post-interview thank you note.

Company: ${company}
Role: ${role}
Interviewer: ${interviewerName || 'Hiring Manager'}
Highlights: ${interviewHighlights || 'General positive interview'}
${offer ? `Offer received: ${offer}` : ''}

Return JSON: {
  subject: "thank you email subject",
  body: "professional thank you email",
  followUpItems: ["points to mention"],
  sendWithin: "24 hours"
}`
  const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
  const parsed = parseJsonResponse(result)
  if (parsed) return parsed
  return {}
}

export { generateThankYou }
