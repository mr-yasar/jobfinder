import { useState } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'
import useRateLimit from '../lib/useRateLimit'

export default function MockInterview() {
  const [role, setRole] = useState('')
  const [skills, setSkills] = useState('')
  const [experience, setExperience] = useState('junior')
  const [questions, setQuestions] = useState([])
  const [currentQ, setCurrentQ] = useState(0)
  const [answer, setAnswer] = useState('')
  const [evaluation, setEvaluation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [started, setStarted] = useState(false)
  const [error, setError] = useState('')

  const { canCall: canStart, call: callStart, secondsLeft: startSeconds } = useRateLimit(30000)
  const { canCall: canEval, call: callEval, secondsLeft: evalSeconds } = useRateLimit(15000)

  const startInterview = () => {
    if (!role) return
    callStart(async () => {
      setLoading(true)
      setError('')
      try {
        const data = await apiFetch('/api/mock-interview/questions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role, skills: skills.split(',').map(s => s.trim()).filter(Boolean), experience }),
        })
        setQuestions(data.questions || [])
        setCurrentQ(0)
        setStarted(true)
      } catch (err) {
        setError(err.message || 'Failed to generate questions')
      }
      setLoading(false)
    })
  }

  const submitAnswer = () => {
    if (!answer) return
    callEval(async () => {
      setLoading(true)
      setError('')
      try {
        const data = await apiFetch('/api/mock-interview/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: questions[currentQ]?.question, answer, role }),
        })
        setEvaluation(data)
      } catch (err) {
        setError(err.message || 'Failed to evaluate answer')
      }
      setLoading(false)
    })
  }

  const nextQuestion = () => {
    setCurrentQ(currentQ + 1)
    setAnswer('')
    setEvaluation(null)
  }

  if (!started) {
    return (
      <div style={{ maxWidth: 500, animation: 'fadeInUp 400ms ease-out' }}>
        <div style={{ ...css.pageHeader, borderLeft: `3px solid ${C.indigo}`, paddingLeft: 12, marginBottom: 24 }}>
          <div style={{ fontSize: 9, fontWeight: 700, color: C.indigo, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>PREPARE &gt; Interview</div>
          <h1 style={css.pageTitle}>🎙️ AI Mock Interview</h1>
          <p style={css.pageSubtitle}>Practice with AI-generated questions tailored to your role</p>
        </div>
        <div style={css.card}>
          <div style={{ marginBottom: 14 }}>
            <label style={css.formLabel}>Target Role</label>
            <input value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Frontend Developer" style={css.input} />
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={css.formLabel}>Your Skills (comma separated)</label>
            <input value={skills} onChange={e => setSkills(e.target.value)} placeholder="e.g. React, JavaScript, CSS" style={css.input} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={css.formLabel}>Experience Level</label>
            <select value={experience} onChange={e => setExperience(e.target.value)} style={css.input}>
              <option value="fresher">Fresher (0-1 yr)</option>
              <option value="junior">Junior (1-3 yr)</option>
              <option value="mid">Mid (3-5 yr)</option>
              <option value="senior">Senior (5+ yr)</option>
            </select>
          </div>
          {error && <div style={{ padding: '10px 14px', borderRadius: 6, background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: 12, marginBottom: 14 }}>{error}</div>}
          <button 
            onClick={startInterview} 
            disabled={loading || !role || !canStart} 
            className={`btn-primary ${!canStart ? 'btn-cooldown' : ''}`}
            style={{ width: '100%' }}
          >
            {loading ? 'Generating Questions...' : 'Start Interview'}
            {!canStart && <span className="rate-badge">⏳ {startSeconds}s</span>}
          </button>
        </div>
      </div>
    )
  }

  const q = questions[currentQ]
  if (!q) return <div style={css.card}><p>No questions generated. Try again.</p></div>

  return (
    <div style={{ maxWidth: 650, animation: 'fadeInUp 400ms ease-out' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 style={css.pageTitle}>Mock Interview</h1>
          <p style={css.pageSubtitle}>Question {currentQ + 1} of {questions.length}</p>
        </div>
        <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ ...css.monoValue, fontSize: 14, fontWeight: 700, color: '#2563EB' }}>{Math.round(((currentQ) / questions.length) * 100)}%</span>
        </div>
      </div>
      <div style={{ height: 4, borderRadius: 2, background: '#E2E8F0', marginBottom: 20 }}>
        <div style={{ height: '100%', width: `${((currentQ) / questions.length) * 100}%`, borderRadius: 2, background: '#2563EB', transition: 'width 0.3s' }} />
      </div>
      <div style={{ ...css.card, marginBottom: 16, borderLeft: '3px solid #2563EB' }}>
        <div style={{ ...css.flexRow(8), marginBottom: 8 }}>
          <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 4, background: '#EFF6FF', color: '#2563EB' }}>{q.category}</span>
          <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 4, background: '#F1F5F9', color: '#64748B' }}>{q.difficulty}</span>
        </div>
        <p style={{ fontSize: 15, fontWeight: 600, color: '#0F172A', lineHeight: 1.5 }}>{q.question}</p>
      </div>
      {!evaluation ? (
        <div style={css.card}>
          <textarea value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Type your answer..." style={css.input} />
          <button 
            onClick={submitAnswer} 
            disabled={loading || !answer || !canEval} 
            className={`btn-primary ${!canEval ? 'btn-cooldown' : ''}`} 
            style={{ width: '100%', marginTop: 12 }}
          >
            {loading ? 'Evaluating...' : 'Submit Answer'}
            {!canEval && <span className="rate-badge">⏳ {evalSeconds}s</span>}
          </button>
        </div>
      ) : (
        <div style={css.card}>
          <div style={{ ...css.flexRow(12), marginBottom: 12 }}>
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: evaluation.score >= 70 ? '#ECFDF5' : evaluation.score >= 40 ? '#FEF3C7' : '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontFamily: font.display, fontSize: 18, fontWeight: 700, color: evaluation.score >= 70 ? '#059669' : evaluation.score >= 40 ? '#D97706' : '#DC2626' }}>{evaluation.score}</span>
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>Score: {evaluation.score}/100</div>
              <div style={{ fontSize: 11, color: '#64748B' }}>{evaluation.feedback}</div>
            </div>
          </div>
          {evaluation.strengths?.length > 0 && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#059669', marginBottom: 4 }}>Strengths</div>
              {evaluation.strengths.map((s, i) => <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 2 }}>✓ {s}</div>)}
            </div>
          )}
          {evaluation.improvements?.length > 0 && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#D97706', marginBottom: 4 }}>Improvements</div>
              {evaluation.improvements.map((s, i) => <div key={i} style={{ fontSize: 12, color: '#64748B', marginBottom: 2 }}>→ {s}</div>)}
            </div>
          )}
          {evaluation.modelAnswer && (
            <div style={{ padding: '10px 14px', borderRadius: 6, background: '#F8FAFC', border: '1px solid #E2E8F0', marginTop: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#2563EB', marginBottom: 4 }}>Model Answer</div>
              <div style={{ fontSize: 12, color: '#64748B', lineHeight: 1.5 }}>{evaluation.modelAnswer}</div>
            </div>
          )}
          <button onClick={nextQuestion} className="btn-primary" style={{ ...css.btn.primary, width: '100%', marginTop: 12 }}>
            {currentQ < questions.length - 1 ? 'Next Question →' : 'Finish Interview'}
          </button>
        </div>
      )}
    </div>
  )
}
