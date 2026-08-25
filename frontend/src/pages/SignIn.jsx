import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { supabase } from '../lib/supabase'
import { C, font, css } from '../lib/theme'

export default function SignIn() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [demoEnabled, setDemoEnabled] = useState(false)
  const [demoLoading, setDemoLoading] = useState(false)
  const [resetMode, setResetMode] = useState(false)
  const [resetSent, setResetSent] = useState(false)
  const [resetLoading, setResetLoading] = useState(false)

  useEffect(() => {
    fetch('/api/auth/demo-status')
      .then(r => r.json())
      .then(d => setDemoEnabled(d.enabled === true))
      .catch(() => {})
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signIn(email, password)
    } catch (err) {
      setError(err.message || 'Invalid email or password')
    }
    setLoading(false)
  }

  const handleDemoLogin = async () => {
    setError('')
    setDemoLoading(true)
    try {
      const res = await fetch('/api/auth/demo-login', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Demo login failed')

      const { error: sessionError } = await supabase.auth.setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      })
      if (sessionError) throw sessionError
      window.location.href = '/'
    } catch (err) {
      setError(err.message || 'Demo login failed')
    }
    setDemoLoading(false)
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()
    setResetLoading(true); setError('')
    try {
      await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      setResetSent(true)
    } catch {
      setResetSent(true)
    }
    setResetLoading(false)
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.paper, padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 380 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: `linear-gradient(135deg, ${C.teal}, #0A837E)`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 4px 16px rgba(15,107,102,0.2)' }}>
            <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 22, color: 'white' }}>J</span>
          </div>
          <h1 style={{ fontFamily: font.display, fontSize: 22, fontWeight: 700, color: C.ink, letterSpacing: '-0.02em', marginBottom: 4 }}>Welcome back</h1>
          <p style={{ fontSize: 13, color: C.muted }}>Sign in to your JobFit AI account</p>
        </div>

        <form onSubmit={resetMode ? handleResetPassword : handleSubmit} style={{ ...css.card, padding: '24px 24px 20px' }}>
          {error && (
            <div style={{ padding: '10px 14px', borderRadius: 6, background: C.rustLight, color: C.rust, fontSize: 12, fontWeight: 500, marginBottom: 16, border: `1px solid ${C.rust}20` }}>
              {error}
            </div>
          )}

          {resetMode && resetSent ? (
            <div style={{ padding: '16px', borderRadius: 6, background: C.tealLight, color: C.teal, fontSize: 13, fontWeight: 500, marginBottom: 16, border: `1px solid ${C.teal}25`, lineHeight: 1.5 }}>
              If this email is registered, a password reset link has been sent. Check your inbox.
              <div style={{ marginTop: 10 }}>
                <button type="button" onClick={() => { setResetMode(false); setResetSent(false) }} style={{ background: 'none', border: 'none', color: C.teal, fontWeight: 600, fontSize: 12, cursor: 'pointer', textDecoration: 'underline' }}>← Back to sign in</button>
              </div>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.ink, marginBottom: 5 }}>Email</label>
                <input
                  type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  style={css.input}
                  autoFocus
                />
              </div>

              {!resetMode && (
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.ink, marginBottom: 5 }}>Password</label>
                  <input
                    type="password" required value={password} onChange={e => setPassword(e.target.value)}
                    placeholder="Your password"
                    style={css.input}
                    minLength={6}
                  />
                </div>
              )}

              <button type="submit" disabled={loading || resetLoading} style={{ ...css.btn.primary, width: '100%', padding: '11px 20px', opacity: loading || resetLoading ? 0.7 : 1, cursor: loading || resetLoading ? 'wait' : 'pointer' }}>
                {resetMode ? (resetLoading ? 'Sending...' : 'Send reset link') : (loading ? 'Signing in...' : 'Sign in')}
              </button>
            </>
          )}

          {!resetMode && (
            <div style={{ textAlign: 'center', marginTop: 12 }}>
              <button type="button" onClick={() => { setResetMode(true); setResetSent(false); setError('') }} style={{ background: 'none', border: 'none', color: C.muted, fontSize: 12, cursor: 'pointer', textDecoration: 'underline' }}>
                Forgot password?
              </button>
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: C.muted }}>
            Don't have an account?{' '}
            <Link to="/signup" style={{ color: C.teal, fontWeight: 600, textDecoration: 'none' }}>Sign up</Link>
          </div>
        </form>

        {/* ============================================================
            DEMO LOGIN — FOR DEVELOPMENT TESTING ONLY
            Demo login (MR.TRUSTK) is for development testing only.
            Set ENABLE_DEMO_LOGIN=false before any real deployment,
            and remove this feature entirely once all modules are
            complete and real user testing begins.
            ============================================================ */}
        {demoEnabled && (
          <div style={{ marginTop: 20, ...css.card, border: `1px dashed ${C.amber}`, background: C.amberLight + '40' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <span style={{ fontSize: 10, fontFamily: font.mono, fontWeight: 700, padding: '2px 6px', borderRadius: 3, background: C.amber, color: 'white', letterSpacing: '0.06em' }}>DEV ONLY</span>
              <span style={{ fontSize: 11, color: C.amber, fontWeight: 600 }}>Demo Mode</span>
            </div>
            <p style={{ fontSize: 11, color: C.muted, marginBottom: 10, lineHeight: 1.5 }}>
              Jump in with a pre-seeded test account (MR.TRUSTK) — no signup needed. Contains sample profile, applications, and job data.
            </p>
            <button onClick={handleDemoLogin} disabled={demoLoading}
              style={{ width: '100%', padding: '10px 16px', borderRadius: 6, border: `1px solid ${C.amber}`, background: 'white', color: C.amber, fontSize: 13, fontWeight: 600, cursor: demoLoading ? 'wait' : 'pointer', opacity: demoLoading ? 0.7 : 1, fontFamily: font.body, transition: 'all 0.1s' }}
              onMouseEnter={e => { if (!demoLoading) { e.target.style.background = C.amber; e.target.style.color = 'white' } }}
              onMouseLeave={e => { e.target.style.background = 'white'; e.target.style.color = C.amber }}>
              {demoLoading ? 'Entering demo...' : 'Enter as MR.TRUSTK'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
