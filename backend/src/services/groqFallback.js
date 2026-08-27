import { createHash } from 'crypto'
import { runWithConcurrencyLimit } from '../lib/concurrency.js'

const SYSTEM_INSTRUCTION_JSON = 'Return valid JSON only. No markdown, no explanation, no code fences.'

function sleep(ms) { return new Promise(r => setTimeout(r, ms)) }

// In-flight deduplication: if an identical request is already processing,
// new callers wait for the same Promise instead of sending a second AI call.
// Key = SHA-256(systemInstruction + '\x00' + prompt + '\x00' + model)
// Excluded from: cover letter generation (deduplicate: false)
const inFlight = new Map()

function requestHash(prompt, systemInstruction, model) {
  return createHash('sha256')
    .update(`${systemInstruction || ''}\x00${prompt}\x00${model || 'allam-2-7b'}`)
    .digest('hex')
}


async function generateWithGroq(prompt, systemInstruction, options = {}) {
  const { deduplicate = true, model = 'allam-2-7b' } = options
  const hash = requestHash(prompt, systemInstruction, model)

  // Return existing in-flight promise for identical requests (unless opted out)
  if (deduplicate && inFlight.has(hash)) {
    return inFlight.get(hash)
  }

  const work = runWithConcurrencyLimit(async () => {
    const {
      temperature = 0.2,
      maxTokens = 2000,
      model = 'allam-2-7b',
      retries = 2,
    } = options

    // Sanitize prompt to minimize token usage (collapses whitespace, trims)
    const sanitize = (text) => text
      ? text.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/[ \t]{2,}/g, ' ').trim()
      : text
    const cleanPrompt = sanitize(prompt)
    const cleanSystem = sanitize(systemInstruction)

    const groqKey = process.env.GROQ_API_KEY
    if (groqKey) {
      for (let attempt = 0; attempt <= retries; attempt++) {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 15000)
        try {
          const messages = []
          if (cleanSystem) messages.push({ role: 'system', content: cleanSystem })
          messages.push({ role: 'user', content: cleanPrompt })

          const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${groqKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ model, messages, max_tokens: maxTokens, temperature }),
            signal: controller.signal,
          })
          const data = await r.json()
          if (data.error) {
            const isRateLimit = data.error.message?.includes('Rate limit')
            if (isRateLimit && attempt < retries) {
              const waitMs = (attempt + 1) * 1000 // Reduced wait delay to avoid retry storms
              console.log(`Groq rate limited, retrying in ${waitMs}ms (attempt ${attempt + 1}/${retries})`)
              await sleep(waitMs)
              continue
            }
            console.error('Groq API error:', data.error.message || data.error)
          }
          let content = data.choices?.[0]?.message?.content || ''
          if (content) {
            content = content.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim()
            return content
          }
          break
        } catch (err) {
          console.error('Groq fetch error:', err.message)
          // Fallback immediately if timeout/aborted to avoid waiting on subsequent retries
          break
        } finally {
          clearTimeout(timeoutId)
        }
      }
    }

    const geminiKey = process.env.GEMINI_API_KEY
    if (geminiKey) {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 15000)
      try {
        const fullPrompt = cleanSystem ? `${cleanSystem}\n\n${cleanPrompt}` : cleanPrompt
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: fullPrompt }] }] }),
          signal: controller.signal,
        })
        const data = await r.json()
        if (data.error) {
          console.error('Gemini API error:', data.error.message || data.error)
        }
        let content = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
        if (content) {
          content = content.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim()
          return content
        }
      } catch (err) {
        console.error('Gemini fetch error:', err.message)
      } finally {
        clearTimeout(timeoutId)
      }
    }

    // Mistral fallback
    const mistralKey = process.env.MISTRAL_API_KEY
    if (mistralKey) {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 15000)
      try {
        const fullPrompt = cleanSystem ? `${cleanSystem}\n\n${cleanPrompt}` : cleanPrompt
        const r = await fetch('https://api.mistral.ai/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${mistralKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: 'mistral-large-latest', messages: [{ role: 'user', content: fullPrompt }], temperature: 0.2, max_tokens: 2000 }),
          signal: controller.signal,
        })
        const data = await r.json()
        if (data.error) {
          console.error('Mistral API error:', data.error.message || data.error)
        }
        let content = data.choices?.[0]?.message?.content || ''
        if (content) {
          content = content.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim()
          return content
        }
      } catch (err) {
        console.error('Mistral fetch error:', err.message)
      } finally {
        clearTimeout(timeoutId)
      }
    }

    return ''
  })

  if (deduplicate) {
    inFlight.set(hash, work)
    work.finally(() => inFlight.delete(hash))
  }
  return work
}

function parseJsonResponse(text, fallback = null) {
  if (!text) return fallback
  try {
    return JSON.parse(text)
  } catch {
    const match = text.match(/\{[\s\S]*\}/)
    if (match) {
      try { return JSON.parse(match[0]) } catch {}
    }
    const arrMatch = text.match(/\[[\s\S]*\]/)
    if (arrMatch) {
      try { return JSON.parse(arrMatch[0]) } catch {}
    }
    return fallback
  }
}

export { generateWithGroq, parseJsonResponse, SYSTEM_INSTRUCTION_JSON }