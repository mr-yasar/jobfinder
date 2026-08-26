import { generateWithGroq, parseJsonResponse } from './groqFallback.js'

const SALARY_DATA = {
  'software engineer': { fresher: [3, 8], junior: [6, 15], mid: [12, 30], senior: [25, 60] },
  'frontend developer': { fresher: [3, 7], junior: [5, 12], mid: [10, 25], senior: [20, 50] },
  'backend developer': { fresher: [3, 8], junior: [6, 15], mid: [12, 30], senior: [25, 55] },
  'full stack developer': { fresher: [3, 9], junior: [7, 18], mid: [15, 35], senior: [30, 65] },
  'data scientist': { fresher: [4, 10], junior: [8, 20], mid: [15, 40], senior: [30, 70] },
  'devops engineer': { fresher: [4, 9], junior: [7, 18], mid: [14, 35], senior: [28, 60] },
  'mobile developer': { fresher: [3, 8], junior: [6, 15], mid: [12, 28], senior: [22, 50] },
  'ui/ux designer': { fresher: [3, 7], junior: [5, 12], mid: [10, 22], senior: [18, 40] },
  'product manager': { fresher: [5, 10], junior: [8, 18], mid: [15, 35], senior: [30, 60] },
  'qa engineer': { fresher: [3, 6], junior: [5, 12], mid: [10, 22], senior: [18, 40] },
}

function getLevel(experience) {
  if (!experience || experience <= 1) return 'fresher'
  if (experience <= 3) return 'junior'
  if (experience <= 7) return 'mid'
  return 'senior'
}

async function getSalaryBenchmark({ role, experience, location, skills }) {
  const normalizedRole = (role || '').toLowerCase().trim()
  const level = getLevel(experience)
  
  let matchKey = Object.keys(SALARY_DATA).find(k => normalizedRole.includes(k))
  let baseData = matchKey ? SALARY_DATA[matchKey] : { fresher: [3, 7], junior: [6, 15], mid: [12, 28], senior: [22, 50] }
  
  const baseRange = baseData[level] || baseData.fresher
  
  const locMult = { bangalore: 1.2, bengaluru: 1.2, hyderabad: 1.1, pune: 1.1, mumbai: 1.15, delhi: 1.1, noida: 1.05, chennai: 1.0, remote: 1.05 }
  const mult = locMult[(location || '').toLowerCase()] || 1.0
  
  const adjustedMin = Math.round(baseRange[0] * mult)
  const adjustedMax = Math.round(baseRange[1] * mult)
  
  let aiInsights = []
  try {
    const skillsArr = Array.isArray(skills) ? skills : typeof skills === 'string' ? skills.split(',').map(s => s.trim()).filter(Boolean) : []
    const prompt = `As a career expert for the Indian job market, give 3-5 salary negotiation tips for a ${role || 'software engineer'} with ${experience || 0} years experience in ${location || 'India'}. Skills: ${skillsArr.join(', ')}. Be specific and actionable. Return JSON: { tips: ["..."], topCompanies: ["..."], growthPotential: "..." }`
    const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
    const parsed = parseJsonResponse(result)
    if (parsed) aiInsights = parsed.tips || []
  } catch {}
  
  return {
    role: role || 'Software Engineer',
    level,
    experience: experience || 0,
    location: location || 'India',
    salaryRange: { min: adjustedMin, max: adjustedMax, currency: 'LPA' },
    breakdown: {
      fresher: baseData.fresher,
      junior: baseData.junior,
      mid: baseData.mid,
      senior: baseData.senior,
    },
    tips: aiInsights,
    topCompanies: ['Google', 'Microsoft', 'Amazon', 'Flipkart', 'Razorpay', 'Freshworks'],
    dataNote: 'Estimates based on Indian tech market data. Actual salaries vary by company, skills, and negotiation.',
  }
}

export { getSalaryBenchmark, SALARY_DATA }
