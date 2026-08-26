import { generateWithGroq, parseJsonResponse } from './groqFallback.js'

async function scoreResumeQuality({ resumeText, targetRole }) {
  const prompt = `You are an expert resume reviewer. Analyze this resume and provide detailed quality feedback.

Resume Text:
${resumeText || 'No resume text provided'}

Target Role: ${targetRole || 'Any'}

Return JSON: {
  overallScore: 0-100,
  sections: {
    impact: { score: 0-100, feedback: "..." },
    brevity: { score: 0-100, feedback: "..." },
    style: { score: 0-100, feedback: "..." },
    keywords: { score: 0-100, feedback: "..." },
    format: { score: 0-100, feedback: "..." }
  },
  lineByLine: [
    { line: "original line text", score: 0-100, issue: "what's wrong", suggestion: "better version" }
  ],
  topIssues: ["..."],
  quickWins: ["..."],
  atsCompatibility: 0-100
}`

  const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
  const parsed = parseJsonResponse(result)
  if (parsed) return parsed
  return { overallScore: 0, sections: {}, lineByLine: [], topIssues: [], quickWins: [], atsCompatibility: 0 }
}

export { scoreResumeQuality }
