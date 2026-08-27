import { useState, useRef, useEffect } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'
import useRateLimit from '../lib/useRateLimit'

const QUICK_ACTIONS = [
  { label: 'Review my resume', icon: '📄', prompt: 'Review my resume and suggest improvements for better job matching.' },
  { label: 'Interview tips', icon: '🎤', prompt: 'Give me interview tips for a fresher applying to tech companies.' },
  { label: 'Career advice', icon: '🧭', prompt: 'What career path should I consider based on my current skills?' },
  { label: 'Salary negotiation', icon: '💰', prompt: 'How do I negotiate my first salary offer as a fresher?' },
  { label: 'Skill roadmap', icon: '🗺️', prompt: 'Create a 3-month skill development roadmap for my target role.' },
  { label: 'Cover letter help', icon: '✉️', prompt: 'Help me write a cover letter for my next job application.' },
]

const TIPS = [
  'Ask about specific job roles, skills, or career paths',
  'Request resume feedback tailored to a specific company',
  'Get interview questions for a specific technology',
  'Learn which skills have the highest market demand',
  'Ask for a study plan for any technology',
]

export default function CareerAssistant({ user }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! I'm your AI Career Assistant. I can help you with resume review, interview prep, career advice, skill recommendations, and more. What would you like to work on?" }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const chatEnd = useRef(null)

  const { canCall, call, secondsLeft } = useRateLimit(10000) // 10s cooldown for chat prompts

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    if (!canCall) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Please wait ${secondsLeft}s before sending another message.` }])
      return
    }
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: msg }])
    
    call(async () => {
      setLoading(true)
      try {
        const res = await apiFetch('/api/career-assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: msg }),
        })
        setMessages(prev => [...prev, { role: 'assistant', content: res.reply || res.error || 'I could not process that request.' }])
      } catch {
        setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I could not connect. Make sure the backend is running and Groq/Gemini API keys are set.' }])
      }
      setLoading(false)
    })
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  return (
    <div style={{ maxWidth: 700, display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
      <div style={{ ...css.pageHeader, borderLeft: `3px solid ${C.indigo}`, paddingLeft: 12, marginBottom: 20 }}>
        <div style={{ fontSize: 9, fontWeight: 700, color: C.indigo, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>PREPARE &gt; Assistant</div>
        <h1 style={css.pageTitle}>🤖 Career Assistant</h1>
        <p style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>AI-powered guidance for your job search</p>
      </div>

      {/* Chat area */}
      <div style={{ flex: 1, overflow: 'auto', ...css.card, padding: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, padding: 16, overflow: 'auto', minHeight: 300 }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', marginBottom: 12 }}>
              <div style={{
                maxWidth: '80%', padding: '10px 14px', borderRadius: 10,
                fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap',
                background: msg.role === 'user' ? C.teal : C.paper,
                color: msg.role === 'user' ? 'white' : C.ink,
                border: msg.role === 'user' ? 'none' : `1px solid ${C.border}`,
              }}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 12 }}>
              <div style={{ padding: '10px 14px', borderRadius: 10, background: C.paper, border: `1px solid ${C.border}`, fontSize: 12, color: C.subtle }}>
                <span style={{ animation: 'pulse 1.5s infinite' }}>Thinking...</span>
              </div>
            </div>
          )}
          <div ref={chatEnd} />
        </div>

        {/* Quick actions (show only at start) */}
        {messages.length <= 1 && (
          <div style={{ padding: '12px 16px', borderTop: `1px solid ${C.borderLight}`, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {QUICK_ACTIONS.map((action, i) => (
              <button key={i} onClick={() => sendMessage(action.prompt)}
                style={{ padding: '6px 12px', borderRadius: 16, border: `1px solid ${C.border}`, background: 'white', fontSize: 11, fontWeight: 500, color: C.muted, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, transition: 'all 0.15s' }}
                onMouseEnter={e => { e.target.style.borderColor = C.teal; e.target.style.color = C.teal }}
                onMouseLeave={e => { e.target.style.borderColor = C.border; e.target.style.color = C.muted }}>
                {action.icon} {action.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <textarea
          value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown}
          placeholder="Ask anything about your career..."
          rows={1}
          style={{ flex: 1, padding: '10px 14px', border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 13, color: C.ink, resize: 'none', outline: 'none', fontFamily: font.body, minHeight: 40, maxHeight: 100 }}
        />
        <button onClick={() => sendMessage()} disabled={loading || !input.trim() || !canCall}
          className={`btn-primary ${!canCall ? 'btn-cooldown' : ''}`}
          style={{ padding: '10px 20px', borderRadius: 8, border: 'none', fontSize: 13, fontWeight: 600 }}>
          Send
          {!canCall && <span className="rate-badge">⏳ {secondsLeft}s</span>}
        </button>
      </div>

      <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
        {TIPS.map((tip, i) => (
          <span key={i} style={{ fontSize: 10, color: C.subtle, padding: '2px 6px', background: C.paper, borderRadius: 3, border: `1px solid ${C.borderLight}` }}>💡 {tip}</span>
        ))}
      </div>
    </div>
  )
}
