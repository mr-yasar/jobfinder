// Shared skill matching utility — single source of truth
// Used by fitScore, skillGap, export/alternatives routes

const SKILL_ALIASES = {
  javascript: ['js', 'ecmascript', 'es6', 'es2015'],
  typescript: ['ts'],
  react: ['reactjs', 'react.js'],
  'node.js': ['nodejs', 'node'],
  vue: ['vuejs', 'vue.js'],
  angular: ['angularjs', 'angular.js'],
  python: ['py'],
  postgresql: ['postgres', 'psql'],
  mongodb: ['mongo'],
  kubernetes: ['k8s'],
  terraform: ['tf'],
  'machine learning': ['ml'],
  'deep learning': ['dl'],
  'artificial intelligence': ['ai'],
  'ci/cd': ['ci cd', 'cicd', 'continuous integration', 'continuous deployment'],
  'rest api': ['rest', 'restful', 'rest apis'],
  graphql: ['gql'],
  css: ['css3'],
  html: ['html5'],
}

/**
 * Returns a match score between 0 and 1.
 * 1.0 = exact, 0.9 = alias/contains, 0.6 = partial word overlap, 0 = no match.
 */
export function skillsMatchScore(userSkill, jobSkill) {
  const u = (userSkill || '').toLowerCase().trim()
  const j = (jobSkill || '').toLowerCase().trim()
  if (!u || !j) return 0

  if (u === j) return 1.0
  if (u.includes(j) || j.includes(u)) return 0.9

  for (const [key, aliases] of Object.entries(SKILL_ALIASES)) {
    const allVariants = [key, ...aliases]
    if (allVariants.includes(u) && allVariants.includes(j)) return 0.9
  }

  const uWords = u.split(/\s+/)
  const jWords = j.split(/\s+/)
  const commonWords = uWords.filter(w => jWords.includes(w))
  if (commonWords.length > 0) return 0.6

  return 0
}

/**
 * Boolean version — returns true if skills match at 60%+ confidence.
 */
export function skillsMatch(userSkill, jobSkill) {
  return skillsMatchScore(userSkill, jobSkill) >= 0.6
}
