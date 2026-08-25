import { useState, useEffect, useMemo } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch } from '../lib/api'
import FitDial from '../components/FitDial'
import AutocompleteInput from '../components/AutocompleteInput'

const SOURCES = ['All', 'Arbeitnow', 'RemoteOK', 'Greenhouse', 'Lever', 'MNC Careers']
const MNC_COMPANIES = ['Google', 'Microsoft', 'Amazon', 'Apple', 'Meta', 'Samsung', 'IBM', 'Oracle', 'Adobe', 'SAP', 'Cisco', 'VMware', 'Intel', 'NVIDIA', 'Uber', 'Atlassian', 'Salesforce', 'PayPal', 'Flipkart', 'Swiggy', 'Zomato', 'Razorpay', 'Freshworks', 'Deloitte', 'Accenture', 'Wipro', 'TCS', 'HCL', 'Infosys', 'Cognizant', 'Capgemini', 'LTIMindtree', 'Persistent Systems', 'Tech Mahindra', 'Mindtree', 'Sonata Software', 'Cyient', 'Mphasis', 'Hexaware', 'Birlasoft']
const WORK_MODES = ['All', 'Remote', 'Hybrid', 'On-site']
const EXPERIENCE_LEVELS = ['All', 'Entry (0-1yr)', 'Junior (1-3yr)', 'Mid (3-5yr)', 'Senior (5+yr)']
const SALARY_RANGES = [
  { label: 'All', min: 0, max: Infinity },
  { label: '3+ LPA', min: 3, max: Infinity },
  { label: '5+ LPA', min: 5, max: Infinity },
  { label: '8+ LPA', min: 8, max: Infinity },
  { label: '10+ LPA', min: 10, max: Infinity },
  { label: '15+ LPA', min: 15, max: Infinity },
]

export default function Jobs({ user }) {
  const [jobs, setJobs] = useState([])
  const [profile, setProfile] = useState(null)
  const [source, setSource] = useState('All')
  const [companyFilter, setCompanyFilter] = useState('All')
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState('score')
  const [expandedJob, setExpandedJob] = useState(null)
  const [savingJob, setSavingJob] = useState(null)
  const [workModeFilter, setWorkModeFilter] = useState('All')
  const [expFilter, setExpFilter] = useState('All')
  const [salaryFilter, setSalaryFilter] = useState(0)
  const [bookmarks, setBookmarks] = useState(new Set())
  const [bookmarking, setBookmarking] = useState(null)

  useEffect(() => {
    Promise.all([
      apiFetch(`/api/profile`).catch(() => null),
      apiFetch('/api/jobs?limit=150').catch(() => []),
      apiFetch('/api/bookmarks').catch(() => []),
    ]).then(([p, j, bm]) => {
      setProfile(p && p.id ? p : null)
      setJobs(Array.isArray(j) ? j : [])
      if (Array.isArray(bm)) setBookmarks(new Set(bm.map(b => b.job_id)))
      setLoading(false)
    })
  }, [])

  const calcFit = (job) => {
    if (!profile) return { score: 0, matched: [], missing: (job.required_skills || []).slice(0, 4), total: (job.required_skills || []).length }
    const uS = (profile.skills || []).map(s => s.toLowerCase())
    const jS = (job.required_skills || []).map(s => s.toLowerCase())
    const matched = []; const missing = []
    jS.forEach(s => { (uS.some(u => u.includes(s) || s.includes(u)) ? matched : missing).push(s) })
    const rM = jS.length > 0 ? (matched.length / jS.length) * 100 : 50
    return { score: Math.round(rM), matched, missing, total: jS.length }
  }

  const filtered = jobs.filter(j => {
    if (source !== 'All' && j.source !== source) return false
    if (companyFilter !== 'All' && j.company !== companyFilter) return false
    if (workModeFilter !== 'All') {
      const jm = (j.work_mode || '').toLowerCase()
      if (workModeFilter === 'Remote' && !jm.includes('remote') && !jm.includes('any')) return false
      if (workModeFilter === 'Hybrid' && !jm.includes('hybrid') && !jm.includes('any')) return false
      if (workModeFilter === 'On-site' && !jm.includes('on-site') && !jm.includes('onsite') && !jm.includes('any')) return false
    }
    if (expFilter !== 'All') {
      const je = j.min_experience || 0
      if (expFilter === 'Entry (0-1yr)' && je > 1) return false
      if (expFilter === 'Junior (1-3yr)' && (je < 1 || je > 3)) return false
      if (expFilter === 'Mid (3-5yr)' && (je < 3 || je > 5)) return false
      if (expFilter === 'Senior (5+yr)' && je < 5) return false
    }
    if (salaryFilter > 0) {
      const maxSal = j.salary_max || 0
      if (maxSal < salaryFilter && maxSal > 0) return false
      if (maxSal === 0 && j.salary_min < salaryFilter) return false
    }
    if (q) {
      const s = q.toLowerCase()
      return j.title?.toLowerCase().includes(s) || j.company?.toLowerCase().includes(s) || j.location?.toLowerCase().includes(s) || (j.required_skills || []).some(sk => sk.toLowerCase().includes(s))
    }
    return true
  }).map(j => ({ ...j, fit: calcFit(j) }))
    .sort((a, b) => sortBy === 'score' ? b.fit.score - a.fit.score : (a.title || '').localeCompare(b.title || ''))

  const dl = (score) => {
    if (score >= 75) return { text: 'APPLY NOW', bg: C.teal }
    if (score >= 55) return { text: 'IMPROVE', bg: C.amber }
    if (score >= 35) return { text: 'IF FLEXIBLE', bg: C.indigo }
    return { text: 'LOW', bg: C.rust }
  }

  const searchSuggestions = useMemo(() => {
    const titles = [...new Set(jobs.map(j => j.title).filter(Boolean))]
    const companies = [...new Set(jobs.map(j => j.company).filter(Boolean))]
    const locations = [...new Set(jobs.map(j => j.location).filter(Boolean))]
    const skills = [...new Set(jobs.flatMap(j => j.required_skills || []).filter(Boolean))]
    return [...titles, ...companies, ...locations, ...skills]
  }, [jobs])

  const saveToTracker = async (job) => {
    setSavingJob(job.id)
    await apiFetch('/api/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        job_id: job.source_id || String(job.id),
        job_title: job.title,
        company: job.company,
        location: job.location,
        url: job.url,
        status: 'saved',
        salary_min: job.salary_min,
        salary_max: job.salary_max,
        salary_currency: job.salary_currency || 'LPA',
        required_skills: job.required_skills || [],
      }),
    }).catch(() => {})
    setSavingJob(null)
  }

  const toggleBookmark = async (job) => {
    const jobId = job.source_id || String(job.id)
    setBookmarking(job.id)
    const isBookmarked = bookmarks.has(jobId)
    if (isBookmarked) {
      await apiFetch(`/api/bookmarks/${encodeURIComponent(jobId)}`, { method: 'DELETE' }).catch(() => {})
      setBookmarks(prev => { const n = new Set(prev); n.delete(jobId); return n })
    } else {
      await apiFetch('/api/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job_id: jobId, job_title: job.title, company: job.company, location: job.location, url: job.url, salary_min: job.salary_min, salary_max: job.salary_max, salary_currency: job.salary_currency, required_skills: job.required_skills, source: job.source }),
      }).catch(() => {})
      setBookmarks(prev => new Set([...prev, jobId]))
    }
    setBookmarking(null)
  }

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <div style={{ width: 32, height: 32, border: `3px solid ${C.border}`, borderTopColor: C.teal, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  )

  const hasActiveFilters = workModeFilter !== 'All' || expFilter !== 'All' || salaryFilter > 0

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: font.display, fontSize: 28, fontWeight: 700, color: C.ink, letterSpacing: '-0.02em' }}>Jobs</h1>
        <p style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>{filtered.length} of {jobs.length} jobs{profile ? ' · sorted by fit score' : ''}</p>
      </div>

      {/* Filters Row 1 */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <AutocompleteInput
          value={q} onChange={setQ}
          suggestions={searchSuggestions}
          placeholder="Search title, company, location, or skill..."
          icon="🔍"
          style={{ width: 320, flexShrink: 0 }}
        />
        <div style={{ display: 'flex', gap: 4 }}>
          {SOURCES.map(s => (
            <button key={s} onClick={() => { setSource(s); setCompanyFilter('All') }}
              style={{ padding: '6px 14px', borderRadius: 5, fontSize: 12, fontWeight: 600, border: '1px solid', cursor: 'pointer',
                borderColor: source === s ? C.teal : C.border, background: source === s ? C.teal : 'white', color: source === s ? 'white' : C.muted,
              }}>{s}</button>
          ))}
        </div>
        {source === 'MNC Careers' && (
          <select value={companyFilter} onChange={e => setCompanyFilter(e.target.value)}
            style={{ padding: '6px 12px', borderRadius: 5, fontSize: 12, fontWeight: 600, border: `1px solid ${C.border}`, background: 'white', color: C.ink, cursor: 'pointer' }}>
            <option value="All">All Companies</option>
            {MNC_COMPANIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        )}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
          <button onClick={() => setSortBy('score')} style={{ padding: '6px 12px', borderRadius: 5, fontSize: 11, fontWeight: 600, border: '1px solid', cursor: 'pointer',
            borderColor: sortBy === 'score' ? C.indigo : C.border, background: sortBy === 'score' ? C.indigo : 'white', color: sortBy === 'score' ? 'white' : C.muted }}>By score</button>
          <button onClick={() => setSortBy('name')} style={{ padding: '6px 12px', borderRadius: 5, fontSize: 11, fontWeight: 600, border: '1px solid', cursor: 'pointer',
            borderColor: sortBy === 'name' ? C.indigo : C.border, background: sortBy === 'name' ? C.indigo : 'white', color: sortBy === 'name' ? 'white' : C.muted }}>A–Z</button>
        </div>
      </div>

      {/* Filters Row 2: advanced */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: 10, fontWeight: 700, color: C.subtle, letterSpacing: '0.06em' }}>FILTERS</span>
        <select value={workModeFilter} onChange={e => setWorkModeFilter(e.target.value)}
          style={{ padding: '5px 10px', borderRadius: 5, fontSize: 11, fontWeight: 600, border: `1px solid ${C.border}`, background: 'white', color: workModeFilter !== 'All' ? C.teal : C.muted, cursor: 'pointer' }}>
          {WORK_MODES.map(m => <option key={m} value={m}>{m === 'All' ? 'Work Mode' : m}</option>)}
        </select>
        <select value={expFilter} onChange={e => setExpFilter(e.target.value)}
          style={{ padding: '5px 10px', borderRadius: 5, fontSize: 11, fontWeight: 600, border: `1px solid ${C.border}`, background: 'white', color: expFilter !== 'All' ? C.teal : C.muted, cursor: 'pointer' }}>
          {EXPERIENCE_LEVELS.map(e => <option key={e} value={e}>{e === 'All' ? 'Experience' : e}</option>)}
        </select>
        <select value={salaryFilter} onChange={e => setSalaryFilter(Number(e.target.value))}
          style={{ padding: '5px 10px', borderRadius: 5, fontSize: 11, fontWeight: 600, border: `1px solid ${C.border}`, background: 'white', color: salaryFilter > 0 ? C.teal : C.muted, cursor: 'pointer' }}>
          {SALARY_RANGES.map((s, i) => <option key={i} value={s.min}>{s.label}</option>)}
        </select>
        {hasActiveFilters && (
          <button onClick={() => { setWorkModeFilter('All'); setExpFilter('All'); setSalaryFilter(0) }}
            style={{ padding: '5px 10px', borderRadius: 5, fontSize: 11, fontWeight: 600, border: `1px solid ${C.rust}`, background: C.rustLight, color: C.rust, cursor: 'pointer' }}>
            Clear filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div style={{ ...css.card, textAlign: 'center', padding: '48px 20px' }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: C.ink, marginBottom: 6 }}>
            {jobs.length === 0 ? 'No jobs loaded yet' : 'No jobs match your filters'}
          </div>
          <div style={{ fontSize: 13, color: C.muted }}>
            {jobs.length === 0
              ? 'Jobs sync automatically from multiple sources. Check back in a moment or try the sync endpoint.'
              : 'Try different filters or search terms.'}
          </div>
        </div>
      ) : (
        <div style={{ ...css.card, padding: 0, overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '36px 52px 1fr 130px 100px 1fr 72px', gap: 0, padding: '10px 16px', background: '#F8F9FA', borderBottom: `2px solid ${C.border}` }}>
            {['', 'FIT', 'JOB', 'COMPANY', 'SALARY', 'SKILLS', 'TIER'].map(h => (
              <div key={h} style={{ fontSize: 10, fontWeight: 700, color: C.subtle, letterSpacing: '0.08em' }}>{h}</div>
            ))}
          </div>

          {filtered.map((job, i) => {
            const label = dl(job.fit.score)
            const tier = job.company_tier === 'super_dream' ? C.superDream : job.company_tier === 'dream' ? C.dream : C.elite
            const tierLabel = job.tier_label || 'Elite'
            const isExpanded = expandedJob === job.id
            const jobId = job.source_id || String(job.id)
            const isBookmarked = bookmarks.has(jobId)
            return (
              <div key={job.id}>
                <div onClick={() => setExpandedJob(isExpanded ? null : job.id)}
                  style={{ display: 'grid', gridTemplateColumns: '36px 52px 1fr 130px 100px 1fr 72px', gap: 0, padding: '10px 16px', borderBottom: `1px solid ${C.borderLight}`, alignItems: 'center', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <button onClick={(e) => { e.stopPropagation(); toggleBookmark(job) }} disabled={bookmarking === job.id}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, padding: 2, opacity: bookmarking === job.id ? 0.4 : 1, transition: 'transform 0.15s', transform: isBookmarked ? 'scale(1.15)' : 'scale(1)' }}>
                      {isBookmarked ? '★' : '☆'}
                    </button>
                  </div>
                  <div><FitDial score={job.fit.score} size={42} showDisclaimer={true} /></div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: C.ink, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {job.url ? <a href={job.url} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} style={{ color: C.ink, textDecoration: 'none' }}>{job.title}</a> : job.title}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                      <span style={{ fontFamily: font.mono, fontSize: 9, padding: '1px 5px', borderRadius: 3, background: label.bg + '18', color: label.bg, fontWeight: 700 }}>{label.text}</span>
                      {job.location && <span style={{ fontSize: 9, color: C.subtle }}>{job.location}</span>}
                      {job.outdated && <span style={{ fontSize: 8, padding: '1px 4px', borderRadius: 3, background: C.amberLight, color: C.amber, fontFamily: font.mono, fontWeight: 700 }}>may be outdated</span>}
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: C.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{job.company}</div>
                  <div style={{ fontFamily: font.mono, fontSize: 11, fontWeight: 600, color: C.ink }}>
                    {job.salary_min > 0 ? `${job.salary_min}–${job.salary_max} LPA` : '—'}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                    {job.fit.matched.slice(0, 2).map(sk => <span key={sk} style={{ fontSize: 9, fontWeight: 600, padding: '1px 5px', borderRadius: 3, background: C.tealLight, color: C.teal, fontFamily: font.mono }}>{sk}</span>)}
                    {job.fit.missing.slice(0, 2).map(sk => <span key={sk} style={{ fontSize: 9, fontWeight: 600, padding: '1px 5px', borderRadius: 3, background: C.rustLight, color: C.rust, fontFamily: font.mono }}>{sk}</span>)}
                    {job.fit.total === 0 && <span style={{ fontSize: 9, color: C.subtle, fontStyle: 'italic' }}>no skills</span>}
                  </div>
                  <div>
                    <span style={{ fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 3, background: tier.bg, color: tier.fg, letterSpacing: '0.03em' }}>{tierLabel}</span>
                  </div>
                </div>

                {isExpanded && (
                  <div style={{ padding: '14px 16px 14px 88px', background: '#F9FAFB', borderBottom: `1px solid ${C.borderLight}` }}>
                    {job.description && <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.6, marginBottom: 10, maxHeight: 80, overflow: 'hidden' }}>{job.description.substring(0, 300)}...</div>}
                    <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                      {job.fit.total > 0 && (
                        <div>
                          <div style={{ fontSize: 10, fontWeight: 700, color: C.subtle, marginBottom: 4 }}>SKILL MATCH: {Math.round((job.fit.matched.length / Math.max(job.fit.total, 1)) * 100)}%</div>
                          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                            {job.fit.matched.map(sk => <span key={sk} style={{ fontSize: 10, padding: '2px 6px', borderRadius: 3, background: C.tealLight, color: C.teal, fontFamily: font.mono }}>✓ {sk}</span>)}
                            {job.fit.missing.map(sk => <span key={sk} style={{ fontSize: 10, padding: '2px 6px', borderRadius: 3, background: C.rustLight, color: C.rust, fontFamily: font.mono }}>✗ {sk}</span>)}
                          </div>
                          <div style={{ marginTop: 8, padding: '8px 12px', borderRadius: 4, background: label.bg + '10', borderLeft: `3px solid ${label.bg}` }}>
                            <div style={{ fontSize: 10, fontWeight: 700, color: label.bg, marginBottom: 2 }}>
                              {job.fit.score >= 75 ? 'WHY APPLY' : job.fit.score >= 55 ? 'WHY IMPROVE FIRST' : job.fit.score >= 35 ? 'WHY CONSIDER' : 'WHY LOW PRIORITY'}
                            </div>
                            <div style={{ fontSize: 11, color: C.muted }}>
                              {job.fit.score >= 75 && `Strong match — you have ${job.fit.matched.length} of ${job.fit.total} required skills. ${job.salary_min > 0 ? `Salary range ${job.salary_min}-${job.salary_max} LPA.` : ''}`}
                              {job.fit.score >= 55 && job.fit.score < 75 && `Good foundation with ${job.fit.matched.length}/${job.fit.total} skills matched. Focus on: ${job.fit.missing.slice(0, 2).join(', ')}.`}
                              {job.fit.score >= 35 && job.fit.score < 55 && `Partial match — you have ${job.fit.matched.length}/${job.fit.total} skills. Missing key skills: ${job.fit.missing.slice(0, 3).join(', ')}.`}
                              {job.fit.score < 35 && `Low overlap — only ${job.fit.matched.length}/${job.fit.total} skills matched. Consider building more experience first.`}
                            </div>
                          </div>
                        </div>
                      )}
                      <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'center' }}>
                        <button onClick={(e) => { e.stopPropagation(); saveToTracker(job) }} disabled={savingJob === job.id}
                          style={{ fontSize: 11, padding: '5px 10px', borderRadius: 4, fontWeight: 600, border: `1px solid ${C.teal}`, background: C.teal, color: 'white', cursor: 'pointer', opacity: savingJob === job.id ? 0.5 : 1 }}>
                          {savingJob === job.id ? 'Saving...' : 'Save to Tracker'}
                        </button>
                        {job.url && <a href={job.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, fontWeight: 600, color: C.teal, textDecoration: 'none' }}>View posting →</a>}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
