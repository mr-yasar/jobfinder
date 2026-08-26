import { generateWithGroq } from './groqFallback.js'

async function getDailySuggestions({ profile, jobs, applications, scoreHistory }) {
  const prompt = `You are a career copilot. Give 5 specific, actionable suggestions for today.

User: ${profile?.target_role || 'Job seeker'}, Skills: ${(profile?.skills || []).join(', ')}
Available Jobs: ${(jobs || []).length}
Applications Sent: ${(applications || []).length}
Readiness Score: ${scoreHistory?.[scoreHistory.length - 1]?.score || 'unknown'}

Return JSON: {
  suggestions: [{ title: "short title", description: "what to do and why", priority: 1-5, category: "apply/learn/network/optimize", estimatedTime: "X min" }],
  dailyGoal: "one main goal for today",
  quickWin: "something easy to accomplish right now"
}`
  const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
  try { return JSON.parse(result) } catch { return {} }
}

export { getDailySuggestions }
