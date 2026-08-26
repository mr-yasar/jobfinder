import { useEffect, useRef, useState, memo } from 'react'
import { C, font } from '../lib/theme'

function getScoreMeta(score) {
  if (score >= 80) return { label: 'Excellent Match', emoji: '🎯', gradient: ['#059669', '#10B981'], bg: '#ECFDF5', border: '#A7F3D0', ring: '#059669', decision: 'APPLY NOW', decisionColor: '#059669' }
  if (score >= 65) return { label: 'Strong Match', emoji: '✅', gradient: ['#2563EB', '#60A5FA'], bg: '#EFF6FF', border: '#BFDBFE', ring: '#2563EB', decision: 'WORTH APPLYING', decisionColor: '#2563EB' }
  if (score >= 50) return { label: 'Good Foundation', emoji: '📈', gradient: ['#D97706', '#FBBF24'], bg: '#FFFBEB', border: '#FDE68A', ring: '#D97706', decision: 'IMPROVE FIRST', decisionColor: '#D97706' }
  if (score >= 30) return { label: 'Partial Match', emoji: '💡', gradient: ['#7C3AED', '#A78BFA'], bg: '#F5F3FF', border: '#C4B5FD', ring: '#7C3AED', decision: 'LEARN & RETRY', decisionColor: '#7C3AED' }
  return { label: 'Low Match', emoji: '⚠️', gradient: ['#DC2626', '#F87171'], bg: '#FEF2F2', border: '#FECACA', ring: '#DC2626', decision: 'SKIP OR UPSKILL', decisionColor: '#DC2626' }
}

function FitDial({ score = 0, confidence, size = 140, label, showDisclaimer = true, showDecision = false, showLabel = true, variant = 'default' }) {
  const [animatedScore, setAnimatedScore] = useState(0)
  const animRef = useRef(null)
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold: 0.2 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) return
    const start = animatedScore
    const diff = score - start
    const duration = 1000
    const startTime = performance.now()
    const animate = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setAnimatedScore(Math.round(start + diff * eased))
      if (progress < 1) animRef.current = requestAnimationFrame(animate)
    }
    animRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animRef.current)
  }, [score, visible])

  const meta = getScoreMeta(animatedScore)
  const pct = Math.min(1, Math.max(0, animatedScore / 100))
  const isCompact = size <= 50
  const isMedium = size > 50 && size <= 80

  // SVG arc parameters
  const r = size * 0.36
  const cx = size / 2
  const cy = size / 2 + size * 0.03
  const strokeW = Math.max(6, size * 0.05)
  const startA = -220
  const endA = 40
  const totalAngle = endA - startA
  const currentAngle = startA + pct * totalAngle

  const polarToCart = (angle, radius) => {
    const rad = (angle * Math.PI) / 180
    return { x: cx + Math.cos(rad) * radius, y: cy + Math.sin(rad) * radius }
  }

  const arcPath = (start, end, radius) => {
    const s = polarToCart(start, radius)
    const e = polarToCart(end, radius)
    const largeArc = Math.abs(end - start) > 180 ? 1 : 0
    return `M ${s.x} ${s.y} A ${radius} ${radius} 0 ${largeArc} 1 ${e.x} ${e.y}`
  }

  if (variant === 'inline') {
    return (
      <div ref={ref} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: meta.bg, border: `1.5px solid ${meta.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: font.display, fontWeight: 700, fontSize: 12, color: meta.gradient[0],
        }}>
          {animatedScore}
        </div>
        {showLabel && <span style={{ fontSize: 11, fontWeight: 600, color: meta.gradient[0] }}>{meta.label}</span>}
      </div>
    )
  }

  if (variant === 'badge') {
    return (
      <div ref={ref} style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '5px 12px', borderRadius: 20,
        background: meta.bg, border: `1px solid ${meta.border}`,
        animation: 'scaleIn 300ms ease-out',
      }}>
        <span style={{ fontSize: 12 }}>{meta.emoji}</span>
        <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 13, color: meta.gradient[0] }}>{animatedScore}%</span>
        <span style={{ fontSize: 11, fontWeight: 500, color: meta.gradient[0], opacity: 0.8 }}>{meta.label}</span>
      </div>
    )
  }

  // Default: full gauge
  const fontSize = size * 0.22
  const subFontSize = size * 0.065

  return (
    <div ref={ref} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div role="img" aria-label={`Fit score: ${animatedScore} out of 100`} style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <title>{`Fit score: ${animatedScore} out of 100`}</title>
          <defs>
            <linearGradient id={`fitGrad-${size}-${score}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={meta.gradient[0]} />
              <stop offset="100%" stopColor={meta.gradient[1]} />
            </linearGradient>
            <filter id={`fitGlow-${size}-${score}`}>
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Background track */}
          <path d={arcPath(startA, endA, r)} fill="none" stroke="#E8ECF1" strokeWidth={strokeW} strokeLinecap="round" />

          {/* Zone indicators (subtle) */}
          <path d={arcPath(startA, startA + totalAngle * 0.3, r)} fill="none" stroke="#DC262610" strokeWidth={strokeW + 8} strokeLinecap="butt" />
          <path d={arcPath(startA + totalAngle * 0.3, startA + totalAngle * 0.5, r)} fill="none" stroke="#D9770610" strokeWidth={strokeW + 8} strokeLinecap="butt" />
          <path d={arcPath(startA + totalAngle * 0.5, startA + totalAngle * 0.65, r)} fill="none" stroke="#2563EB10" strokeWidth={strokeW + 8} strokeLinecap="butt" />
          <path d={arcPath(startA + totalAngle * 0.65, endA, r)} fill="none" stroke="#05966910" strokeWidth={strokeW + 8} strokeLinecap="butt" />

          {/* Score arc */}
          {pct > 0.01 && (
            <path
              d={arcPath(startA, currentAngle, r)}
              fill="none"
              stroke={`url(#fitGrad-${size}-${score})`}
              strokeWidth={strokeW}
              strokeLinecap="round"
              filter={`url(#fitGlow-${size}-${score})`}
            />
          )}

          {/* Tick marks */}
          {!isCompact && Array.from({ length: 21 }).map((_, i) => {
            const a = startA + (i / 20) * totalAngle
            const major = i % 5 === 0
            const inner = polarToCart(a, r + strokeW / 2 + 2)
            const outer = polarToCart(a, r + strokeW / 2 + (major ? 7 : 4))
            return (
              <line key={i} x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y}
                stroke={major ? '#B0B8C4' : '#D1D5DB'} strokeWidth={major ? 1.2 : 0.7} />
            )
          })}

          {/* Needle dot */}
          {pct > 0.01 && (() => {
            const pos = polarToCart(currentAngle, r)
            return (
              <g>
                <circle cx={pos.x} cy={pos.y} r={strokeW / 2 + 3} fill="white" opacity={0.9} />
                <circle cx={pos.x} cy={pos.y} r={strokeW / 2} fill={meta.ring} />
              </g>
            )
          })()}

          {/* Center hub */}
          <circle cx={cx} cy={cy} r={Math.max(3, size * 0.025)} fill="#E2E8F0" />

          {/* Scale labels */}
          {!isCompact && (
            <>
              <text x={polarToCart(startA, r + strokeW / 2 + 12).x} y={polarToCart(startA, r + strokeW / 2 + 12).y}
                textAnchor="middle" fill="#9CA3AF" fontSize={Math.max(7, size * 0.05)} fontFamily={font.mono}>0</text>
              <text x={polarToCart(endA, r + strokeW / 2 + 12).x} y={polarToCart(endA, r + strokeW / 2 + 12).y}
                textAnchor="middle" fill="#9CA3AF" fontSize={Math.max(7, size * 0.05)} fontFamily={font.mono}>100</text>
            </>
          )}
        </svg>

        {/* Score display */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', paddingTop: size * 0.08,
        }}>
          <span style={{
            fontFamily: font.display, fontWeight: 700, fontSize,
            background: `linear-gradient(135deg, ${meta.gradient[0]}, ${meta.gradient[1]})`,
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            lineHeight: 1,
          }}>{animatedScore}</span>
          {!isCompact && (
            <span style={{ fontFamily: font.mono, fontSize: subFontSize, color: '#9CA3AF', marginTop: 2 }}>/100</span>
          )}
        </div>
      </div>

      {showLabel && !isCompact && (
        <div style={{ marginTop: 6, textAlign: 'center' }}>
          <span style={{
            fontSize: isMedium ? 11 : 12, fontWeight: 600, color: meta.gradient[0],
            display: 'flex', alignItems: 'center', gap: 4,
          }}>
            <span>{meta.emoji}</span> {meta.label}
          </span>
        </div>
      )}

      {showDecision && (
        <div style={{
          marginTop: 8, padding: '6px 16px', borderRadius: 20,
          background: meta.bg, border: `1px solid ${meta.border}`,
          fontSize: 11, fontWeight: 700, color: meta.decisionColor,
          letterSpacing: '0.06em', fontFamily: font.mono,
        }}>
          {meta.decision}
        </div>
      )}

      {confidence && <span style={{ fontFamily: font.mono, fontSize: 10, color: '#9CA3AF', marginTop: 3 }}>{confidence}</span>}
      {showDisclaimer && !isCompact && <span style={{ fontFamily: font.mono, fontSize: 8, color: '#CBD5E1', marginTop: 2 }}>estimate only</span>}
    </div>
  )
}

export default memo(FitDial)

export { getScoreMeta }
