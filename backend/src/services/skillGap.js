import { supabase } from '../lib/supabase.js'

function skillsMatch(userSkill, jobSkill) {
  if (userSkill === jobSkill) return true
  if (userSkill.includes(jobSkill) || jobSkill.includes(userSkill)) return true
  const aliases = { js: 'javascript', ts: 'typescript', py: 'python', rb: 'ruby', k8s: 'kubernetes', reactjs: 'react', vuejs: 'vue', angularjs: 'angular', nodejs: 'node', postgresql: 'postgres', mongo: 'mongodb', ml: 'machine learning', ai: 'artificial intelligence', dl: 'deep learning', ds: 'data science', devops: 'development operations' }
  const expanded = aliases[userSkill] || aliases[jobSkill]
  if (expanded && (userSkill.includes(expanded) || jobSkill.includes(expanded) || expanded.includes(userSkill) || expanded.includes(jobSkill))) return true
  return false
}

// Analyze skill gaps across all jobs
export async function analyzeSkillGaps(userId) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (!profile) return null

  const { data: jobs } = await supabase
    .from('jobs')
    .select('required_skills, preferred_skills')

  if (!jobs || jobs.length === 0) return { gaps: [], totalJobs: 0 }

  const userSkills = (profile.skills || []).map(s => s.toLowerCase())
  
  // Count how many jobs require each skill
  const requiredSkillCount = {}
  const preferredSkillCount = {}

  for (const job of jobs) {
    for (const skill of (job.required_skills || [])) {
      const s = skill.toLowerCase()
      requiredSkillCount[s] = (requiredSkillCount[s] || 0) + 1
    }
    for (const skill of (job.preferred_skills || [])) {
      const s = skill.toLowerCase()
      preferredSkillCount[s] = (preferredSkillCount[s] || 0) + 1
    }
  }

  // Find skills user is missing that are in demand
  const gaps = []

  for (const [skill, count] of Object.entries(requiredSkillCount)) {
    const hasSkill = userSkills.some(us => skillsMatch(us, skill))
    
    if (!hasSkill && count >= 2) {
      gaps.push({
        skill,
        opportunityCount: count,
        type: 'required',
        priority: count * 2, // Required skills have 2x priority
      })
    }
  }

  for (const [skill, count] of Object.entries(preferredSkillCount)) {
    const hasSkill = userSkills.some(us => skillsMatch(us, skill))
    
    if (!hasSkill && count >= 3) {
      const existing = gaps.find(g => g.skill === skill)
      if (!existing) {
        gaps.push({
          skill,
          opportunityCount: count,
          type: 'preferred',
          priority: count,
        })
      }
    }
  }

  // Sort by priority (most impactful first)
  gaps.sort((a, b) => b.priority - a.priority)

  return {
    gaps: gaps.slice(0, 10),
    totalJobs: jobs.length,
    userSkillsCount: userSkills.length,
  }
}

// Generate next best actions
export async function generateNextActions(userId) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (!profile) return []

  const actions = []
  const userSkills = (profile.skills || [])
  const projects = profile.projects || []

  // Fetch readiness score inline for prioritization
  let readinessScore = 50
  try {
    const { data: readinessResult } = await supabase.rpc('calculate_readiness_score', { p_user_id: userId }).maybeSingle?.() || { data: null }
    if (readinessResult && typeof readinessResult === 'object') readinessScore = readinessResult.score || 50
  } catch {
    // Fallback: compute a rough readiness estimate
    const skillCount = userSkills.length
    const projectCount = projects.length
    readinessScore = Math.min(100, skillCount * 8 + projectCount * 15 + (profile.education ? 10 : 0) + (profile.target_role ? 10 : 0))
  }

  const targetRole = (profile.target_role || '').toLowerCase()
  const experienceLevel = (profile.experience_level || '').toLowerCase()

  // 1) Profile completeness gaps — highest priority
  let profilePriority = 1
  if (!profile.target_role) {
    actions.push({
      priority: profilePriority++,
      action: 'Set your target role',
      reason: 'Job matching requires a target role to filter relevant positions',
      category: 'profile',
      timeEstimate: '2 min',
    })
  }

  if (userSkills.length < 5) {
    actions.push({
      priority: profilePriority++,
      action: 'Add more skills to your profile',
      reason: `You have ${userSkills.length} skills. Adding 3-5 more specific skills improves match accuracy`,
      category: 'profile',
      timeEstimate: '5 min',
    })
  }

  if (projects.length === 0) {
    actions.push({
      priority: profilePriority++,
      action: 'Add at least one project',
      reason: 'Projects demonstrate practical experience and improve your readiness score',
      category: 'profile',
      timeEstimate: '10 min',
    })
  }

  if (!profile.education) {
    actions.push({
      priority: profilePriority++,
      action: 'Add your education details',
      reason: 'Education context helps improve match accuracy and readiness score',
      category: 'profile',
      timeEstimate: '3 min',
    })
  }

  // 2) Highest-impact skill gaps — use readiness to determine urgency
  const skillGaps = await analyzeSkillGaps(userId)
  const skillPriorityBase = profilePriority++

  if (skillGaps && skillGaps.gaps.length > 0) {
    const gapsToShow = readinessScore < 50 ? 3 : readinessScore < 75 ? 2 : 1
    for (let i = 0; i < Math.min(gapsToShow, skillGaps.gaps.length); i++) {
      const gap = skillGaps.gaps[i]
      actions.push({
        priority: skillPriorityBase + i,
        action: i === 0 ? `Learn ${gap.skill}` : `Consider learning ${gap.skill}`,
        reason: `Required by ${gap.opportunityCount} jobs you could apply to`,
        category: 'skill',
        timeEstimate: '1-2 weeks',
      })
    }
  }

  // 3) Application activity level
  const { data: applications } = await supabase
    .from('applications')
    .select('*')
    .eq('user_id', userId)

  const appCount = (applications || []).length
  const appliedCount = (applications || []).filter(a => a.status === 'applied' || a.status === 'interview' || a.status === 'offer').length

  if (appCount === 0) {
    const { data: jobs } = await supabase
      .from('jobs')
      .select('*')
      .limit(1)

    if (jobs && jobs.length > 0) {
      actions.push({
        priority: skillPriorityBase + (skillGaps?.gaps?.length || 0),
        action: 'Start applying to jobs',
        reason: 'You have a complete profile but no applications yet',
        category: 'action',
        timeEstimate: '15 min',
      })
    }
  } else if (appliedCount < 5) {
    actions.push({
      priority: skillPriorityBase + (skillGaps?.gaps?.length || 0),
      action: 'Apply to more jobs',
      reason: `You have ${appCount} tracked applications but only ${appliedCount} applied. Apply to matched jobs to increase your chances.`,
      category: 'action',
      timeEstimate: '15 min',
    })
  }

  // Sort by priority and return top 5
  actions.sort((a, b) => a.priority - b.priority)
  return actions.slice(0, 5)
}

// What-if skill learning simulator
export async function simulateSkillLearning(userId, newSkills) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (!profile) return null

  const { data: jobs } = await supabase
    .from('jobs')
    .select('*')

  if (!jobs) return null

  // Accept comma-separated string or array
  const skillList = Array.isArray(newSkills)
    ? newSkills
    : String(newSkills).split(',').map(s => s.trim()).filter(Boolean)

  const currentSkills = (profile.skills || []).map(s => s.toLowerCase())
  const newSkillLower = skillList.map(s => s.toLowerCase())
  const potentialSkills = [...currentSkills, ...newSkillLower]

  // Calculate current matches
  const currentMatches = jobs.filter(job => {
    const jobSkills = (job.required_skills || []).map(s => s.toLowerCase())
    return jobSkills.some(js => currentSkills.some(us => skillsMatch(us, js)))
  }).length

  // Calculate potential matches
  const potentialMatches = jobs.filter(job => {
    const jobSkills = (job.required_skills || []).map(s => s.toLowerCase())
    return jobSkills.some(js => potentialSkills.some(us => skillsMatch(us, js)))
  }).length

  // Find specific jobs that would be unlocked
  const unlockedJobs = jobs.filter(job => {
    const jobSkills = (job.required_skills || []).map(s => s.toLowerCase())
    const currentlyMatches = jobSkills.some(js => currentSkills.some(us => skillsMatch(us, js)))
    const potentiallyMatches = jobSkills.some(js => potentialSkills.some(us => skillsMatch(us, js)))
    return !currentlyMatches && potentiallyMatches
  }).slice(0, 5)

  // Per-skill breakdown
  const perSkill = skillList.map(skill => {
    const withThis = [...currentSkills, skill.toLowerCase()]
    const matches = jobs.filter(job => {
      const jobSkills = (job.required_skills || []).map(s => s.toLowerCase())
      return jobSkills.some(js => withThis.some(us => skillsMatch(us, js)))
    }).length
    return { skill, additionalJobs: matches - currentMatches }
  })

  return {
    skills: skillList,
    currentMatches,
    potentialMatches,
    additionalJobs: potentialMatches - currentMatches,
    unlockedJobs,
    perSkill,
    improvementPercent: currentMatches > 0
      ? Math.round(((potentialMatches - currentMatches) / currentMatches) * 100)
      : 100,
    disclaimer: 'Estimate only — actual improvement depends on learning depth and market conditions.',
  }
}
