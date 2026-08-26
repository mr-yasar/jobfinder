const SKILL_KEYWORDS = [
  'javascript','python','java','c++','c#','php','ruby','go','rust','kotlin','swift','typescript',
  'react','reactjs','angular','vue','vuejs','svelte','nextjs','node','nodejs','express','expressjs',
  'django','flask','fastapi','spring','rails','laravel','asp.net',
  'html','css','sass','scss','tailwind','bootstrap','material ui','mui',
  'sql','mysql','postgresql','postgres','mongodb','redis','elasticsearch','dynamodb','firebase','supabase',
  'aws','gcp','google cloud','azure','docker','kubernetes','k8s','ci/cd','jenkins','github actions','gitlab','circleci',
  'git','github','gitlab','bitbucket',
  'linux','bash','shell','powershell',
  'rest','restful','graphql','grpc','api','microservices',
  'agile','scrum','jira','confluence','trello','notion',
  'figma','sketch','adobe','photoshop','illustrator','xd',
  'machine learning','ml','deep learning','nlp','tensorflow','pytorch','keras','scikit-learn','pandas','numpy',
  'blockchain','web3','solidity','ethereum',
  'testing','jest','mocha','cypress','selenium','playwright','junit','pytest',
  'webpack','vite','babel','npm','yarn','pip',
  'mongodb','mongoose','typeorm','prisma','sequelize','hibernate',
  'auth','authentication','authorization','oauth','jwt','session',
  'regex','regex','xml','json','yaml','markdown',
  'photoshop','illustrator','indesign','after effects','premiere pro','final cut',
  'ms excel','microsoft office','google sheets','powerpoint','word',
  'data analysis','data visualization','tableau','power bi','excel',
  'seo','sem','google analytics','google ads','facebook ads','social media marketing',
  'content writing','copywriting','technical writing','documentation',
  'project management','product management','business analysis','business analyst',
  'devops','sre','infrastructure','cloud','terraform','ansible','puppet','chef',
  'security','cybersecurity','penetration testing','owasp','soc',
  'ux','ui','user experience','user interface','wireframing','prototyping','user research',
  'design systems','component libraries','design tokens',
  'video editing','animation','motion graphics','blender','3d modeling',
]

const EXP_KEYWORDS = ['experience','years','fresher','entry level','junior','senior','lead','intern','trainee','0-1','0-2','1-3','2-5','3+','5+']

function extractKeywords(text) {
  if (!text || typeof text !== 'string') return []
  const lower = text.toLowerCase()
  const found = []
  for (const kw of SKILL_KEYWORDS) {
    if (lower.includes(kw)) found.push(kw)
  }
  return [...new Set(found)]
}

function extractExperience(text) {
  if (!text || typeof text !== 'string') return null
  const lower = text.toLowerCase()
  const patterns = [
    /(\d+)\+?\s*years?\s*(?:of)?\s*(?:experience|exp)/i,
    /(\d+)\s*-\s*(\d+)\s*years/i,
    /fresher/i,
    /entry.level/i,
    /0[-–]1\s*year/i,
  ]
  for (const p of patterns) {
    const m = lower.match(p)
    if (m) {
      if (m[0].includes('fresher') || m[0].includes('entry') || m[0].includes('0-1')) return { min: 0, max: 1 }
      if (m[2]) return { min: parseInt(m[1]), max: parseInt(m[2]) }
      return { min: parseInt(m[1]), max: parseInt(m[1]) + 2 }
    }
  }
  return null
}

function extractLocation(text) {
  if (!text || typeof text !== 'string') return null
  const lower = text.toLowerCase()
  const modes = ['remote', 'hybrid', 'onsite', 'on-site', 'work from home', 'wfh']
  for (const m of modes) {
    if (lower.includes(m)) return m.replace('work from home', 'remote').replace('wfh', 'remote')
  }
  return null
}

function extractEducation(text) {
  if (!text || typeof text !== 'string') return []
  const lower = text.toLowerCase()
  const levels = []
  if (lower.includes('phd') || lower.includes('doctorate')) levels.push('phd')
  if (lower.includes('master') || lower.includes('m.tech') || lower.includes('mtech') || lower.includes('m.sc') || lower.includes('mba') || lower.includes('mca') || lower.includes('ms')) levels.push('masters')
  if (lower.includes('bachelor') || lower.includes('b.tech') || lower.includes('btech') || lower.includes('b.sc') || lower.includes('bca') || lower.includes('b.e') || lower.includes('be') || lower.includes('degree')) levels.push('bachelors')
  if (lower.includes('diploma') || lower.includes('associate')) levels.push('diploma')
  if (lower.includes('high school') || lower.includes('12th') || lower.includes('secondary')) levels.push('highschool')
  return [...new Set(levels)]
}

function extractRequirements(text) {
  if (!text || typeof text !== 'string') return []
  const lines = text.split(/\n/).map(l => l.trim()).filter(Boolean)
  const reqs = []
  const inReqSection = (line) => {
    const l = line.toLowerCase()
    return l.includes('requirement') || l.includes('qualification') || l.includes('what you need') || l.includes('must have') || l.includes('you should have')
  }
  let inSection = false
  for (const line of lines) {
    if (inReqSection(line)) { inSection = true; continue }
    if (inSection) {
      if (line.match(/^[\w\s]+:/i) && !line.match(/^[-•*]/)) { inSection = false; continue }
      if (line.match(/^[-•*]/) || line.match(/^\d+\./)) {
        reqs.push(line.replace(/^[-•*.\d\s]+/, '').trim())
      }
    }
  }
  return reqs.slice(0, 10)
}

function countSections(text) {
  if (!text) return { sections: 0, hasContact: false, hasSummary: false, hasExperience: false, hasEducation: false, hasSkills: false, hasProjects: false }
  const lower = text.toLowerCase()
  return {
    sections: (lower.match(/summary|objective|experience|education|skills|projects|certifications|awards|languages|references/gi) || []).length,
    hasContact: /\b(email|phone|linkedin|github|portfolio)\b/i.test(text),
    hasSummary: /\b(summary|objective|profile|about)\b/i.test(text),
    hasExperience: /\b(experience|employment|work history|internship)\b/i.test(text),
    hasEducation: /\b(education|degree|university|college|school|b\.?tech|m\.?tech|b\.?sc|b\.?e)\b/i.test(text),
    hasSkills: /\b(skills|technologies|tech stack|programming|competencies)\b/i.test(text),
    hasProjects: /\b(projects|portfolio|personal projects)\b/i.test(text),
  }
}

function calculateATSScore(resumeText, jdText) {
  const resumeLower = (resumeText || '').toLowerCase()
  const jdLower = (jdText || '').toLowerCase()

  const jdKeywords = extractKeywords(jdText)
  const resumeKeywords = extractKeywords(resumeText)
  const matchedKeywords = jdKeywords.filter(k => resumeLower.includes(k))
  const missingKeywords = jdKeywords.filter(k => !resumeLower.includes(k))
  const skillScore = jdKeywords.length > 0 ? Math.round((matchedKeywords.length / jdKeywords.length) * 100) : 50

  const sections = countSections(resumeText)
  let structureScore = 0
  if (sections.hasContact) structureScore += 15
  if (sections.hasSummary) structureScore += 15
  if (sections.hasExperience) structureScore += 20
  if (sections.hasEducation) structureScore += 15
  if (sections.hasSkills) structureScore += 15
  if (sections.hasProjects) structureScore += 10
  if (sections.sections >= 4) structureScore += 10

  const jdExperience = extractExperience(jdText)
  const hasYears = /\d+\+?\s*years?/i.test(resumeText) || /\bfresher\b/i.test(resumeText) || /\bentry.level\b/i.test(resumeText)
  let expScore = 50
  if (hasYears) expScore += 30
  if (jdExperience) expScore += 20

  const wordCount = (resumeText || '').split(/\s+/).filter(Boolean).length
  const lengthScore = wordCount < 100 ? 20 : wordCount < 200 ? 40 : wordCount < 800 ? 80 : wordCount < 1200 ? 100 : 80

  const actionVerbs = ['developed','implemented','designed','built','created','led','managed','improved','increased','reduced','delivered','achieved','launched','optimized','automated','established','mentored','collaborated','architected','streamlined','coordinated','facilitated','spearheaded','pioneered','transformed','revamped','engineered','configured','integrated','migrated','debugged','troubleshot','refactored','deployed','maintained']
  const verbCount = actionVerbs.filter(v => resumeLower.includes(v)).length
  const verbScore = Math.min(verbCount * 8, 100)

  const hasNumbers = /\d+[%x]|\$\d+|\d+\+|saved \d+|increased \d+|reduced \d+/i.test(resumeText)
  const quantScore = hasNumbers ? 90 : 40

  const overall = Math.round(
    skillScore * 0.35 +
    structureScore * 0.20 +
    expScore * 0.10 +
    lengthScore * 0.10 +
    verbScore * 0.15 +
    quantScore * 0.10
  )

  const tips = []
  if (missingKeywords.length > 0) tips.push({ type: 'critical', text: `Add these missing keywords: ${missingKeywords.slice(0, 5).join(', ')}` })
  if (!sections.hasSkills) tips.push({ type: 'critical', text: 'Add a Skills section — ATS systems look for this' })
  if (!sections.hasExperience) tips.push({ type: 'critical', text: 'Add work experience — even internships count' })
  if (!sections.hasSummary) tips.push({ type: 'improve', text: 'Add a professional summary at the top' })
  if (!hasNumbers) tips.push({ type: 'improve', text: 'Add numbers and metrics (%, $, quantities)' })
  if (verbCount < 3) tips.push({ type: 'improve', text: 'Use more action verbs (developed, implemented, led)' })
  if (wordCount < 200) tips.push({ type: 'improve', text: 'Your resume is too short — aim for 400-800 words' })
  if (wordCount > 1200) tips.push({ type: 'improve', text: 'Your resume is too long — keep it under 1000 words' })
  if (!sections.hasProjects) tips.push({ type: 'improve', text: 'Add a Projects section to showcase your work' })

  return {
    overallScore: Math.min(overall, 100),
    skillScore,
    structureScore: Math.min(structureScore, 100),
    expScore: Math.min(expScore, 100),
    lengthScore,
    verbScore: Math.min(verbScore, 100),
    quantScore,
    matchedKeywords,
    missingKeywords,
    jdKeywords,
    resumeKeywords,
    sections,
    tips,
    experience: jdExperience,
    location: extractLocation(jdText),
    education: extractEducation(jdText),
    requirements: extractRequirements(jdText),
  }
}

export { calculateATSScore, extractKeywords, extractExperience, extractLocation, extractEducation, extractRequirements }
