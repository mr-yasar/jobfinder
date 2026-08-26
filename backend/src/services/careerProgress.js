import { generateWithGroq, parseJsonResponse } from './groqFallback.js'

async function generateCareerProgress({ profile, scoreHistory, applications, skillGaps }) {
  const prompt = `Analyze this user's career progress and generate insights.

Profile: Target role: ${profile?.target_role}, Skills: ${(profile?.skills || []).join(', ')}
Score History: ${JSON.stringify(scoreHistory || [])}
Applications: ${JSON.stringify(applications || [])}
Skill Gaps: ${JSON.stringify(skillGaps || [])}

Return JSON: {
  overallProgress: 0-100,
  trend: "improving|stable|declining",
  milestones: [{ label, date, achieved }],
  weeklyComparison: { thisWeek: 0, lastWeek: 0, change: 0 },
  insights: ["..."],
  nextMilestones: ["..."],
  motivation: "personalized encouragement message"
}`

  const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
  const parsed = parseJsonResponse(result)
  if (parsed) return parsed
  return { overallProgress: 0, trend: 'stable', milestones: [], weeklyComparison: {}, insights: [], nextMilestones: [], motivation: '' }
}

export { generateCareerProgress }
