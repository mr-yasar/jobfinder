import { generateWithGroq, parseJsonResponse } from './groqFallback.js'

async function getCopilotSuggestions({ profile, recentActivity, jobs, applications }) {
  const prompt = `You are an AI career copilot. Analyze the user's job search and give proactive suggestions.

Profile: Target role: ${profile?.target_role}, Skills: ${(profile?.skills || []).join(', ')}, Experience: ${profile?.experience_level}
Recent Activity: ${JSON.stringify(recentActivity || {})}
Applications: ${(applications || []).length} total
Jobs Available: ${(jobs || []).length} jobs

Return JSON: {
  dailyFocus: "what to focus on today",
  topActions: [{ action: "specific task", priority: "high/medium/low", reason: "why" }],
  marketInsight: "what's happening in the job market for their role",
  skillAlert: "any trending skills they should learn",
  motivationalTip: "personalized encouragement",
  scoreTrend: "improving/stable/needs work"
}`
  const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
  const parsed = parseJsonResponse(result)
  if (parsed) return parsed
  return {}
}

export { getCopilotSuggestions }
