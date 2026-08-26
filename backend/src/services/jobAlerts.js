import { generateWithGroq, parseJsonResponse } from './groqFallback.js'

async function generateAlertDigest({ profile, recentJobs, lastVisit }) {
  const prompt = `Generate a personalized job alert digest for this user.

User Profile:
- Target Role: ${profile?.target_role || 'Software Engineer'}
- Skills: ${(profile?.skills || []).join(', ')}
- Location: ${profile?.location || 'India'}

Recent Jobs Since Last Visit (${lastVisit || 'never'}):
${(recentJobs || []).slice(0, 20).map(j => `- ${j.title} at ${j.company} (${j.location}) [Score: ${j.fit?.score || 'N/A'}%]`).join('\n')}

Return JSON: {
  summary: "one paragraph overview",
  topPicks: [{ title, company, score, reason }],
  quickApply: [{ title, company, score }],
  skillAlerts: ["skill gap that appeared in multiple jobs"],
  weeklyTip: "one actionable tip for this week"
}`

  const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
  const parsed = parseJsonResponse(result)
  if (parsed) return parsed
  return { summary: '', topPicks: [], quickApply: [], skillAlerts: [], weeklyTip: '' }
}

export { generateAlertDigest }
