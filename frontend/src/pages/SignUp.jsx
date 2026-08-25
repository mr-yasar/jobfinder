import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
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
    if (password !== confirm) {
      setError('Passwords do not match')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    setLoading(true)
    try {
      await signUp(email, password)
      setSuccess(true)
    } catch (err) {
      setError(err.message || 'Failed to create account')
    }
    setLoading(false)
  }

  if (success) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.paper, padding: 20 }}>
        <div style={{ width: '100%', maxWidth: 380, textAlign: 'center' }}>
          <div style={{ ...css.card, padding: '40px 24px' }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: C.tealLight, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <span style={{ fontSize: 24 }}>✓</span>
            </div>
            <h2 style={{ fontFamily: font.display, fontSize: 18, fontWeight: 700, color: C.ink, marginBottom: 8 }}>Account created</h2>
            <p style={{ fontSize: 13, color: C.muted, marginBottom: 20 }}>You can now sign in with your email and password.</p>
            <Link to="/signin" style={{ ...css.btn.primary, display: 'inline-block', textDecoration: 'none', padding: '11px 28px' }}>Go to sign in</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.paper, padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 380 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: `linear-gradient(135deg, ${C.teal}, #0A837E)`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 4px 16px rgba(15,107,102,0.2)' }}>
            <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 22, color: 'white' }}>J</span>
          </div>
          <h1 style={{ fontFamily: font.display, fontSize: 22, fontWeight: 700, color: C.ink, letterSpacing: '-0.02em', marginBottom: 4 }}>Create your account</h1>
          <p style={{ fontSize: 13, color: C.muted }}>Start making smarter job decisions today</p>
        </div>

        <form onSubmit={handleSubmit} style={{ ...css.card, padding: '24px 24px 20px' }}>
          {error && (
            <div style={{ padding: '10px 14px', borderRadius: 6, background: C.rustLight, color: C.rust, fontSize: 12, fontWeight: 500, marginBottom: 16, border: `1px solid ${C.rust}20` }}>
              {error}
            </div>
          )}

          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.ink, marginBottom: 5 }}>Email</label>
            <input
              type="email" required value={email} onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={css.input}
              autoFocus
            />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.ink, marginBottom: 5 }}>Password</label>
            <input
              type="password" required value={password} onChange={e => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              style={css.input}
              minLength={6}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.ink, marginBottom: 5 }}>Confirm password</label>
            <input
              type="password" required value={confirm} onChange={e => setConfirm(e.target.value)}
              placeholder="Re-enter your password"
              style={css.input}
              minLength={6}
            />
          </div>

          <button type="submit" disabled={loading} style={{ ...css.btn.primary, width: '100%', padding: '11px 20px', opacity: loading ? 0.7 : 1, cursor: loading ? 'wait' : 'pointer' }}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>

          <div style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: C.muted }}>
            Already have an account?{' '}
            <Link to="/signin" style={{ color: C.teal, fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
          </div>
        </form>
      </div>
    </div>
  )
}
