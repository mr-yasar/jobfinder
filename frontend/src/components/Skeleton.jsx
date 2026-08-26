export function SkeletonCard({ lines = 3, style }) {
  return (
    <div className="skeleton-card" style={style}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className={`skeleton skeleton-line ${i === lines - 1 ? 'skeleton-line-sm' : ''}`} />
      ))}
    </div>
  )
}

export function SkeletonLine({ width, style }) {
  return <div className="skeleton skeleton-line" style={{ width: width || '100%', ...style }} />
}

export function SkeletonCircle({ size = 40, style }) {
  return <div className="skeleton skeleton-circle" style={{ width: size, height: size, ...style }} />
}

export function SkeletonTable({ rows = 5, cols = 4 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} style={{ display: 'flex', gap: 12 }}>
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="skeleton skeleton-line" style={{ flex: c === 0 ? 2 : 1, height: 16 }} />
          ))}
        </div>
      ))}
    </div>
  )
}

export function SkeletonDashboard() {
  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 20px' }}>
      <div className="skeleton skeleton-line-lg" style={{ width: 200, marginBottom: 8 }} />
      <div className="skeleton skeleton-line-sm" style={{ width: 300, marginBottom: 24 }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        {[1,2,3,4].map(i => (
          <div key={i} className="skeleton-card" style={{ padding: 16 }}>
            <div className="skeleton skeleton-line-sm" style={{ width: 60, marginBottom: 8 }} />
            <div className="skeleton skeleton-line-lg" style={{ width: 100, marginBottom: 4 }} />
            <div className="skeleton skeleton-line-sm" style={{ width: 80 }} />
          </div>
        ))}
      </div>
      <div className="skeleton-card" style={{ padding: 20, marginBottom: 16 }}>
        <div className="skeleton skeleton-line" style={{ width: 150, marginBottom: 12 }} />
        <div className="skeleton skeleton-line" style={{ width: '100%', marginBottom: 8 }} />
        <div className="skeleton skeleton-line" style={{ width: '80%', marginBottom: 8 }} />
        <div className="skeleton skeleton-line-sm" style={{ width: '60%' }} />
      </div>
    </div>
  )
}
