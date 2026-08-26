export function calcFit(job, profile) {
  if (!profile) return { score: 0, matched: [], missing: (job.required_skills || []).slice(0, 4), total: (job.required_skills || []).length }
  const uS = (profile.skills || []).map(s => s.toLowerCase())
  const jS = (job.required_skills || []).map(s => s.toLowerCase())
  const matched = []
  const missing = []
  jS.forEach(s => {
    if (uS.some(u => u === s || u.includes(s) || s.includes(u))) matched.push(s)
    else missing.push(s)
  })
  const ps = (job.preferred_skills || []).map(s => s.toLowerCase())
  const prefMatched = ps.filter(s => uS.some(u => u === s || u.includes(s) || s.includes(u)))
  const requiredScore = jS.length > 0 ? (matched.length / jS.length) * 40 : 20
  const preferredScore = ps.length > 0 ? (prefMatched.length / ps.length) * 10 : 5
  const expScore = profile.experience_level ? 15 : 5
  const eduScore = profile.education ? 5 : 0
  const locScore = (job.location || '').toLowerCase().includes('remote') ? 10 : 
    (profile.location || '').toLowerCase().includes((job.location || '').toLowerCase().split(',')[0]) ? 10 : 5
  const projectScore = Math.min((profile.projects || []).length * 5, 15)
  const score = Math.min(100, Math.round(requiredScore + preferredScore + expScore + eduScore + locScore + projectScore))
  return { score, matched, missing, total: jS.length }
}
