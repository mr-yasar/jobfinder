import { useEffect, useRef } from 'react'
import { C, font } from '../lib/theme'

export default function FitDial({ score = 0, confidence, size = 140, label, showDisclaimer = true }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1
    const w = size
    const h = size
    canvas.width = w * dpr
    canvas.height = h * dpr
    canvas.style.width = w + 'px'
    canvas.style.height = h + 'px'
    ctx.scale(dpr, dpr)
    ctx.clearRect(0, 0, w, h)

    const cx = w / 2
    const cy = h / 2 + size * 0.04
    const r = size * 0.40
    const lw = Math.max(6, size * 0.045)

    const startA = (140 * Math.PI) / 180
    const endA = (400 * Math.PI) / 180
    const range = endA - startA

    // Tick marks
    for (let i = 0; i <= 20; i++) {
      const a = startA + (i / 20) * range
      const major = i % 5 === 0
      const innerR = r + lw / 2 + 2
      const outerR = r + lw / 2 + (major ? 10 : 6)
      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR)
      ctx.lineTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR)
      ctx.strokeStyle = major ? '#9CA3AF' : '#D1D5DB'
      ctx.lineWidth = major ? 1.5 : 0.8
      ctx.stroke()
    }

    // Background arc
    ctx.beginPath()
    ctx.arc(cx, cy, r, startA, endA)
    ctx.strokeStyle = '#E5E7EB'
    ctx.lineWidth = lw
    ctx.lineCap = 'round'
    ctx.stroke()

    // Color zones (subtle fill behind)
    const zones = [
      { from: 0, to: 0.4, color: C.rust },
      { from: 0.4, to: 0.7, color: C.amber },
      { from: 0.7, to: 1.0, color: C.teal },
    ]
    for (const z of zones) {
      ctx.beginPath()
      ctx.arc(cx, cy, r, startA + z.from * range, startA + z.to * range)
      ctx.strokeStyle = z.color + '12'
      ctx.lineWidth = lw + 4
      ctx.lineCap = 'butt'
      ctx.stroke()
    }

    // Score arc
    const pct = Math.min(1, Math.max(0, score / 100))
    const scoreA = startA + pct * range
    let color = C.rust
    if (score >= 70) color = C.teal
    else if (score >= 40) color = C.amber

    ctx.shadowColor = color + '30'
    ctx.shadowBlur = 10
    ctx.beginPath()
    ctx.arc(cx, cy, r, startA, scoreA)
    ctx.strokeStyle = color
    ctx.lineWidth = lw
    ctx.lineCap = 'round'
    ctx.stroke()
    ctx.shadowBlur = 0

    // Needle
    const nLen = r - lw * 0.8
    const nx = cx + Math.cos(scoreA) * nLen
    const ny = cy + Math.sin(scoreA) * nLen
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(nx, ny)
    ctx.strokeStyle = C.ink
    ctx.lineWidth = Math.max(1.5, size * 0.012)
    ctx.lineCap = 'round'
    ctx.stroke()

    // Hub
    ctx.beginPath()
    ctx.arc(cx, cy, Math.max(4, size * 0.03), 0, Math.PI * 2)
    ctx.fillStyle = C.ink
    ctx.fill()
    ctx.beginPath()
    ctx.arc(cx, cy, Math.max(2, size * 0.015), 0, Math.PI * 2)
    ctx.fillStyle = C.paper
    ctx.fill()

    // Scale labels
    const fsize = Math.max(8, size * 0.06)
    ctx.font = `500 ${fsize}px ${font.mono}`
    ctx.fillStyle = '#9CA3AF'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const lr = r + lw / 2 + 16
    ctx.fillText('0', cx + Math.cos(startA) * lr, cy + Math.sin(startA) * lr)
    ctx.fillText('100', cx + Math.cos(endA) * lr, cy + Math.sin(endA) * lr)

  }, [score, size])

  let color = C.rust
  if (score >= 70) color = C.teal
  else if (score >= 40) color = C.amber

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <canvas ref={canvasRef} />
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', paddingTop: size * 0.12,
        }}>
          <span style={{ fontFamily: font.mono, fontWeight: 700, fontSize: size * 0.22, color, lineHeight: 1 }}>{score}</span>
          {size >= 80 && <span style={{ fontFamily: font.mono, fontSize: size * 0.075, color: C.subtle }}>/100</span>}
        </div>
      </div>
      {label && <span style={{ fontFamily: font.display, fontWeight: 600, fontSize: 12, color: C.ink, marginTop: 4 }}>{label}</span>}
      {confidence && <span style={{ fontFamily: font.mono, fontSize: 10, color, marginTop: 2 }}>{confidence}</span>}
      {showDisclaimer && <span style={{ fontFamily: font.mono, fontSize: 8, color: C.subtle, marginTop: 1 }}>estimate only</span>}
    </div>
  )
}
