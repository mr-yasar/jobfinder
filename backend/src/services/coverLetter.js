async function generateCoverLetter({ name, targetRole, skills, experience, location, education, jobTitle, company, jdText }) {
  const context = [
    `Applicant: ${name || 'A candidate'}`,
    targetRole ? `Target role: ${targetRole}` : '',
    skills?.length ? `Skills: ${skills.join(', ')}` : '',
    experience ? `Experience: ${experience}` : '',
    location ? `Location: ${location}` : '',
    education ? `Education: ${education}` : '',
    `Applying for: ${jobTitle} at ${company}`,
    jdText ? `Job description excerpt: ${jdText.substring(0, 800)}` : '',
  ].filter(Boolean).join('\n')

  const prompt = `Write a professional cover letter for this job application. Be concise (250-350 words), specific, and impactful.

${context}

Rules:
- Professional tone, not generic
- Mention specific skills relevant to the role
- Show enthusiasm for ${company}
- Highlight relevant experience/projects
- End with a clear call to action
- No generic phrases like "I am writing to express my interest"
- Start with a strong opening line

Return the cover letter as plain text, properly formatted with paragraphs.`

  let letter = ''
  try {
    const groqKey = process.env.GROQ_API_KEY
    if (groqKey) {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${groqKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 800, temperature: 0.7,
        }),
      })
      const data = await r.json()
      letter = data.choices?.[0]?.message?.content || ''
    }
  } catch (err) {
    console.error('Groq cover letter error:', err)
  }

  if (!letter) {
    try {
      const geminiKey = process.env.GEMINI_API_KEY
      if (geminiKey) {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        })
        const data = await r.json()
        letter = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
      }
    } catch (err) {
      console.error('Gemini cover letter error:', err)
    }
  }

  if (!letter) {
    letter = `Dear Hiring Manager,

I am excited to apply for the ${jobTitle} position at ${company}. With my background in ${targetRole || 'software development'} and hands-on experience with ${skills?.slice(0, 3).join(', ') || 'relevant technologies'}, I am confident in my ability to contribute meaningfully to your team.

${experience ? `My experience includes ${experience}, which has equipped me with strong problem-solving and technical skills.` : 'As a fresher, I bring a fresh perspective and a strong eagerness to learn and contribute.'}

I am particularly drawn to ${company}'s work in this space and would welcome the opportunity to bring my skills in ${skills?.slice(0, 4).join(', ') || 'software development'} to your team. I am a quick learner, detail-oriented, and passionate about building quality products.

Thank you for considering my application. I look forward to the opportunity to discuss how I can contribute to your team's success.

Sincerely,
${name || 'Applicant'}`
  }

  return { letter: letter.trim() }
}

export { generateCoverLetter }
