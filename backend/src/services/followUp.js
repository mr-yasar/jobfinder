import { generateWithGroq, parseJsonResponse } from './groqFallback.js'

async function generateFollowUp({ contact, company, role, daysSinceApplied, status }) {
  const prompt = `Write a professional follow-up email for a job application.

Contact: ${contact || 'Hiring Manager'}
Company: ${company}
Role: ${role}
Days Since Applied: ${daysSinceApplied}
Status: ${status}

Return JSON: {
  subject: "email subject",
  body: "professional follow-up email body",
  tone: "polite/professional/warm",
  bestTime: "best time to send",
  tips: ["..."]
}`
  const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
  const parsed = parseJsonResponse(result)
  if (parsed) return parsed
  return {}
}

async function getFollowUpReminders(applications) {
  const now = new Date()
  return (applications || []).map(app => {
    const applied = new Date(app.applied_at || app.created_at)
    const days = Math.floor((now - applied) / (1000 * 60 * 60 * 24))
    let urgency = 'none'
    if (days >= 14 && !['offer', 'rejected', 'withdrawn'].includes(app.status)) urgency = 'overdue'
    else if (days >= 7 && !['offer', 'rejected', 'withdrawn'].includes(app.status)) urgency = 'due'
    else if (days >= 3 && app.status === 'saved') urgency = 'apply'
    const followupDate = new Date(applied.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString()
    return { ...app, daysSince: days, urgency, followup_date: followupDate, last_contact: app.applied_at || app.created_at }
  }).filter(a => a.urgency !== 'none')
}

export { generateFollowUp, getFollowUpReminders }
