// Full 6-factor fit score calculation
// Weights are configurable

const WEIGHTS = {
  required_skills: 0.40,
  experience_match: 0.20,
  project_relevance: 0.15,
  preferred_skills: 0.10,
  location_workmode: 0.10,
  education_match: 0.05,
}

// Skill similarity - partial credit for closely related skills
const SKILL_ALIASES = {
  'javascript': ['js', 'ecmascript', 'es6', 'es2015'],
  'typescript': ['ts'],
  'react': ['reactjs', 'react.js'],
  'node.js': ['nodejs', 'node'],
  'vue': ['vuejs', 'vue.js'],
  'angular': ['angularjs', 'angular.js'],
  'python': ['py'],
  'postgresql': ['postgres', 'psql'],
  'mongodb': ['mongo'],
  'kubernetes': ['k8s'],
  'terraform': ['tf'],
  'machine learning': ['ml'],
  'deep learning': ['dl'],
  'artificial intelligence': ['ai'],
  'ci/cd': ['ci cd', 'cicd', 'continuous integration', 'continuous deployment'],
  'rest api': ['rest', 'restful', 'rest apis'],
  'graphql': ['gql'],
  'css': ['css3'],
  'html': ['html5'],
  'figma': ['figma'],
}

function normalizeSkill(skill) {
  return skill.toLowerCase().trim()
}

function skillsMatch(userSkill, jobSkill) {
  const u = normalizeSkill(userSkill)
  const j = normalizeSkill(jobSkill)
  
  // Exact match
  if (u === j) return 1.0
  
  // One contains the other
  if (u.includes(j) || j.includes(u)) return 0.9
  
  // Check aliases
  for (const [key, aliases] of Object.entries(SKILL_ALIASES)) {
    const allVariants = [key, ...aliases]
    if (allVariants.includes(u) && allVariants.includes(j)) return 0.9
  }
  
  // Partial match (e.g., "react hooks" matches "react")
  const uWords = u.split(/\s+/)
  const jWords = j.split(/\s+/)
  const commonWords = uWords.filter(w => jWords.includes(w))
  if (commonWords.length > 0) return 0.6
  
  return 0
}

export function calculateFitScore(job, profile) {
  const factors = {}
  
  const safeProfile = profile || {}
  const userSkills = (safeProfile.skills || []).map(normalizeSkill)
  const jobRequiredSkills = (job.required_skills || []).map(normalizeSkill)
  const jobPreferredSkills = (job.preferred_skills || []).map(normalizeSkill)
  
  // 1. Required Skills Match (0.40)
  if (jobRequiredSkills.length > 0) {
    let totalMatch = 0
    const matched = []
    const missing = []
    
    for (const reqSkill of jobRequiredSkills) {
      let bestMatch = 0
      let matchedWith = null
      
      for (const userSkill of userSkills) {
        const score = skillsMatch(userSkill, reqSkill)
        if (score > bestMatch) {
          bestMatch = score
          matchedWith = userSkill
        }
      }
      
      totalMatch += bestMatch
      if (bestMatch >= 0.6) {
        matched.push({ skill: reqSkill, score: bestMatch, with: matchedWith })
      } else {
        missing.push(reqSkill)
      }
    }
    
    factors.required_skills = {
      score: Math.round((totalMatch / jobRequiredSkills.length) * 100),
      matched,
      missing,
      total: jobRequiredSkills.length,
    }
  } else {
    factors.required_skills = { score: 50, matched: [], missing: [], total: 0 }
  }
  
  // 2. Experience Match (0.20)
  const expMap = {
    'Entry Level (0-2 years)': 1,
    'Mid Level (3-5 years)': 3.5,
    'Senior (6-10 years)': 8,
    'Lead/Principal (10+ years)': 12,
  }
  const userExp = expMap[safeProfile.experience_level] || 3
  const jobMinExp = job.min_experience || 2
  const expDiff = Math.abs(userExp - jobMinExp)
  
  factors.experience_match = {
    score: Math.max(0, Math.round(100 - expDiff * 15)),
    userYears: userExp,
    requiredYears: jobMinExp,
  }
  
  // 3. Project Relevance (0.15)
  const userProjects = safeProfile.projects || []
  if (userProjects.length > 0) {
    // Check if any project tech stack matches job skills
    let relevanceScore = 30 // base for having projects
    
    for (const project of userProjects) {
      const projectTech = (project.tech_stack || []).map(normalizeSkill)
      for (const reqSkill of jobRequiredSkills) {
        if (projectTech.some(t => skillsMatch(t, reqSkill) >= 0.6)) {
          relevanceScore += 20
        }
      }
    }
    
    factors.project_relevance = {
      score: Math.min(100, relevanceScore),
      projectCount: userProjects.length,
    }
  } else {
    factors.project_relevance = { score: 0, projectCount: 0 }
  }
  
  // 4. Preferred Skills Match (0.10)
  if (jobPreferredSkills.length > 0) {
    let matchCount = 0
    for (const prefSkill of jobPreferredSkills) {
      if (userSkills.some(us => skillsMatch(us, prefSkill) >= 0.6)) {
        matchCount++
      }
    }
    factors.preferred_skills = {
      score: Math.round((matchCount / jobPreferredSkills.length) * 100),
      matched: matchCount,
      total: jobPreferredSkills.length,
    }
  } else {
    factors.preferred_skills = { score: 50, matched: 0, total: 0 }
  }
  
  // 5. Location/Work Mode Match (0.10)
  let locationScore = 50
  const userWorkMode = (safeProfile.work_mode || 'No preference').toLowerCase()
  const jobWorkMode = (job.work_mode || 'No preference').toLowerCase()
  
  if (userWorkMode === 'no preference' || jobWorkMode === 'no preference') {
    locationScore = 70
  } else if (userWorkMode === jobWorkMode) {
    locationScore = 100
  } else if (jobWorkMode === 'remote') {
    locationScore = 80 // remote is flexible
  }
  
  // Check location string match
  if (safeProfile.location && job.location) {
    if (job.location.toLowerCase().includes(safeProfile.location.toLowerCase())) {
      locationScore = Math.max(locationScore, 90)
    }
  }
  
  factors.location_workmode = { score: locationScore }
  
  // 6. Education Match (0.05)
  if (safeProfile.education) {
    factors.education_match = { score: 80, education: safeProfile.education }
  } else {
    factors.education_match = { score: 40, education: null }
  }
  
  // Calculate weighted total
  const totalScore = Math.round(
    factors.required_skills.score * WEIGHTS.required_skills +
    factors.experience_match.score * WEIGHTS.experience_match +
    factors.project_relevance.score * WEIGHTS.project_relevance +
    factors.preferred_skills.score * WEIGHTS.preferred_skills +
    factors.location_workmode.score * WEIGHTS.location_workmode +
    factors.education_match.score * WEIGHTS.education_match
  )
  
  // Confidence level
  let confidence = 'High'
  if (userSkills.length < 3 || userProjects.length === 0) confidence = 'Medium'
  if (userSkills.length < 2) confidence = 'Low'
  
  return {
    score: Math.min(100, Math.max(0, totalScore)),
    confidence,
    factors,
    weights: WEIGHTS,
    disclaimer: 'Estimate only — not a guarantee of fit or outcome.',
    matched: (factors.required_skills.matched || []).map(m => m.skill),
    missing: factors.required_skills.missing || [],
    total: factors.required_skills.total || 0,
  }
}

// Decision label based on fit score
export function getDecisionLabel(score) {
  if (score >= 75) {
    return { label: 'APPLY NOW', color: '#059669', emoji: '✅' }
  }
  if (score >= 50) {
    return { label: 'APPLY + IMPROVE', color: '#D97706', emoji: '⚡' }
  }
  if (score >= 30) {
    return { label: 'APPLY IF FLEXIBLE', color: '#2563EB', emoji: '💡' }
  }
  return { label: 'LOW PRIORITY', color: '#DC2626', emoji: '⚠️' }
}
