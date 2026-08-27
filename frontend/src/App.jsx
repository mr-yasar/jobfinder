import React, { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './lib/AuthContext'
import { ToastProvider } from './components/Toast'
import { setAccessToken } from './lib/api'
import Layout from './components/Layout'
import ErrorBoundary from './components/ErrorBoundary'
import PublicLayout from './components/PublicLayout'
import { C, font } from './lib/theme'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Jobs = lazy(() => import('./pages/Jobs'))
const Profile = lazy(() => import('./pages/Profile'))
const DailyPlan = lazy(() => import('./pages/DailyPlan'))
const JDAnalyzer = lazy(() => import('./pages/JDAnalyzer'))
const Tracker = lazy(() => import('./pages/Tracker'))
const Compare = lazy(() => import('./pages/Compare'))
const Settings = lazy(() => import('./pages/Settings'))
const About = lazy(() => import('./pages/About'))
const Landing = lazy(() => import('./pages/Landing'))
const CareerAssistant = lazy(() => import('./pages/CareerAssistant'))
const ResumeBuilder = lazy(() => import('./pages/ResumeBuilder'))
const ATSScoreChecker = lazy(() => import('./pages/ATSScoreChecker'))
const CoverLetter = lazy(() => import('./pages/CoverLetter'))
const TailorResume = lazy(() => import('./pages/TailorResume'))
const PremiumComparison = lazy(() => import('./pages/PremiumComparison'))
const MockInterview = lazy(() => import('./pages/MockInterview'))
const LinkedInScore = lazy(() => import('./pages/LinkedInScore'))
const SalaryBenchmark = lazy(() => import('./pages/SalaryBenchmark'))
const ResumeQuality = lazy(() => import('./pages/ResumeQuality'))
const Certifications = lazy(() => import('./pages/Certifications'))
const ElevatorPitch = lazy(() => import('./pages/ElevatorPitch'))
const ResumeRoast = lazy(() => import('./pages/ResumeRoast'))
const JobAlertDigest = lazy(() => import('./pages/JobAlertDigest'))
const CareerProgress = lazy(() => import('./pages/CareerProgress'))
const NetworkingTracker = lazy(() => import('./pages/NetworkingTracker'))
const KanbanTracker = lazy(() => import('./pages/KanbanTracker'))
const CompanyResearch = lazy(() => import('./pages/CompanyResearch'))
const AICopilot = lazy(() => import('./pages/AICopilot'))
const FollowUpReminders = lazy(() => import('./pages/FollowUpReminders'))
const ThankYouNote = lazy(() => import('./pages/ThankYouNote'))
const SkillsTrending = lazy(() => import('./pages/SkillsTrending'))
const WeeklyReport = lazy(() => import('./pages/WeeklyReport'))
const LinkedInOutreach = lazy(() => import('./pages/LinkedInOutreach'))
const NotFound = lazy(() => import('./pages/NotFound'))
const SignIn = lazy(() => import('./pages/SignIn'))
const SignUp = lazy(() => import('./pages/SignUp'))

function LoadingScreen() {
  const [showColdStart, setShowColdStart] = React.useState(false)
  React.useEffect(() => {
    const t = setTimeout(() => setShowColdStart(true), 5000)
    return () => clearTimeout(t)
  }, [])
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: C.paper, gap: 16 }}>
      <div style={{ width: 40, height: 40, border: `3px solid ${C.border}`, borderTopColor: C.teal, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <div style={{ fontSize: 13, color: C.muted, fontFamily: font.mono }}>Loading...</div>
      {showColdStart && (
        <div style={{ maxWidth: 320, textAlign: 'center', padding: '12px 16px', background: C.amberLight, border: `1px solid ${C.amber}30`, borderRadius: 8, animation: 'fadeInUp 400ms ease-out' }}>
          <div style={{ fontSize: 12, color: C.amber, fontWeight: 600, marginBottom: 4 }}>⏳ Server is waking up</div>
          <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.5 }}>This may take up to 30 seconds on the first load. The server is starting from sleep mode.</div>
        </div>
      )}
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
        <Suspense fallback={<LoadingScreen />}>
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
          <Route path="/career-assistant" element={<CareerAssistant user={appUser} />} />
          <Route path="/resume-builder" element={<ResumeBuilder user={appUser} />} />
          <Route path="/ats-checker" element={<ATSScoreChecker user={appUser} />} />
          <Route path="/cover-letter" element={<CoverLetter user={appUser} />} />
          <Route path="/tailor-resume" element={<TailorResume user={appUser} />} />
          <Route path="/premium" element={<PremiumComparison user={appUser} />} />
          <Route path="/mock-interview" element={<MockInterview user={appUser} />} />
          <Route path="/linkedin-score" element={<LinkedInScore user={appUser} />} />
          <Route path="/salary-benchmark" element={<SalaryBenchmark user={appUser} />} />
          <Route path="/resume-quality" element={<ResumeQuality user={appUser} />} />
          <Route path="/certifications" element={<Certifications user={appUser} />} />
          <Route path="/elevator-pitch" element={<ElevatorPitch user={appUser} />} />
          <Route path="/resume-roast" element={<ResumeRoast user={appUser} />} />
          <Route path="/job-alerts" element={<JobAlertDigest user={appUser} />} />
          <Route path="/career-progress" element={<CareerProgress user={appUser} />} />
          <Route path="/networking" element={<NetworkingTracker user={appUser} />} />
          <Route path="/kanban" element={<KanbanTracker user={appUser} />} />
          <Route path="/company-research" element={<CompanyResearch user={appUser} />} />
          <Route path="/ai-copilot" element={<AICopilot user={appUser} />} />
          <Route path="/follow-up" element={<FollowUpReminders user={appUser} />} />
          <Route path="/thank-you" element={<ThankYouNote user={appUser} />} />
          <Route path="/skills-trending" element={<SkillsTrending user={appUser} />} />
          <Route path="/weekly-report" element={<WeeklyReport user={appUser} />} />
          <Route path="/linkedin-outreach" element={<LinkedInOutreach user={appUser} />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </ErrorBoundary>
    </Layout>
  )
}

function PublicRoutes() {
  return (
    <PublicLayout>
      <ErrorBoundary>
        <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </ErrorBoundary>
    </PublicLayout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <AppRouter />
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  )
}

function AppRouter() {
  const { user, loading } = useAuth()

  if (loading) return <LoadingScreen />

  return user ? <AuthenticatedRoutes /> : <PublicRoutes />
}
