import { generateWithGroq, parseJsonResponse } from './groqFallback.js'

const TRENDING_DATA = {
  '2026': {
    hot: ['AI/ML', 'React', 'TypeScript', 'Python', 'AWS', 'Docker', 'Kubernetes', 'Go', 'Rust', 'LLM/AI Integration'],
    rising: ['RAG Systems', 'Vector Databases', 'AI Agents', 'Edge Computing', 'WebAssembly'],
    declining: ['jQuery', 'PHP', 'WordPress', 'Angular.js', 'Flash'],
  }
}

async function getSkillsTrending({ role, currentSkills }) {
  const trending = TRENDING_DATA['2026']
  const current = (currentSkills || []).map(s => s.toLowerCase())

  let aiInsights = []
  try {
    const prompt = `As a tech career expert in 2026, analyze skills trends for a ${role || 'software engineer'}.
Current skills: ${(currentSkills || []).join(', ')}
Return JSON: { marketDemand: "analysis", topHiringSkills: ["..."], skillsToLearn: [{ skill, demand, timeToLearn, resources }], salaryImpact: "how skills affect salary" }`
    const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
    const parsed = parseJsonResponse(result)
    if (parsed) aiInsights = parsed
  } catch {}

  return {
    hot_skills: trending.hot,
    rising_skills: trending.rising,
    declining_skills: trending.declining,
    matched_skills: current.filter(s => trending.hot.some(h => h.toLowerCase().includes(s) || s.includes(h.toLowerCase()))),
    skill_gaps: trending.hot.filter(h => !current.some(c => c.toLowerCase().includes(h.toLowerCase()) || h.toLowerCase().includes(c.toLowerCase()))),
    insights: aiInsights.marketDemand || 'AI-powered market analysis for your skills.',
  }
}

export { getSkillsTrending, TRENDING_DATA }
