import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { supabase } from '../lib/supabase'
import { C, font, css } from '../lib/theme'

export default function SignUp() {
  const { signUp } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password !== confirm) { setError('Passwords do not match'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      await signUp(email, password)
      setSuccess(true)
    } catch (err) {
      setError(err.message || 'Failed to create account')
    }
    setLoading(false)
  }

  const handleGoogleSignUp = async () => {
    setError('')
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin },
      })
      if (error) setError(error.message)
    } catch (err) {
      setError('Google sign-up failed. Make sure Google OAuth is configured in Supabase.')
    }
  }

  if (success) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F8FAFC', padding: 20, animation: 'scaleIn 300ms ease-out' }}>
        <div style={{ width: '100%', maxWidth: 400, textAlign: 'center' }}>
          <div style={{ ...css.card, padding: '48px 32px' }}>
            <div style={{ width: 64, height: 64, borderRadius: 16, background: 'linear-gradient(135deg, #ECFDF5, #D1FAE5)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', animation: 'popIn 500ms ease-out' }}>
              <span style={{ fontSize: 28 }}>✓</span>
            </div>
            <h2 style={{ fontFamily: font.display, fontSize: 20, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>Account created</h2>
            <p style={{ fontSize: 13, color: '#64748B', marginBottom: 24, lineHeight: 1.5 }}>You can now sign in with your email and password.</p>
            <Link to="/signin" className="btn-primary" style={{ display: 'inline-block', textDecoration: 'none', padding: '12px 32px', fontSize: 14 }}>Go to sign in</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#F8FAFC', animation: 'fadeIn 300ms ease-out' }}>
      {/* Left panel — branding */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', background: 'linear-gradient(165deg, #ECFDF5, #D1FAE5)' }}>
        <div className="hero-dot-grid" style={{ opacity: 0.15 }} />
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: 40, maxWidth: 400 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: 'linear-gradient(135deg, #059669, #047857)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', boxShadow: '0 8px 24px rgba(5,150,105,0.25)', animation: 'popIn 600ms ease-out' }}>
            <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 26, color: 'white' }}>J</span>
          </div>
          <h2 style={{ fontFamily: font.display, fontSize: 24, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.02em', marginBottom: 8, animation: 'fadeInUp 500ms ease-out 100ms both' }}>Start making smarter decisions</h2>
          <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.6, animation: 'fadeInUp 500ms ease-out 200ms both' }}>
            Join thousands of freshers who use AI-powered insights to find the right jobs.
          </p>
          <div style={{ display: 'flex', gap: 24, justifyContent: 'center', marginTop: 28, animation: 'fadeInUp 500ms ease-out 300ms both' }}>
            {['✓ Free forever', '✓ No credit card', '✓ 253+ jobs'].map((f, i) => (
              <div key={i} style={{ fontSize: 11, color: '#059669', fontWeight: 600, background: 'rgba(5,150,105,0.06)', padding: '6px 12px', borderRadius: 8 }}>{f}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div style={{ width: 440, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, background: 'white', borderLeft: '1px solid #E2E8F0' }}>
        <div style={{ width: '100%', maxWidth: 340, animation: 'slideInRight 400ms ease-out' }}>
          <div style={{ marginBottom: 28 }}>
            <h1 style={{ fontFamily: font.display, fontSize: 22, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.02em', marginBottom: 4 }}>Create account</h1>
            <p style={{ fontSize: 13, color: '#64748B' }}>Start making smarter job decisions today</p>
          </div>

          <form onSubmit={handleSubmit}>
            {error && (
              <div style={{ padding: '10px 14px', borderRadius: 8, background: '#FEF2F2', color: '#DC2626', fontSize: 12, fontWeight: 500, marginBottom: 16, border: '1px solid #FECACA', animation: 'scaleIn 200ms ease-out' }}>
                {error}
              </div>
            )}

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 6 }}>Email</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoFocus
                style={{ width: '100%', padding: '11px 14px', border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 14, fontFamily: font.body, color: '#0F172A', background: '#FAFBFC', outline: 'none', transition: 'all 200ms ease' }} />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 6 }}>Password</label>
              <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 6 characters" minLength={6}
                style={{ width: '100%', padding: '11px 14px', border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 14, fontFamily: font.body, color: '#0F172A', background: '#FAFBFC', outline: 'none', transition: 'all 200ms ease' }} />
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#0F172A', marginBottom: 6 }}>Confirm password</label>
              <input type="password" required value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Re-enter your password" minLength={6}
                style={{ width: '100%', padding: '11px 14px', border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 14, fontFamily: font.body, color: '#0F172A', background: '#FAFBFC', outline: 'none', transition: 'all 200ms ease' }} />
            </div>

            <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '12px 20px', fontSize: 14, opacity: loading ? 0.7 : 1, cursor: loading ? 'wait' : 'pointer' }}>
              {loading ? 'Creating account...' : 'Create account'}
            </button>

            <div style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: '#64748B' }}>
              Already have an account?{' '}
              <Link to="/signin" style={{ color: '#2563EB', fontWeight: 600, textDecoration: 'none', transition: 'color 150ms' }}
                onMouseEnter={e => e.target.style.color = '#1D4ED8'}
                onMouseLeave={e => e.target.style.color = '#2563EB'}>Sign in</Link>
            </div>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0' }}>
            <div style={{ flex: 1, height: 1, background: '#E2E8F0' }} />
            <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500 }}>or</span>
            <div style={{ flex: 1, height: 1, background: '#E2E8F0' }} />
          </div>

          <button onClick={handleGoogleSignUp} className="btn-ghost" style={{ width: '100%', padding: '11px 16px', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, border: '1px solid #E2E8F0' }}>
            <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Sign up with Google
          </button>
        </div>
      </div>
    </div>
  )
}
