import { supabase } from '../lib/supabase.js'

function skillsMatch(userSkill, jobSkill) {
  if (userSkill === jobSkill) return true
  if (userSkill.includes(jobSkill) || jobSkill.includes(userSkill)) return true
  const aliases = { js: 'javascript', ts: 'typescript', py: 'python', rb: 'ruby', k8s: 'kubernetes', reactjs: 'react', vuejs: 'vue', angularjs: 'angular', nodejs: 'node', postgresql: 'postgres', mongo: 'mongodb', ml: 'machine learning', ai: 'artificial intelligence', dl: 'deep learning', ds: 'data science', devops: 'development operations' }
  const expanded = aliases[userSkill] || aliases[jobSkill]
  if (expanded && (userSkill.includes(expanded) || jobSkill.includes(expanded) || expanded.includes(userSkill) || expanded.includes(jobSkill))) return true
  return false
}

// Generate daily action plan based on available time
export async function generateDailyPlan(userId, availableMinutes = 60) {
  availableMinutes = Math.max(20, availableMinutes)
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (!profile) return null

  const { data: jobs } = await supabase
    .from('jobs')
    .select('*')
    .limit(50)

  const actions = []
  const userSkills = (profile.skills || []).map(s => s.toLowerCase())

  // Analyze current state
  const hasProfile = profile.target_role && (profile.skills || []).length > 0
  const hasProjects = (profile.projects || []).length > 0

  // Find skill gaps
  const skillFreq = {}
  for (const job of (jobs || [])) {
    for (const skill of (job.required_skills || [])) {
      const s = skill.toLowerCase()
      skillFreq[s] = (skillFreq[s] || 0) + 1
    }
  }

  const missingSkills = Object.entries(skillFreq)
    .filter(([skill]) => !userSkills.some(us => skillsMatch(us, skill)))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  // Build plan based on time available
  if (availableMinutes <= 30) {
    // Quick session
    if (!hasProfile) {
      actions.push({
        task: 'Complete your profile basics',
        time: 15,
        category: 'profile',
        priority: 'high',
      })
    }
    actions.push({
      task: 'Review top 3 job matches',
      time: 10,
      category: 'review',
      priority: 'medium',
    })
    if (missingSkills.length > 0) {
      actions.push({
        task: `Research "${missingSkills[0][0]}" learning resources`,
        time: 5,
        category: 'learning',
        priority: 'low',
      })
    }
  } else if (availableMinutes <= 60) {
    // Standard session
    if (!hasProfile) {
      actions.push({
        task: 'Complete your full profile',
        time: 20,
        category: 'profile',
        priority: 'high',
      })
    }
    actions.push({
      task: 'Review and apply to 2-3 jobs',
      time: 20,
      category: 'applications',
      priority: 'high',
    })
    if (missingSkills.length > 0) {
      actions.push({
        task: `Start learning "${missingSkills[0][0]}" (30 min tutorial)`,
        time: 15,
        category: 'learning',
        priority: 'medium',
      })
    }
    if (!hasProjects) {
      actions.push({
        task: 'Plan a new project to showcase skills',
        time: 5,
        category: 'projects',
        priority: 'medium',
      })
    }
  } else {
    // Deep work session (60+ min)
    if (!hasProfile) {
      actions.push({
        task: 'Build complete profile with projects',
        time: 30,
        category: 'profile',
        priority: 'high',
      })
    }
    actions.push({
      task: 'Apply to 5+ matched jobs',
      time: 25,
      category: 'applications',
      priority: 'high',
    })
    if (missingSkills.length > 0) {
      actions.push({
        task: `Deep dive into "${missingSkills[0][0]}" (hands-on practice)`,
        time: 20,
        category: 'learning',
        priority: 'medium',
      })
    }
    if (!hasProjects) {
      actions.push({
        task: 'Start building a portfolio project',
        time: 15,
        category: 'projects',
        priority: 'medium',
      })
    }
  }

  // Ensure total time doesn't exceed available
  let totalTime = 0
  const finalActions = []
  for (const action of actions) {
    if (totalTime + action.time <= availableMinutes) {
      finalActions.push(action)
      totalTime += action.time
    }
  }

  return {
    actions: finalActions,
    totalTime,
    availableMinutes,
    missingSkills: missingSkills.slice(0, 3).map(([skill, count]) => ({ skill, jobCount: count })),
  }
}

// Parse and analyze a job description
export async function analyzeJobDescription(jdText, userId) {
  if (!jdText || jdText.trim().length < 50) {
    throw new Error('Job description too short. Please paste the full description.')
  }

  // Extract skills from JD
  const skillKeywords = [
    'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'go', 'rust', 'ruby',
    'react', 'vue', 'angular', 'svelte', 'next.js', 'nuxt', 'node.js', 'express',
    'django', 'flask', 'fastapi', 'spring', 'rails', 'laravel',
    'html', 'css', 'sass', 'tailwind', 'bootstrap',
    'sql', 'postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch',
    'aws', 'gcp', 'azure', 'docker', 'kubernetes', 'terraform',
    'git', 'ci/cd', 'jenkins', 'github actions',
    'rest api', 'graphql', 'grpc',
    'machine learning', 'deep learning', 'nlp', 'data science',
    'figma', 'sketch', 'adobe xd',
    'agile', 'scrum', 'jira',
  ]

  const lowerJD = jdText.toLowerCase()
  
  // Find required skills (often in "requirements" section)
  const requiredSkills = skillKeywords.filter(skill => {
    const idx = lowerJD.indexOf(skill)
    if (idx === -1) return false
    // Check if it's in a requirements section
    const beforeText = lowerJD.substring(Math.max(0, idx - 200), idx)
    return beforeText.includes('require') || beforeText.includes('must have') || 
           beforeText.includes('looking for') || beforeText.includes('qualification')
  })

  // Find preferred skills (often in "nice to have" or "preferred" section)
  const preferredSkills = skillKeywords.filter(skill => {
    const idx = lowerJD.indexOf(skill)
    if (idx === -1) return false
    const beforeText = lowerJD.substring(Math.max(0, idx - 200), idx)
    return beforeText.includes('prefer') || beforeText.includes('nice to have') || 
           beforeText.includes('bonus') || beforeText.includes('plus')
  })

  // Extract experience requirement
  const expMatch = jdText.match(/(\d+)\+?\s*years?\s*(of\s*)?(experience|professional)/i)
  const minExperience = expMatch ? parseInt(expMatch[1]) : 2

  // Extract location
  const locationPatterns = [
    /location:\s*([^\n,]+)/i,
    /based in\s+([^\n,]+)/i,
    /remote|hybrid|on-site|onsite/i,
  ]
  let location = null
  for (const pattern of locationPatterns) {
    const match = jdText.match(pattern)
    if (match) {
      location = match[1] || match[0]
      break
    }
  }

  // Determine work mode
  let workMode = 'No preference'
  if (lowerJD.includes('remote')) workMode = 'Remote'
  else if (lowerJD.includes('hybrid')) workMode = 'Hybrid'
  else if (lowerJD.includes('on-site') || lowerJD.includes('onsite')) workMode = 'On-site'

  // If user provided, compare with their profile
  let profile = null
  let fitScore = null
  let matchedSkills = []
  let missingSkills = []

  if (userId) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single()

    profile = data

    if (profile) {
      const userSkills = (profile.skills || []).map(s => s.toLowerCase())
      
      // Required skills analysis
      for (const skill of requiredSkills) {
        const hasSkill = userSkills.some(us => skillsMatch(us, skill))
        if (hasSkill) {
          matchedSkills.push({ skill, type: 'required' })
        } else {
          missingSkills.push({ skill, type: 'required' })
        }
      }

      // Preferred skills analysis
      for (const skill of preferredSkills) {
        const hasSkill = userSkills.some(us => skillsMatch(us, skill))
        if (hasSkill) {
          matchedSkills.push({ skill, type: 'preferred' })
        } else {
          missingSkills.push({ skill, type: 'preferred' })
        }
      }

      // Calculate fit score
      const totalRequired = requiredSkills.length || 1
      const matchedRequired = matchedSkills.filter(s => s.type === 'required').length
      const requiredScore = (matchedRequired / totalRequired) * 100

      const expMap = {
        'Entry Level (0-2 years)': 1,
        'Mid Level (3-5 years)': 3.5,
        'Senior (6-10 years)': 8,
        'Lead/Principal (10+ years)': 12,
      }
      const userExp = expMap[profile.experience_level] || 3
      const expScore = Math.max(0, 100 - Math.abs(userExp - minExperience) * 15)

      fitScore = Math.round(requiredScore * 0.7 + expScore * 0.3)
    }
  }

  // Generate recommendations
  const recommendations = []
  if (matchedSkills.length > 0) {
    recommendations.push(`Emphasize these skills on your resume: ${matchedSkills.map(s => s.skill).join(', ')}`)
  }
  if (missingSkills.filter(s => s.type === 'required').length > 0) {
    const missing = missingSkills.filter(s => s.type === 'required').map(s => s.skill)
    recommendations.push(`Consider learning before applying: ${missing.join(', ')}`)
  }
  if (fitScore && fitScore >= 60) {
    recommendations.push('Good fit - consider applying with a tailored resume')
  } else if (fitScore && fitScore >= 40) {
    recommendations.push('Moderate fit - address gaps in your cover letter')
  } else {
    recommendations.push('Lower fit - consider if this role matches your career goals')
  }

  return {
    requiredSkills,
    preferredSkills,
    minExperience,
    location,
    workMode,
    matchedSkills,
    missingSkills,
    fitScore,
    recommendations,
    profile: profile ? {
      target_role: profile.target_role,
      skills: profile.skills,
      experience_level: profile.experience_level,
    } : null,
  }
}
