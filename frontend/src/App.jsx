import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './lib/AuthContext'
import { setAccessToken } from './lib/api'
import Layout from './components/Layout'
import ErrorBoundary from './components/ErrorBoundary'
import Dashboard from './pages/Dashboard'
import Jobs from './pages/Jobs'
import Profile from './pages/Profile'
import DailyPlan from './pages/DailyPlan'
import JDAnalyzer from './pages/JDAnalyzer'
import Tracker from './pages/Tracker'
import Compare from './pages/Compare'
import Settings from './pages/Settings'
import About from './pages/About'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import { C, font } from './lib/theme'

function LoadingScreen() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: C.paper, gap: 16 }}>
      <div style={{ width: 40, height: 40, border: `3px solid ${C.border}`, borderTopColor: C.teal, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <div style={{ fontSize: 13, color: C.muted, fontFamily: font.mono }}>Loading...</div>
    </div>
  )
}

function AuthenticatedRoutes() {
  const { user, accessToken } = useAuth()
  const appUser = { id: user.id, email: user.email }

  useEffect(() => { setAccessToken(accessToken) }, [accessToken])

  return (
    <Layout user={appUser}>
      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<Dashboard user={appUser} />} />
          <Route path="/jobs" element={<Jobs user={appUser} />} />
          <Route path="/tracker" element={<Tracker user={appUser} />} />
          <Route path="/compare" element={<Compare user={appUser} />} />
          <Route path="/profile" element={<Profile user={appUser} />} />
          <Route path="/daily-plan" element={<DailyPlan user={appUser} />} />
          <Route path="/jd-analyzer" element={<JDAnalyzer user={appUser} />} />
          <Route path="/settings" element={<Settings user={appUser} />} />
          <Route path="/about" element={<About user={appUser} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ErrorBoundary>
    </Layout>
  )
}

function PublicRoutes() {
  return (
    <Routes>
      <Route path="/signin" element={<SignIn />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="*" element={<Navigate to="/signin" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </AuthProvider>
  )
}

function AppRouter() {
  const { user, loading } = useAuth()

  if (loading) return <LoadingScreen />

  return user ? <AuthenticatedRoutes /> : <PublicRoutes />
}
