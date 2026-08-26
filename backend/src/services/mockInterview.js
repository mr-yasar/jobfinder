import { generateWithGroq, parseJsonResponse } from './groqFallback.js'

async function generateInterviewQuestions({ role, skills, experience }) {
  const skillsArr = Array.isArray(skills) ? skills : typeof skills === 'string' ? skills.split(',').map(s => s.trim()).filter(Boolean) : []
  const prompt = `You are a senior tech interviewer. Generate 10 interview questions for a ${role} position.
Skills: ${skillsArr.join(', ')}
Experience level: ${experience || 'fresher'}
Include: 3 behavioral, 3 technical, 2 problem-solving, 2 culture-fit questions.
Return JSON: { questions: [{ id, question, category, difficulty, expectedAnswer, tips }] }`

  const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
  const parsed = parseJsonResponse(result)
  if (parsed) return parsed.questions || []
  return []
}

async function evaluateAnswer({ question, answer, role }) {
  const prompt = `You are a tech interviewer evaluating a candidate's answer.
Question: ${question}
Candidate's Answer: ${answer}
Role: ${role || 'software engineer'}

Evaluate honestly. Return JSON: { score: 0-100, feedback: "detailed feedback", strengths: ["..."], improvements: ["..."], modelAnswer: "better answer" }`

  const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
  const parsed = parseJsonResponse(result)
  if (parsed) return parsed
  return { score: 50, feedback: 'Could not evaluate', strengths: [], improvements: [], modelAnswer: '' }
}

export { generateInterviewQuestions, evaluateAnswer }
