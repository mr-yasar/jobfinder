import { generateWithGroq, parseJsonResponse } from './groqFallback.js'

async function generateWeeklyReport({ applications, scoreHistory, profile }) {
  const prompt = `Generate a weekly job search progress report.

Applications this week: ${(applications || []).length}
Total applications: ${applications?.length || 0}
Score history: ${JSON.stringify(scoreHistory || [])}
Profile: Target: ${profile?.target_role}, Skills: ${(profile?.skills || []).join(', ')}

Return JSON: {
  summary: "one paragraph weekly summary",
  stats: { applied: 0, interviews: 0, responses: 0, pending: 0 },
  highlights: ["good things that happened"],
  concerns: ["things to worry about"],
  nextWeekPlan: ["specific actions for next week"],
  motivationScore: 0-100,
  message: "personalized motivational message"
}`
  const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
  const parsed = parseJsonResponse(result)
  if (parsed) return parsed
  return {}
}

export { generateWeeklyReport }
