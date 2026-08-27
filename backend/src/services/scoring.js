import { supabase } from '../lib/supabase.js'

// Career Readiness Score: 0-100%
// Factors: Technical Skills (0.35), Project Relevance (0.25), Experience Match (0.25), Education (0.15)
export async function calculateReadinessScore(userId) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (!profile) return null

  const factors = {}
  let totalScore = 0
  let confidence = 'High'
  const reasons = []

  // Technical Skills (0.35)
  const skillCount = (profile.skills || []).length
  if (skillCount >= 8) {
    factors.technical_skills = { score: 90, label: 'Strong skill set' }
  } else if (skillCount >= 5) {
    factors.technical_skills = { score: 70, label: 'Good foundation' }
  } else if (skillCount >= 3) {
    factors.technical_skills = { score: 50, label: 'Developing skills' }
    confidence = 'Medium'
  } else {
    factors.technical_skills = { score: 25, label: 'Limited skills listed' }
    confidence = 'Low'
    reasons.push('Add more technical skills to improve readiness')
  }
  totalScore += factors.technical_skills.score * 0.35

  // Project Relevance (0.25)
  const projectCount = (profile.projects || []).length
  if (projectCount >= 3) {
    factors.project_relevance = { score: 85, label: 'Strong project portfolio' }
  } else if (projectCount >= 1) {
    factors.project_relevance = { score: 60, label: 'Some project experience' }
  } else {
    factors.project_relevance = { score: 20, label: 'No projects listed' }
    confidence = confidence === 'High' ? 'Medium' : 'Low'
    reasons.push('Adding projects significantly improves your profile')
  }
  totalScore += factors.project_relevance.score * 0.25

  // Experience Match (0.25)
  const expMap = {
    'Entry Level (0-2 years)': { score: 50, label: 'Entry level' },
    'Mid Level (3-5 years)': { score: 70, label: 'Mid-level experience' },
    'Senior (6-10 years)': { score: 85, label: 'Senior experience' },
    'Lead/Principal (10+ years)': { score: 95, label: 'Leadership experience' },
  }
  const exp = expMap[profile.experience_level] || { score: 40, label: 'Experience not specified' }
  factors.experience_match = exp
  if (!profile.experience_level) {
    confidence = confidence === 'High' ? 'Medium' : 'Low'
    reasons.push('Specify your experience level for better matching')
  }
  totalScore += exp.score * 0.25

  // Education (0.15)
  if (profile.education) {
    factors.education = { score: 80, label: 'Education listed' }
  } else {
    factors.education = { score: 30, label: 'Education not specified' }
    reasons.push('Adding education details improves readiness score')
  }
  totalScore += factors.education.score * 0.15

  const finalScore = Math.round(totalScore)

  return {
    score: finalScore,
    confidence,
    factors,
    reasons: reasons.length > 0 ? reasons : ['Profile is well-structured for job matching'],
    disclaimer: 'Estimate only — based on available profile data, not a guarantee.',
  }
}

// Career Opportunity Score: layers in market signals
export async function calculateOpportunityScore(userId) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (!profile) return null

  // Get relevant jobs (capped at 500 recent jobs for performance)
  const { data: jobs } = await supabase
    .from('jobs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(500)

  if (!jobs || jobs.length === 0) {
    return {
      score: 30,
      confidence: 'Low',
      factors: {
        job_count: { score: 0, label: 'No jobs available yet' },
        skill_frequency: { score: 0, label: 'N/A' },
        location_fit: { score: 50, label: 'Cannot assess' },
        remote_availability: { score: 50, label: 'Cannot assess' },
      },
      reasons: ['Sync more jobs to get accurate opportunity data'],
    }
  }

  const userSkills = (profile.skills || []).map(s => s.toLowerCase())
  const factors = {}
  let totalScore = 0

  // Relevant job count (0.30)
  const relevantJobs = jobs.filter(job => {
    const jobSkills = (job.required_skills || []).map(s => s.toLowerCase())
    return jobSkills.some(s => userSkills.some(us => us.includes(s) || s.includes(us)))
  })
  const jobCountScore = Math.min(100, Math.round((relevantJobs.length / Math.max(jobs.length, 1)) * 200))
  factors.job_count = {
    score: jobCountScore,
    label: `${relevantJobs.length} of ${jobs.length} jobs match your skills`,
  }
  totalScore += jobCountScore * 0.30

  // Skill frequency (0.25)
  const skillFreq = {}
  jobs.forEach(job => {
    (job.required_skills || []).forEach(skill => {
      const s = skill.toLowerCase()
      skillFreq[s] = (skillFreq[s] || 0) + 1
    })
  })
  const userSkillsInDemand = userSkills.filter(s => (skillFreq[s] || 0) >= 3)
  const skillFreqScore = Math.min(100, Math.round((userSkillsInDemand.length / Math.max(userSkills.length, 1)) * 100))
  factors.skill_frequency = {
    score: skillFreqScore,
    label: `${userSkillsInDemand.length} of your skills are in high demand`,
  }
  totalScore += skillFreqScore * 0.25

  // Location fit (0.25)
  if (profile.location) {
    const locationJobs = jobs.filter(job =>
      job.location?.toLowerCase().includes(profile.location.toLowerCase()) ||
      job.work_mode === 'Remote'
    )
    const locationScore = Math.min(100, Math.round((locationJobs.length / Math.max(jobs.length, 1)) * 200))
    factors.location_fit = { score: locationScore, label: `${locationJobs.length} jobs in your area` }
  } else {
    factors.location_fit = { score: 70, label: 'No location preference set' }
  }
  totalScore += factors.location_fit.score * 0.25

  // Remote availability (0.20)
  const remoteJobs = jobs.filter(j => j.work_mode === 'Remote')
  const remoteScore = Math.min(100, Math.round((remoteJobs.length / Math.max(jobs.length, 1)) * 150))
  factors.remote_availability = {
    score: remoteScore,
    label: profile.work_mode === 'Remote' ? `${remoteJobs.length} remote jobs available` : 'Remote not required',
  }
  totalScore += remoteScore * 0.20

  const finalScore = Math.round(totalScore)
  const confidence = finalScore >= 60 ? 'High' : finalScore >= 35 ? 'Medium' : 'Low'

  return {
    score: finalScore,
    confidence,
    factors,
    reasons: [
      `${relevantJobs.length} jobs match at least one of your skills`,
      `${userSkillsInDemand.length} of your skills appear in 3+ job listings`,
      profile.location ? `Showing jobs in ${profile.location}` : 'No location filter applied',
    ],
    disclaimer: 'Estimate only — based on available profile data, not a guarantee.',
  }
}
