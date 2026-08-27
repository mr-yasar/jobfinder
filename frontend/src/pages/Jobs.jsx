import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { C, font, css } from '../lib/theme'
import { apiFetch, safeUrl } from '../lib/api'

import FitDial from '../components/FitDial'
import AutocompleteInput from '../components/AutocompleteInput'
import { SkeletonDashboard } from '../components/Skeleton'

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



const ROW_HEIGHT = 120
const OVERSCAN = 5

function JobVirtualList({ filtered, expandedJob, setExpandedJob, bookmarks, bookmarking, toggleBookmark, savingJob, saveToTracker }) {
  const containerRef = useRef(null)
  const [scrollTop, setScrollTop] = useState(0)

  const handleScroll = useCallback(() => {
    if (containerRef.current) setScrollTop(containerRef.current.scrollTop)
  }, [])

  const totalHeight = filtered.length * ROW_HEIGHT
  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN)
  const endIndex = Math.min(filtered.length, Math.ceil((scrollTop + 600) / ROW_HEIGHT) + OVERSCAN)
  const visibleItems = filtered.slice(startIndex, endIndex)

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      style={{ height: 600, overflow: 'auto' }}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        {visibleItems.map((job, i) => (
          <div
            key={job.id || job.source_id}
            style={{
              position: 'absolute',
              top: (startIndex + i) * ROW_HEIGHT,
              left: 0,
              right: 0,
              height: ROW_HEIGHT,
            }}
          >
            <JobRow
              job={job}
              expandedJob={expandedJob}
              setExpandedJob={setExpandedJob}
              bookmarks={bookmarks}
              bookmarking={bookmarking}
              toggleBookmark={toggleBookmark}
              savingJob={savingJob}
              saveToTracker={saveToTracker}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

// Map backend decision color+label into the format used by the render below
function decisionBadge(decision) {
  if (!decision) return { text: 'SCORED', bg: '#64748B' }
  return { text: decision.label || 'SCORED', bg: decision.color || '#64748B' }
}

function JobRow({ job, expandedJob, setExpandedJob, bookmarks, bookmarking, toggleBookmark, savingJob, saveToTracker }) {
  const fit = job.fit || { score: 0, matched: [], missing: [], total: 0 }
  // Use backend-computed decision label/color; avoids duplicating scoring logic in frontend
  const label = decisionBadge(job.decision)
  const tier = job.company_tier === 'super_dream' ? { bg: '#DBEAFE', fg: '#2563EB' } : job.company_tier === 'dream' ? { bg: '#FEF3C7', fg: '#D97706' } : { bg: '#F1F5F9', fg: '#64748B' }
  const tierLabel = job.tier_label || 'Elite'
  const isExpanded = expandedJob === job.id
  const jobId = job.source_id || String(job.id)
  const isBookmarked = bookmarks.has(jobId)

  return (
    <div>
      <div onClick={() => setExpandedJob(isExpanded ? null : job.id)}
        style={{ display: 'grid', gridTemplateColumns: '36px 52px 1fr 130px 100px 1fr 72px', gap: 0, padding: '10px 16px', borderBottom: '1px solid #F1F5F9', alignItems: 'center', cursor: 'pointer', transition: 'background 150ms ease' }}
        onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button onClick={(e) => { e.stopPropagation(); toggleBookmark(job) }} disabled={bookmarking === job.id}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, padding: 2, opacity: bookmarking === job.id ? 0.4 : 1, transition: 'transform 0.15s', transform: isBookmarked ? 'scale(1.15)' : 'scale(1)' }}>
            {isBookmarked ? '★' : '☆'}
          </button>
        </div>
        <div><FitDial score={fit.score} size={42} showDisclaimer={false} showLabel={false} variant="default" /></div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', ...css.truncate }}>
            {job.url ? <a href={safeUrl(job.url)} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} style={{ color: '#0F172A', textDecoration: 'none', transition: 'color 150ms' }}
              onMouseEnter={e => e.target.style.color = '#2563EB'}
              onMouseLeave={e => e.target.style.color = '#0F172A'}>{job.title}</a> : job.title}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
            <span style={{ fontFamily: font.mono, fontSize: 9, padding: '1px 5px', borderRadius: 3, background: label.bg + '18', color: label.bg, fontWeight: 700 }}>{label.text}</span>
            {job.location && <span style={{ fontSize: 9, color: '#94A3B8' }}>{job.location}</span>}
            {job.outdated && <span style={{ fontSize: 8, padding: '1px 4px', borderRadius: 3, background: '#FEF3C7', color: '#D97706', fontFamily: font.mono, fontWeight: 700 }}>may be outdated</span>}
          </div>
        </div>
        <div style={{ fontSize: 11, color: '#64748B', ...css.truncate }}>{job.company}</div>
        <div style={{ ...css.monoValue }}>
          {job.salary_min > 0 ? `${job.salary_min}–${job.salary_max} LPA` : '—'}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
          {fit.matched.slice(0, 2).map(sk => <span key={sk} style={css.skillMatched}>{sk}</span>)}
          {fit.missing.slice(0, 2).map(sk => <span key={sk} style={css.skillMissing}>{sk}</span>)}
          {fit.total === 0 && <span style={{ fontSize: 9, color: '#94A3B8', fontStyle: 'italic' }}>no skills</span>}
        </div>
        <div>
          <span style={{ fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 3, background: tier.bg, color: tier.fg, letterSpacing: '0.03em' }}>{tierLabel}</span>
        </div>
      </div>

      {isExpanded && (
        <div style={{ padding: '14px 16px 14px 88px', background: '#F8FAFC', borderBottom: '1px solid #F1F5F9', animation: 'fadeIn 200ms ease-out' }}>
          {job.description && <div style={{ fontSize: 12, color: '#64748B', lineHeight: 1.6, marginBottom: 10, maxHeight: 80, overflow: 'hidden' }}>{job.description.substring(0, 300)}...</div>}
          <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
            {fit.total > 0 && (
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, color: '#94A3B8', marginBottom: 4 }}>SKILL MATCH: {Math.round((fit.matched.length / Math.max(fit.total, 1)) * 100)}%</div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {fit.matched.map(sk => <span key={sk} style={{ fontSize: 10, padding: '2px 6px', borderRadius: 3, background: '#ECFDF5', color: '#059669', fontFamily: font.mono }}>✓ {sk}</span>)}
                  {fit.missing.map(sk => <span key={sk} style={{ fontSize: 10, padding: '2px 6px', borderRadius: 3, background: '#FEF2F2', color: '#DC2626', fontFamily: font.mono }}>✗ {sk}</span>)}
                </div>
                <div style={{ marginTop: 8, padding: '8px 12px', borderRadius: 4, background: label.bg + '10', borderLeft: `3px solid ${label.bg}` }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: label.bg, marginBottom: 2 }}>
                    {fit.score >= 75 ? 'WHY APPLY' : fit.score >= 55 ? 'WHY IMPROVE FIRST' : fit.score >= 35 ? 'WHY CONSIDER' : 'WHY LOW PRIORITY'}
                  </div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>
                    {fit.score >= 75 && `Strong match — you have ${fit.matched.length} of ${fit.total} required skills. ${job.salary_min > 0 ? `Salary range ${job.salary_min}-${job.salary_max} LPA.` : ''}`}
                    {fit.score >= 55 && fit.score < 75 && `Good foundation with ${fit.matched.length}/${fit.total} skills matched. Focus on: ${fit.missing.slice(0, 2).join(', ')}.`}
                    {fit.score >= 35 && fit.score < 55 && `Partial match — you have ${fit.matched.length}/${fit.total} skills. Missing key skills: ${fit.missing.slice(0, 3).join(', ')}.`}
                    {fit.score < 35 && `Low overlap — only ${fit.matched.length}/${fit.total} skills matched. Consider building more experience first.`}
                  </div>
                </div>
              </div>
            )}
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'center' }}>
              <button onClick={(e) => { e.stopPropagation(); saveToTracker(job) }} disabled={savingJob === job.id}
                className="btn-primary"
                style={{ fontSize: 11, padding: '5px 10px', opacity: savingJob === job.id ? 0.5 : 1 }}>
                {savingJob === job.id ? 'Saving...' : 'Save to Tracker'}
              </button>
              {job.url && <a href={safeUrl(job.url)} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, fontWeight: 600, color: '#2563EB', textDecoration: 'none', transition: 'color 150ms' }}
                onMouseEnter={e => e.target.style.color = '#1D4ED8'}
                onMouseLeave={e => e.target.style.color = '#2563EB'}>View posting →</a>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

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
    async function load() {
      try {
        const [p, j, bm] = await Promise.all([
          apiFetch('/api/profile').catch(err => { console.error('Profile fetch error:', err); return null }),
          apiFetch('/api/jobs?limit=150').catch(err => { console.error('Jobs fetch error:', err); return [] }),
          apiFetch('/api/bookmarks').catch(err => { console.error('Bookmarks fetch error:', err); return [] }),
        ])
        setProfile(p && p.id ? p : null)
        setJobs(Array.isArray(j) ? j : [])
        if (Array.isArray(bm)) setBookmarks(new Set(bm.map(b => b.job_id)))
      } catch (err) {
        console.error('Jobs load error:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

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
  }).sort((a, b) => sortBy === 'score' ? (b.fit?.score ?? 0) - (a.fit?.score ?? 0) : (a.title || '').localeCompare(b.title || ''))

  const searchSuggestions = useMemo(() => {
    const titles = [...new Set(jobs.map(j => j.title).filter(Boolean))]
    const companies = [...new Set(jobs.map(j => j.company).filter(Boolean))]
    const locations = [...new Set(jobs.map(j => j.location).filter(Boolean))]
    const skills = [...new Set(jobs.flatMap(j => j.required_skills || []).filter(Boolean))]
    return [...titles, ...companies, ...locations, ...skills]
  }, [jobs])

  const saveToTracker = async (job) => {
    setSavingJob(job.id)
    try {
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
      })
    } catch (err) {
      console.error('Save to tracker error:', err)
    }
    setSavingJob(null)
  }

  const toggleBookmark = async (job) => {
    const jobId = job.source_id || String(job.id)
    setBookmarking(job.id)
    const isBookmarked = bookmarks.has(jobId)
    if (isBookmarked) {
      try {
        await apiFetch(`/api/bookmarks/${encodeURIComponent(jobId)}`, { method: 'DELETE' })
      } catch (err) {
        console.error('Remove bookmark error:', err)
      }
      setBookmarks(prev => { const n = new Set(prev); n.delete(jobId); return n })
    } else {
      try {
        await apiFetch('/api/bookmarks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ job_id: jobId, job_title: job.title, company: job.company, location: job.location, url: job.url, salary_min: job.salary_min, salary_max: job.salary_max, salary_currency: job.salary_currency, required_skills: job.required_skills, source: job.source }),
      }) } catch (err) {
        console.error('Add bookmark error:', err)
      }
      setBookmarks(prev => new Set([...prev, jobId]))
    }
    setBookmarking(null)
  }

  if (loading) return <SkeletonDashboard />

  const hasActiveFilters = workModeFilter !== 'All' || expFilter !== 'All' || salaryFilter > 0

  return (
    <div className="page-enter">
      <div style={css.pageHeader}>
        <h1 style={css.pageTitle}>💼 Job Board</h1>
        <p style={css.pageSubtitle}>{filtered.length} jobs matched · {filtered.filter(j => j.fit.score >= 75).length} strong fits</p>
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
              className={source === s ? 'btn-primary' : 'btn-ghost'}
              style={{ padding: '6px 14px', fontSize: 12 }}>{s}</button>
          ))}
        </div>
        {source === 'MNC Careers' && (
          <select value={companyFilter} onChange={e => setCompanyFilter(e.target.value)}
            style={{ padding: '6px 12px', borderRadius: 5, fontSize: 12, fontWeight: 600, border: '1px solid #E2E8F0', background: 'white', color: '#0F172A', cursor: 'pointer' }}>
            <option value="All">All Companies</option>
            {MNC_COMPANIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        )}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
          <button onClick={() => setSortBy('score')}
            className={sortBy === 'score' ? 'btn-primary' : 'btn-ghost'}
            style={{ padding: '6px 12px', fontSize: 11 }}>By score</button>
          <button onClick={() => setSortBy('name')}
            className={sortBy === 'name' ? 'btn-primary' : 'btn-ghost'}
            style={{ padding: '6px 12px', fontSize: 11 }}>A–Z</button>
        </div>
      </div>

      {/* Filters Row 2: advanced */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: 10, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.06em' }}>FILTERS</span>
        <select value={workModeFilter} onChange={e => setWorkModeFilter(e.target.value)}
          style={{ padding: '5px 10px', borderRadius: 5, fontSize: 11, fontWeight: 600, border: '1px solid #E2E8F0', background: 'white', color: workModeFilter !== 'All' ? '#2563EB' : '#64748B', cursor: 'pointer' }}>
          {WORK_MODES.map(m => <option key={m} value={m}>{m === 'All' ? 'Work Mode' : m}</option>)}
        </select>
        <select value={expFilter} onChange={e => setExpFilter(e.target.value)}
          style={{ padding: '5px 10px', borderRadius: 5, fontSize: 11, fontWeight: 600, border: '1px solid #E2E8F0', background: 'white', color: expFilter !== 'All' ? '#2563EB' : '#64748B', cursor: 'pointer' }}>
          {EXPERIENCE_LEVELS.map(e => <option key={e} value={e}>{e === 'All' ? 'Experience' : e}</option>)}
        </select>
        <select value={salaryFilter} onChange={e => setSalaryFilter(Number(e.target.value))}
          style={{ padding: '5px 10px', borderRadius: 5, fontSize: 11, fontWeight: 600, border: '1px solid #E2E8F0', background: 'white', color: salaryFilter > 0 ? '#2563EB' : '#64748B', cursor: 'pointer' }}>
          {SALARY_RANGES.map((s, i) => <option key={i} value={s.min}>{s.label}</option>)}
        </select>
        {hasActiveFilters && (
          <button onClick={() => { setWorkModeFilter('All'); setExpFilter('All'); setSalaryFilter(0) }}
            className="btn-danger"
            style={{ padding: '5px 10px', fontSize: 11 }}>Clear filters</button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div style={{ ...css.card, textAlign: 'center', padding: '48px 20px' }}>
          <div style={{ fontSize: 24, marginBottom: 8, animation: 'float 3s ease-in-out infinite' }}>🔍</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 6 }}>
            {jobs.length === 0 ? 'No jobs loaded yet' : 'No jobs match your filters'}
          </div>
          <div style={{ fontSize: 13, color: '#64748B' }}>
            {jobs.length === 0
              ? 'Jobs sync automatically from multiple sources. Check back in a moment or try the sync endpoint.'
              : 'Try different filters or search terms.'}
          </div>
        </div>
      ) : (
        <div style={{ ...css.card, padding: 0, overflow: 'hidden', animation: 'fadeInUp 500ms ease-out 200ms both' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '36px 52px 1fr 130px 100px 1fr 72px', gap: 0, padding: '10px 16px', background: '#F8FAFC', borderBottom: '2px solid #E2E8F0' }}>
            {['', 'FIT', 'JOB', 'COMPANY', 'SALARY', 'SKILLS', 'TIER'].map(h => (
              <div key={h} style={{ ...css.tableHeader, color: '#94A3B8' }}>{h}</div>
            ))}
          </div>

          <JobVirtualList
            filtered={filtered}
            expandedJob={expandedJob}
            setExpandedJob={setExpandedJob}
            bookmarks={bookmarks}
            bookmarking={bookmarking}
            toggleBookmark={toggleBookmark}
            savingJob={savingJob}
            saveToTracker={saveToTracker}
          />
        </div>
      )}
    </div>
  )
}