import { generateWithGroq, parseJsonResponse } from './groqFallback.js'

async function generateElevatorPitch({ name, role, skills, experience, achievements, targetCompany }) {
  const skillsArr = Array.isArray(skills) ? skills : typeof skills === 'string' ? skills.split(',').map(s => s.trim()).filter(Boolean) : []
  const prompt = `Generate 3 versions of an elevator pitch (30-second, 60-second, 90-second) for a job seeker.

Name: ${name || 'Candidate'}
Role: ${role || 'Software Engineer'}
Skills: ${skillsArr.join(', ')}
Experience: ${experience || 'Fresher'}
Key Achievements: ${achievements || 'None provided'}
Target Company: ${targetCompany || 'Any'}

Return JSON: {
  pitches: [
    { duration: "30 seconds", text: "...", tone: "confident" },
    { duration: "60 seconds", text: "...", tone: "conversational" },
    { duration: "90 seconds", text: "...", tone: "storytelling" }
  ],
  tips: ["..."],
  dosAndDonts: { dos: ["..."], donts: ["..."] }
}`

  const result = await generateWithGroq(prompt, 'Return valid JSON only, no markdown.')
  const parsed = parseJsonResponse(result)
  if (parsed) return parsed
  return { pitches: [], tips: [], dosAndDonts: { dos: [], donts: [] } }
}

export { generateElevatorPitch }
