import { C, font, css } from '../lib/theme'

const PLATFORMS = [
  {
    name: 'Kickresume',
    price: '$24/mo',
    features: ['AI Resume Writer', 'AI Cover Letter', 'ATS Checker', '40+ Templates', 'Personal Website'],
  },
  {
    name: 'JobCopilot',
    price: '$28/mo',
    features: ['Auto-Apply Bot', 'Resume Tailoring', 'Mock Interviews', 'Hiring Manager Emails', 'Kanban Dashboard'],
  },
  {
    name: 'JobRight.ai',
    price: '$40/mo',
    features: ['Unlimited CV Tailoring', 'Autofill Applications', 'Insider Connections', 'Career Coach', 'Early Alerts'],
  },
  {
    name: 'Enhancv',
    price: '$25/mo',
    features: ['AI Content Suggestions', 'ATS Check', 'Unlimited Resumes', 'Resume Translation', 'Design Customization'],
  },
  {
    name: 'Resume.io',
    price: '$30/mo',
    features: ['AI Resume Writer', 'AI Cover Letter', '30+ Templates', 'Multi-format Export', 'Resume Analytics'],
  },
  {
    name: 'Novoresume',
    price: '$22/mo',
    features: ['AI Assistant', 'ATS Checker', 'Cover Letter Builder', 'Resume-Job Matcher', 'Multi-page Support'],
  },
]

const OUR_FEATURES = [
  { name: '6-Factor Fit Score', competitors: 'Basic match only', value: '$40/mo' },
  { name: 'AI Resume Tailoring', competitors: '$25-40/mo', value: '$40/mo' },
  { name: 'ATS Resume Checker', competitors: '$18-30/mo', value: '$30/mo' },
  { name: 'Cover Letter Builder', competitors: '$18-30/mo', value: '$30/mo' },
  { name: 'Application Tracker', competitors: '$22-40/mo', value: '$30/mo' },
  { name: 'Skill Gap Analysis', competitors: 'Not available', value: '$25/mo' },
  { name: 'Skill Simulator', competitors: 'Not available', value: '$25/mo' },
  { name: 'Alternative Career Paths', competitors: 'Not available', value: '$20/mo' },
  { name: 'Daily Action Planner', competitors: 'Not available', value: '$20/mo' },
  { name: 'Job Comparison', competitors: 'Not available', value: '$15/mo' },
  { name: 'Score History & Progress', competitors: '$30/mo (LinkedIn)', value: '$30/mo' },
  { name: 'AI Career Assistant', competitors: '$30-40/mo', value: '$40/mo' },
  { name: 'Resume Builder (3 templates)', competitors: '$8-25/mo', value: '$20/mo' },
  { name: 'Interview Prep', competitors: '$28-40/mo', value: '$30/mo' },
  { name: 'Outcome Learning', competitors: 'Not available', value: '$25/mo' },
  { name: '253+ MNC Jobs Database', competitors: 'Varies', value: '$20/mo' },
]

const totalSaved = '$470/mo'

export default function PremiumComparison() {
  return (
    <div style={{ maxWidth: 800 }}>
      <div style={{ marginBottom: 28, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', padding: '4px 12px', borderRadius: 20, background: C.tealLight, color: C.teal, fontSize: 11, fontWeight: 700, marginBottom: 12, letterSpacing: '0.05em' }}>100% FREE</div>
        <h1 style={{ fontFamily: font.display, fontSize: 28, fontWeight: 700, color: C.ink, letterSpacing: '-0.02em' }}>
          Everything Others Charge For — <span style={{ color: C.teal }}>Free Here</span>
        </h1>
        <p style={{ fontSize: 14, color: C.muted, marginTop: 8, maxWidth: 500, margin: '8px auto 0' }}>
          We built what premium platforms charge $20-40/month for. No catch, no hidden fees.
        </p>
      </div>

      {/* What others charge */}
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontFamily: font.display, fontSize: 16, fontWeight: 700, color: C.ink, marginBottom: 16 }}>What Others Charge Per Month</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
          {PLATFORMS.map(p => (
            <div key={p.name} style={{ ...css.card, padding: 16, border: `1px solid ${C.border}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontFamily: font.display, fontSize: 14, fontWeight: 700, color: C.ink }}>{p.name}</span>
                <span style={{ fontFamily: font.mono, fontSize: 13, fontWeight: 700, color: C.rust }}>{p.price}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {p.features.map((f, i) => (
                  <div key={i} style={{ fontSize: 11, color: C.muted, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ color: C.subtle, fontSize: 8 }}>●</span> {f}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Our features vs price */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontFamily: font.display, fontSize: 16, fontWeight: 700, color: C.ink }}>What You Get Here — Free</h2>
          <div style={{ padding: '6px 14px', borderRadius: 6, background: C.tealLight, border: `1px solid ${C.teal}30` }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: C.teal }}>You save {totalSaved}</span>
          </div>
        </div>
        <div style={{ ...css.card, padding: 0, overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 100px 80px', padding: '10px 16px', background: C.paper, borderBottom: `1px solid ${C.border}`, fontSize: 10, fontWeight: 700, color: C.subtle, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            <span>Feature</span>
            <span>Others Charge</span>
            <span style={{ textAlign: 'right' }}>Est. Value</span>
            <span style={{ textAlign: 'center' }}>Status</span>
          </div>
          {OUR_FEATURES.map((f, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 100px 80px', padding: '10px 16px', borderBottom: i < OUR_FEATURES.length - 1 ? `1px solid ${C.borderLight}` : 'none', alignItems: 'center', transition: 'background 0.1s' }}
              onMouseEnter={e => e.currentTarget.style.background = '#FAFAF8'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <span style={{ fontSize: 13, fontWeight: 500, color: C.ink }}>{f.name}</span>
              <span style={{ fontSize: 12, color: C.rust, fontFamily: font.mono }}>{f.competitors}</span>
              <span style={{ fontSize: 12, color: C.subtle, fontFamily: font.mono, textAlign: 'right' }}>{f.value}</span>
              <span style={{ textAlign: 'center' }}>
                <span style={{ display: 'inline-flex', width: 20, height: 20, borderRadius: 4, background: C.tealLight, alignItems: 'center', justifyContent: 'center', fontSize: 11, color: C.teal, fontWeight: 700 }}>✓</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{ ...css.card, textAlign: 'center', padding: 32, background: `linear-gradient(135deg, ${C.tealLight}, ${C.indigoLight})`, border: `1px solid ${C.teal}30` }}>
        <div style={{ fontFamily: font.display, fontSize: 20, fontWeight: 700, color: C.ink, marginBottom: 8 }}>
          No credit card. No trial. Just free.
        </div>
        <div style={{ fontSize: 13, color: C.muted, marginBottom: 16 }}>
          All features available immediately. Start making smarter job decisions today.
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
          <a href="/profile" style={{ ...css.btn.primary, textDecoration: 'none', display: 'inline-block' }}>Set up your profile</a>
          <a href="/jobs" style={{ ...css.btn.secondary, textDecoration: 'none', display: 'inline-block' }}>Browse jobs</a>
        </div>
      </div>
    </div>
  )
}
