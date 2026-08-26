import { generateWithGroq, parseJsonResponse } from './groqFallback.js'

async function suggestNetworkingActions({ contacts, profile }) {
  const prompt = `Based on this networking data, suggest actions.

Contacts: ${JSON.stringify(contacts || [])}
User Profile: Target: ${profile?.target_role}, Skills: ${(profile?.skills || []).join(', ')}

Return JSON: {
  followUps: [{ contact, reason, suggestedMessage, priority }],
  newConnections: ["who to connect with and why"],
  contentIdeas: ["LinkedIn post ideas to attract recruiters"],
  weeklyGoal: "specific networking goal for this week"
}`

  const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
  const parsed = parseJsonResponse(result)
  if (parsed) return parsed
  return { followUps: [], newConnections: [], contentIdeas: [], weeklyGoal: '' }
}

export { suggestNetworkingActions }
