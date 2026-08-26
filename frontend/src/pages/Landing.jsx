import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { C, font, css } from '../lib/theme'
import { useAuth } from '../lib/AuthContext'

function AnimatedCounter({ value, suffix = '' }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold: 0.3 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) return
    const num = parseInt(value) || 0
    const duration = 1200
    const start = performance.now()
    const animate = (now) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(num * eased))
      if (progress < 1) requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }, [visible, value])

  return <span ref={ref}>{count}{suffix}</span>
}

function FeatureCard({ icon, title, desc, color, delay = 0 }) {
  return (
    <div style={{
      ...css.card, padding: '28px 22px', textAlign: 'center',
      transition: 'all 300ms cubic-bezier(0.4,0,0.2,1)', cursor: 'default',
      borderTop: `3px solid ${color}`,
      animation: `fadeInUp 500ms cubic-bezier(0.4,0,0.2,1) ${delay}ms both`,
    }}
      className="card-hover">
      <div style={{ fontSize: 32, marginBottom: 14, filter: 'saturate(0.9)' }}>{icon}</div>
      <div style={{ fontFamily: font.display, fontSize: 15, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>{title}</div>
      <div style={{ fontSize: 12.5, color: '#64748B', lineHeight: 1.6 }}>{desc}</div>
    </div>
  )
}

function HowItWorks({ step, title, desc, delay = 0 }) {
  return (
    <div style={{ textAlign: 'center', flex: 1, animation: `fadeInUp 500ms ease-out ${delay}ms both` }}>
      <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg, #EFF6FF, #DBEAFE)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', border: '2px solid #BFDBFE', transition: 'all 300ms ease' }}
        className="card-hover">
        <span style={{ fontFamily: font.mono, fontSize: 18, fontWeight: 700, color: '#2563EB' }}>{step}</span>
      </div>
      <div style={{ fontFamily: font.display, fontSize: 15, fontWeight: 700, color: '#0F172A', marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 12.5, color: '#64748B', lineHeight: 1.6, maxWidth: 260, margin: '0 auto' }}>{desc}</div>
    </div>
  )
}

function Testimonial({ name, role, quote, delay = 0 }) {
  return (
    <div style={{ ...css.card, padding: '24px 20px', position: 'relative', animation: `fadeInUp 500ms ease-out ${delay}ms both` }} className="card-hover">
      <div style={{ fontSize: 28, color: '#2563EB30', fontFamily: font.display, lineHeight: 1 }}>"</div>
      <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.65, marginBottom: 16, fontStyle: 'italic' }}>{quote}</p>
      <div style={{ ...css.flexRow(10) }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, #2563EB40, #7C3AED40)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 15, color: '#2563EB' }}>{name.charAt(0)}</span>
        </div>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>{name}</div>
          <div style={{ fontSize: 11, color: '#94A3B8' }}>{role}</div>
        </div>
      </div>
    </div>
  )
}

export default function Landing() {
  const { user } = useAuth()
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div style={{ animation: 'fadeIn 400ms ease-out' }}>
      {/* Hero */}
      <section className="hero-gradient" style={{ padding: '96px 28px 72px', position: 'relative' }}>
        <div className="hero-dot-grid" style={{ opacity: Math.max(0, 0.3 - scrollY * 0.001) }} />
        <div style={{ maxWidth: 720, margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', borderRadius: 24, background: 'rgba(37,99,235,0.06)', border: '1px solid rgba(37,99,235,0.12)', marginBottom: 24, animation: 'fadeInUp 600ms ease-out' }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#2563EB', animation: 'pulseGlow 2s ease-in-out infinite' }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: '#2563EB', fontFamily: font.mono, letterSpacing: '0.02em' }}>AI-Powered Job Matching</span>
          </div>

          <h1 style={{ fontFamily: font.display, fontSize: 48, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.03em', lineHeight: 1.08, marginBottom: 20, animation: 'fadeInUp 600ms ease-out 80ms both' }}>
            Stop applying everywhere.<br />
            <span style={{ background: 'linear-gradient(135deg, #2563EB, #7C3AED)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Start applying smart.</span>
          </h1>

          <p style={{ fontSize: 17, color: '#64748B', lineHeight: 1.65, marginBottom: 36, maxWidth: 560, margin: '0 auto 36px', animation: 'fadeInUp 600ms ease-out 160ms both' }}>
            JobFit AI analyzes your real skills against live job listings and tells you exactly which roles are worth your time — and why.
          </p>

          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', animation: 'fadeInUp 600ms ease-out 240ms both' }}>
            <Link to={user ? '/dashboard' : '/signup'} className="btn-primary" style={{ padding: '14px 32px', fontSize: 15, fontWeight: 700 }}>
              {user ? 'Go to Dashboard' : 'Get started free'}
            </Link>
            <Link to="/about" className="btn-secondary" style={{ padding: '14px 32px', fontSize: 15 }}>
              Learn more
            </Link>
          </div>

          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 20, fontSize: 11, color: '#94A3B8', animation: 'fadeIn 600ms ease-out 400ms both' }}>
            <span>No credit card required</span>
            <span>·</span>
            <span>100% free forever</span>
            <span>·</span>
            <span>253+ MNC jobs</span>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ padding: '48px 28px', background: 'white', borderBottom: '1px solid #E2E8F0' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 32 }}>
          {[
            { value: 253, suffix: '+', label: 'MNC Jobs' },
            { value: 32, suffix: '', label: 'Companies' },
            { value: 6, suffix: '-Factor', label: 'Fit Scoring' },
          ].map((stat, i) => (
            <div key={i} style={{ textAlign: 'center', animation: `fadeInUp 500ms ease-out ${i * 100}ms both` }}>
              <div style={{ fontFamily: font.display, fontSize: 36, fontWeight: 700, color: '#2563EB', letterSpacing: '-0.02em' }}>
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </div>
              <div style={{ fontSize: 13, color: '#64748B', marginTop: 4 }}>{stat.label}</div>
            </div>
          ))}
          <div style={{ textAlign: 'center', animation: `fadeInUp 500ms ease-out 300ms both` }}>
            <div style={{ fontFamily: font.display, fontSize: 36, fontWeight: 700, color: '#059669', letterSpacing: '-0.02em' }}>Free</div>
            <div style={{ fontSize: 13, color: '#64748B', marginTop: 4 }}>Forever</div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={{ padding: '72px 28px', background: '#F8FAFC' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 8, animation: 'fadeInUp 500ms ease-out' }}>How It Works</div>
            <h2 style={{ fontFamily: font.display, fontSize: 28, fontWeight: 700, color: '#0F172A', animation: 'fadeInUp 500ms ease-out 80ms both' }}>Three steps to your next role</h2>
          </div>
          <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start' }}>
            <HowItWorks step="1" title="Build your profile" desc="Add your skills, experience, and target role. Upload a resume to auto-fill." delay={100} />
            <div style={{ width: 1, background: 'linear-gradient(180deg, transparent, #E2E8F0, transparent)', alignSelf: 'center', height: 80, marginTop: 20 }} />
            <HowItWorks step="2" title="See your fit scores" desc="Every job gets a 6-factor score based on YOUR real skills — not keywords." delay={200} />
            <div style={{ width: 1, background: 'linear-gradient(180deg, transparent, #E2E8F0, transparent)', alignSelf: 'center', height: 80, marginTop: 20 }} />
            <HowItWorks step="3" title="Apply with confidence" desc="Know exactly which jobs to pursue, what to learn, and what to skip." delay={300} />
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '72px 28px', background: 'white' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 8, animation: 'fadeInUp 500ms ease-out' }}>Features</div>
            <h2 style={{ fontFamily: font.display, fontSize: 28, fontWeight: 700, color: '#0F172A', animation: 'fadeInUp 500ms ease-out 80ms both' }}>Everything you need to job search smarter</h2>
          </div>
          <div className="stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 18 }}>
            <FeatureCard icon="🎯" title="6-Factor Fit Score" desc="Skills, experience, projects, location, work mode, and salary — all weighted and scored." color="#2563EB" />
            <FeatureCard icon="📊" title="Readiness Score" desc="See how prepared you are overall, with breakdowns by factor." color="#7C3AED" />
            <FeatureCard icon="🔍" title="Multi-Source Jobs" desc="Aggregated from Arbeitnow, RemoteOK, Greenhouse, Lever, and 253+ MNC careers." color="#D97706" />
            <FeatureCard icon="💡" title="Skill Gap Analysis" desc="Ranked by real opportunity impact — learn what matters most first." color="#DC2626" />
            <FeatureCard icon="📋" title="JD Analyzer" desc="Paste any job description. Instantly see match %, missing skills, and advice." color="#2563EB" />
            <FeatureCard icon="📈" title="Score History" desc="Track your progress over time. See if your strategy is actually working." color="#7C3AED" />
            <FeatureCard icon="⭐" title="Bookmarks" desc="Save interesting jobs without creating a full tracker entry. Light and fast." color="#D97706" />
            <FeatureCard icon="🗓️" title="Daily Plan" desc="Time-aware actions based on how much time you have today." color="#DC2626" />
          </div>
        </div>
      </section>

      {/* Why Different */}
      <section style={{ padding: '72px 28px', background: '#F8FAFC' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 8, animation: 'fadeInUp 500ms ease-out' }}>Why JobFit AI</div>
          <h2 style={{ fontFamily: font.display, fontSize: 28, fontWeight: 700, color: '#0F172A', marginBottom: 36, animation: 'fadeInUp 500ms ease-out 80ms both' }}>Not another job board. A decision engine.</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, textAlign: 'left', animation: 'fadeInUp 500ms ease-out 160ms both' }}>
            {[
              ['Other platforms', 'JobFit AI'],
              ['Show every job to everyone', 'Score every job against YOUR skills'],
              ['Keyword-based matching', '6-factor weighted fit scoring'],
              ['Black-box recommendations', 'Explainable reasoning for every score'],
              ['Generic career advice', 'Skill gaps ranked by market impact'],
              ['No visibility into progress', 'Score history tracking over time'],
              ['Apply and hope', 'Know before you apply'],
            ].map(([left, right], i) => (
              <div key={i} style={{ display: 'contents' }}>
                <div style={{ padding: '12px 16px', borderRadius: 8, background: '#FEF2F2', fontSize: 12.5, color: '#DC2626', border: '1px solid #FECACA' }}>✗ {left}</div>
                <div style={{ padding: '12px 16px', borderRadius: 8, background: '#ECFDF5', fontSize: 12.5, color: '#059669', border: '1px solid #A7F3D0' }}>✓ {right}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: '72px 28px', background: '#F8FAFC' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 8, animation: 'fadeInUp 500ms ease-out' }}>Testimonials</div>
            <h2 style={{ fontFamily: font.display, fontSize: 28, fontWeight: 700, color: '#0F172A', animation: 'fadeInUp 500ms ease-out 80ms both' }}>What Our Users Say</h2>
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 8, fontStyle: 'italic' }}>Sample reviews — real testimonials coming soon</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
            <Testimonial name="Priya" role="Fresh Graduate, B.Tech CS" quote="I was applying to 100+ jobs blindly. JobFit AI showed me that only 12 of them actually matched my skills. I got interviews at 3 of those 12." delay={100} />
            <Testimonial name="Arjun" role="Career Switcher" quote="The skill gap analysis told me to learn React before applying to frontend roles. Best advice I ever got. Landed a role within 2 months." delay={200} />
            <Testimonial name="Meera" role="Final Year Student" quote="The daily plan feature is a game-changer. Instead of panicking, I had a clear checklist every morning. My readiness score went from 34% to 71%." delay={300} />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '80px 28px', background: 'linear-gradient(135deg, #2563EB, #1D4ED8, #1E40AF)', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.08) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(255,255,255,0.05) 0%, transparent 50%)' }} />
        <div style={{ maxWidth: 520, margin: '0 auto', position: 'relative', zIndex: 1, animation: 'fadeInUp 500ms ease-out' }}>
          <h2 style={{ fontFamily: font.display, fontSize: 32, fontWeight: 700, color: 'white', marginBottom: 14, letterSpacing: '-0.02em' }}>Ready to job search smarter?</h2>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.8)', marginBottom: 32, lineHeight: 1.6 }}>Join job seekers who stopped guessing and started deciding. Free forever.</p>
          <Link to={user ? '/dashboard' : '/signup'} style={{ display: 'inline-block', padding: '16px 40px', fontSize: 16, fontWeight: 700, background: 'white', color: '#2563EB', borderRadius: 10, boxShadow: '0 4px 24px rgba(0,0,0,0.15)', transition: 'all 250ms cubic-bezier(0.4,0,0.2,1)', textDecoration: 'none' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.2)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,0,0,0.15)' }}>
            {user ? 'Go to Dashboard' : 'Start for free'}
          </Link>
        </div>
      </section>
    </div>
  )
}
