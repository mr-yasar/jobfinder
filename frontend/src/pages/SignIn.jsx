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
    async function checkDemo() {
      try {
        const d = await (await fetch('/api/auth/demo-status')).json()
        setDemoEnabled(d.enabled === true)
      } catch (err) {
        console.error('Demo status error:', err)
      }
    }
    checkDemo()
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

  const handleGoogleLogin = async () => {
    setError('')
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin },
      })
      if (error) setError(error.message)
    } catch (err) {
      setError('Google sign-in failed. Make sure Google OAuth is configured in Supabase.')
    }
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
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to send reset email')
      setResetSent(true)
    } catch (err) {
      setError(err.message || 'Failed to send reset email')
    }
    setResetLoading(false)
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#F8FAFC', animation: 'fadeIn 300ms ease-out' }}>
      {/* Left panel — branding */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', background: 'linear-gradient(165deg, #EFF6FF, #DBEAFE)' }}>
        <div className="hero-dot-grid" style={{ opacity: 0.2 }} />
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: 40, maxWidth: 400 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', boxShadow: '0 8px 24px rgba(37,99,235,0.25)', animation: 'popIn 600ms ease-out' }}>
            <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 26, color: 'white' }}>J</span>
          </div>
          <h2 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.02em', marginBottom: 8, animation: 'fadeInUp 500ms ease-out 100ms both' }}>Welcome to JobFit AI</h2>
          <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.6, animation: 'fadeInUp 500ms ease-out 200ms both' }}>
            The world's best free job decision engine for freshers. Make smarter career decisions with AI-powered insights.
          </p>
          <div style={{ display: 'flex', gap: 24, justifyContent: 'center', marginTop: 28, animation: 'fadeInUp 500ms ease-out 300ms both' }}>
            {['🎯 6-Factor Scoring', '📊 Skill Analysis', '💡 AI Insights'].map((f, i) => (
              <div key={i} style={{ fontSize: 11, color: '#2563EB', fontWeight: 600, background: 'rgba(37,99,235,0.06)', padding: '6px 12px', borderRadius: 8 }}>{f}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div style={{ width: 440, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, background: 'white', borderLeft: '1px solid #E2E8F0' }}>
        <div style={{ width: '100%', maxWidth: 340, animation: 'slideInRight 400ms ease-out' }}>
          <div style={{ marginBottom: 28 }}>
            <h1 style={{ fontFamily: font.display, fontSize: 22, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.02em', marginBottom: 4 }}>Sign in</h1>
            <p style={{ fontSize: 13, color: '#64748B' }}>Enter your credentials to continue</p>
          </div>

          <form onSubmit={resetMode ? handleResetPassword : handleSubmit}>
            {error && (
              <div style={{ padding: '10px 14px', borderRadius: 8, background: '#FEF2F2', color: '#DC2626', fontSize: 12, fontWeight: 500, marginBottom: 16, border: '1px solid #FECACA', animation: 'scaleIn 200ms ease-out' }}>
                {error}
              </div>
            )}

            {resetMode && resetSent ? (
              <div style={{ padding: '16px', borderRadius: 8, background: '#EFF6FF', color: '#2563EB', fontSize: 13, fontWeight: 500, marginBottom: 16, border: '1px solid #BFDBFE', lineHeight: 1.5, animation: 'scaleIn 200ms ease-out' }}>
                If this email is registered, a password reset link has been sent. Check your inbox.
                <div style={{ marginTop: 10 }}>
                  <button type="button" onClick={() => { setResetMode(false); setResetSent(false) }} style={{ background: 'none', border: 'none', color: '#2563EB', fontWeight: 600, fontSize: 12, cursor: 'pointer', textDecoration: 'underline' }}>← Back to sign in</button>
                </div>
              </div>
            ) : (
              <>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 6 }}>Email</label>
                  <input
                    type="email" required value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    style={{ width: '100%', padding: '11px 14px', border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 14, fontFamily: font.body, color: '#0F172A', background: '#FAFBFC', outline: 'none', transition: 'all 200ms ease' }}
                    autoFocus
                  />
                </div>

                {!resetMode && (
                  <div style={{ marginBottom: 20 }}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 6 }}>Password</label>
                    <input
                      type="password" required value={password} onChange={e => setPassword(e.target.value)}
                      placeholder="Your password"
                      style={{ width: '100%', padding: '11px 14px', border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 14, fontFamily: font.body, color: '#0F172A', background: '#FAFBFC', outline: 'none', transition: 'all 200ms ease' }}
                      minLength={6}
                    />
                  </div>
                )}

                <button type="submit" disabled={loading || resetLoading} className="btn-primary" style={{ width: '100%', padding: '12px 20px', fontSize: 14, opacity: loading || resetLoading ? 0.7 : 1, cursor: loading || resetLoading ? 'wait' : 'pointer' }}>
                  {resetMode ? (resetLoading ? 'Sending...' : 'Send reset link') : (loading ? 'Signing in...' : 'Sign in')}
                </button>
              </>
            )}

            {!resetMode && (
              <div style={{ textAlign: 'right', marginTop: 10 }}>
                <button type="button" onClick={() => { setResetMode(true); setResetSent(false); setError('') }} style={{ background: 'none', border: 'none', color: '#94A3B8', fontSize: 12, cursor: 'pointer', textDecoration: 'underline', transition: 'color 150ms' }}
                  onMouseEnter={e => e.target.style.color = '#64748B'}
                  onMouseLeave={e => e.target.style.color = '#94A3B8'}>
                  Forgot password?
                </button>
              </div>
            )}

            <div style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: '#64748B' }}>
              Don't have an account?{' '}
              <Link to="/signup" style={{ color: '#2563EB', fontWeight: 600, textDecoration: 'none', transition: 'color 150ms' }}
                onMouseEnter={e => e.target.style.color = '#1D4ED8'}
                onMouseLeave={e => e.target.style.color = '#2563EB'}>Sign up</Link>
            </div>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0' }}>
            <div style={{ flex: 1, height: 1, background: '#E2E8F0' }} />
            <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500 }}>or</span>
            <div style={{ flex: 1, height: 1, background: '#E2E8F0' }} />
          </div>

          {/* Google */}
          <button onClick={handleGoogleLogin} className="btn-ghost" style={{ width: '100%', padding: '11px 16px', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, border: '1px solid #E2E8F0' }}>
            <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Sign in with Google
          </button>

          {/* Demo Login */}
          {demoEnabled && (
            <div style={{ marginTop: 20, padding: '16px', borderRadius: 10, border: '1px dashed #D97706', background: 'rgba(254,243,199,0.3)', animation: 'fadeInUp 400ms ease-out 200ms both' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ fontSize: 10, fontFamily: font.mono, fontWeight: 700, padding: '2px 8px', borderRadius: 4, background: '#D97706', color: 'white', letterSpacing: '0.06em' }}>DEV ONLY</span>
                <span style={{ fontSize: 12, color: '#D97706', fontWeight: 600 }}>Demo Mode</span>
              </div>
              <p style={{ fontSize: 11.5, color: '#64748B', marginBottom: 10, lineHeight: 1.5 }}>
                Jump in with a pre-seeded test account — no signup needed. Contains sample profile, applications, and job data.
              </p>
              <button onClick={handleDemoLogin} disabled={demoLoading}
                style={{ width: '100%', padding: '10px 16px', fontSize: 13, fontWeight: 600, color: '#D97706', background: 'rgba(254,243,199,0.5)', border: '1px solid #FDE68A', borderRadius: 8, cursor: demoLoading ? 'wait' : 'pointer', transition: 'all 200ms ease' }}
                onMouseEnter={e => { if (!demoLoading) { e.currentTarget.style.background = 'rgba(254,243,199,0.8)'; e.currentTarget.style.transform = 'translateY(-1px)' } }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(254,243,199,0.5)'; e.currentTarget.style.transform = 'translateY(0)' }}>
                {demoLoading ? 'Entering demo...' : 'Enter as MR.TRUSTK'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
