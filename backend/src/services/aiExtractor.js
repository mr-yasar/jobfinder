import { runWithConcurrencyLimit } from '../lib/concurrency.js'

const GROQ_API = 'https://api.groq.com/openai/v1/chat/completions'
const GEMINI_API = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'

const SYSTEM_PROMPT = `Extract structured data from this resume text. Return ONLY valid JSON with this exact schema:

{
  "target_role": "string - most likely job title for this person",
  "experience_level": "Entry Level (0-2 years)" or "Mid Level (3-5 years)" or "Senior (6-10 years)" or "Lead/Principal (10+ years)",
  "education": "string - highest degree and field",
  "skills": ["array of technical and professional skills found"],
  "projects": [{"title": "string", "description": "string", "tech_stack": ["string"]}],
  "certifications": ["array of certifications found"],
  "github": "string or null - GitHub URL if found",
  "portfolio": "string or null - portfolio URL if found"
}

Rules:
- Extract ONLY what is actually written. Never invent or assume.
- If a field is missing or unclear, use null or empty array.
- Skills should be specific (e.g. "React" not "frontend frameworks").
- For experience_level, count years from work history dates.
- Return ONLY the JSON object, no explanation.`

export async function extractProfileWithAI(resumeText) {
  return runWithConcurrencyLimit(async () => {
    const providers = [
      { name: 'groq', fn: extractWithGroq },
      { name: 'gemini', fn: extractWithGemini },
    ]

    for (const provider of providers) {
      try {
        const result = await provider.fn(resumeText)
        return { ...result, _provider: provider.name, _confidence: 'AI-extracted' }
      } catch (err) {
        console.warn(`${provider.name} extraction failed:`, err.message)
        continue
      }
    }

    throw new Error('AI extraction unavailable. Please enter your profile manually.')
  })
}

async function extractWithGroq(text) {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) throw new Error('No GROQ_API_KEY')

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 15000)
  try {
    const res = await fetch(GROQ_API, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `Extract structured profile from this resume:\n\n${text.substring(0, 6000)}` },
        ],
        temperature: 0.1,
        max_tokens: 2000,
      }),
      signal: controller.signal,
    })

    if (!res.ok) throw new Error(`Groq API error: ${res.status}`)

    const data = await res.json()
    const content = data.choices[0]?.message?.content
    return parseJSON(content)
  } finally {
    clearTimeout(timeoutId)
  }
}

async function extractWithGemini(text) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('No GEMINI_API_KEY')

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 15000)
  try {
    const res = await fetch(`${GEMINI_API}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${SYSTEM_PROMPT}\n\nResume text:\n${text.substring(0, 6000)}` }] }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 2000 },
      }),
      signal: controller.signal,
    })

    if (!res.ok) throw new Error(`Gemini API error: ${res.status}`)

    const data = await res.json()
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text
    return parseJSON(content)
  } finally {
    clearTimeout(timeoutId)
  }
}


function parseJSON(text) {
  const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
  const parsed = JSON.parse(cleaned)

  return {
    target_role: parsed.target_role || null,
    experience_level: parsed.experience_level || null,
    education: parsed.education || null,
    skills: Array.isArray(parsed.skills) ? parsed.skills : [],
    projects: Array.isArray(parsed.projects) ? parsed.projects : [],
    certifications: Array.isArray(parsed.certifications) ? parsed.certifications : [],
    github: parsed.github || null,
    portfolio: parsed.portfolio || null,
  }
}

// Keyword-based fallback extraction (no API keys needed)
const KNOWN_SKILLS = [
  'javascript','typescript','react','vue','angular','node.js','node','python','java','c++','c#',
  'php','ruby','go','rust','swift','kotlin','html','css','sass','scss','tailwind','bootstrap',
  'mysql','postgresql','mongodb','redis','firebase','supabase','aws','azure','gcp','docker',
  'kubernetes','git','github','gitlab','figma','photoshop','linux','nginx','graphql','rest',
  'next.js','nextjs','express','django','flask','spring','laravel','rails','svelte',
  'powerbi','tableau','excel','sql','pandas','numpy','tensorflow','pytorch','machine learning',
  'data analysis','api','agile','scrum','jira','postman','vscode','webpack','babel',
]

export function extractWithKeywords(resumeText) {
  const text = resumeText.toLowerCase()

  const foundSkills = KNOWN_SKILLS.filter(skill =>
    text.includes(skill) || text.includes(skill.replace('.', ''))
  )
  const skills = [...new Set(foundSkills.map(s => s.charAt(0).toUpperCase() + s.slice(1)))]

  let education = null
  const eduPatterns = [
    /bachelor[s']?\s+(?:of\s+)?(?:science|arts|engineering|technology|business|commerce)\s*(?:in\s+[\w\s]+)?/i,
    /master[s']?\s+(?:of\s+)?(?:science|arts|engineering|technology|business|commerce)\s*(?:in\s+[\w\s]+)?/i,
    /b\.?s\.?\s+(?:in\s+[\w\s]+)/i,
    /m\.?s\.?\s+(?:in\s+[\w\s]+)/i,
    /b\.?tech/i, /m\.?tech/i, /b\.?e\.?/i, /m\.?e\.?/i,
    /ph\.?d/i, /mba/i,
    /(?:degree|university|college|institute)\s+of\s+[\w\s]+/i,
    /\b(?:bca|mca|bsc|msc|bba|mba|be|me|btech|mtech)\b/i,
  ]
  for (const pat of eduPatterns) {
    const m = resumeText.match(pat)
    if (m) { education = m[0].trim(); break }
  }

  let experienceLevel = 'Entry Level (0-2 years)'
  const yearMatches = text.match(/(\d+)\+?\s*years?\s*(?:of\s+)?(?:experience|exp)/i)
  if (yearMatches) {
    const years = parseInt(yearMatches[1])
    if (years >= 10) experienceLevel = 'Lead/Principal (10+ years)'
    else if (years >= 6) experienceLevel = 'Senior (6-10 years)'
    else if (years >= 3) experienceLevel = 'Mid Level (3-5 years)'
  }

  const projects = []
  const projectPatterns = [
    /project[s]?:?\s*\n([\s\S]*?)(?=\n\n|\nskills|\neducation|\bcertif|\bexperience|\breferences|\bcontact|$)/i,
  ]
  for (const pat of projectPatterns) {
    const m = resumeText.match(pat)
    if (m) {
      const lines = m[1].split('\n').filter(l => l.trim().length > 5).slice(0, 5)
      lines.forEach(line => {
        const clean = line.replace(/^[-•*→]\s*/, '').trim()
        if (clean.length > 5) {
          projects.push({ title: clean.substring(0, 80), description: '', tech_stack: [] })
        }
      })
      break
    }
  }

  const githubMatch = resumeText.match(/https?:\/\/(?:www\.)?github\.com\/[\w.-]+/i)
  const portfolioMatch = resumeText.match(/https?:\/\/(?:www\.)?(?!github\.com)[\w.-]+\.\w{2,}\/?/i)

  let targetRole = null
  const rolePatterns = [
    /\b(frontend|front-end|backend|back-end|full[- ]?stack|devops|data|machine learning|ml|ai|software|web|mobile|ios|android|cloud|security|qa|test|devops|sre|platform|infrastructure)\s*(?:engineer|developer|analyst|scientist|architect|lead|intern)/i,
    /\b(junior|senior|lead|principal|staff|associate)\s+\w+\s*(?:engineer|developer)/i,
  ]
  for (const pat of rolePatterns) {
    const m = resumeText.match(pat)
    if (m) { targetRole = m[0].trim(); break }
  }

  const certifications = []
  const certPatterns = [
    /(?:aws|azure|gcp|google|oracle|microsoft|cisco|comptia|pmi|scrum)\s+certified?\b/gi,
    /\b(?:certified?\s+[\w\s]+(?:professional|associate|specialist|expert))\b/gi,
  ]
  for (const pat of certPatterns) {
    const matches = resumeText.matchAll(pat)
    for (const m of matches) certifications.push(m[0].trim())
  }

  return {
    target_role: targetRole,
    experience_level: experienceLevel,
    education,
    skills: skills.slice(0, 20),
    projects,
    certifications: [...new Set(certifications)].slice(0, 5),
    github: githubMatch ? githubMatch[0] : null,
    portfolio: portfolioMatch ? portfolioMatch[0] : null,
  }
}
