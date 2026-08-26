import { handleDemoLogin } from '../services/demoLogin.js'

export default function authRoutes(app, { supabase, rateLimit }) {
  const DEMO_ENABLED = process.env.ENABLE_DEMO_LOGIN === 'true'

  app.post('/api/auth/signup', rateLimit(300000, 5), async (req, res) => {
    try {
      const { email, password } = req.body
      if (!email || !password) return res.status(400).json({ error: 'Email and password required' })
      if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' })
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) return res.status(400).json({ error: error.message })
      res.json({ user: data.user, session: data.session })
    } catch (err) {
      console.error('Signup error:', err)
      res.status(500).json({ error: 'Signup failed' })
    }
  })

  app.post('/api/auth/signin', rateLimit(300000, 10), async (req, res) => {
    try {
      const { email, password } = req.body
      if (!email || !password) return res.status(400).json({ error: 'Email and password required' })
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) return res.status(401).json({ error: error.message })
      res.json({ user: data.user, session: data.session })
    } catch (err) {
      console.error('Signin error:', err)
      res.status(500).json({ error: 'Signin failed' })
    }
  })

  app.get('/api/auth/demo-status', (req, res) => {
    res.json({ enabled: DEMO_ENABLED })
  })

  app.post('/api/auth/demo-login', rateLimit(300000, 10), async (req, res) => {
    if (!DEMO_ENABLED) return res.status(403).json({ error: 'Demo login is not enabled.' })
    try {
      const result = await handleDemoLogin()
      res.json(result)
    } catch (err) {
      console.error('Demo login error:', err)
      res.status(500).json({ error: 'Demo login failed' })
    }
  })

  app.post('/api/auth/forgot-password', rateLimit(300000, 3), async (req, res) => {
    try {
      const { email } = req.body
      if (!email) return res.status(400).json({ error: 'Email required' })
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${req.headers.origin || 'http://localhost:5173'}/signin`,
      })
      if (error) throw error
      res.json({ ok: true, message: 'If this email is registered, you will receive a password reset link.' })
    } catch (err) {
      res.json({ ok: true, message: 'If this email is registered, you will receive a password reset link.' })
    }
  })
}
