const store = new Map()

export function cacheGet(key) {
  const entry = store.get(key)
  if (!entry) return null
  if (Date.now() > entry.expires) { store.delete(key); return null }
  return entry.value
}

export function cacheSet(key, value, ttlMs) {
  store.set(key, { value, expires: Date.now() + ttlMs })
}

export function cacheInvalidate(pattern) {
  for (const key of store.keys()) {
    if (key.includes(pattern)) store.delete(key)
  }
}

export const TTL = {
  JOBS: 8 * 60 * 60 * 1000,      // 8 hours
  FIT_SCORE: 24 * 60 * 60 * 1000, // 24 hours
  READINESS: 24 * 60 * 60 * 1000, // 24 hours — invalidate on profile edit
  OPPORTUNITY: 24 * 60 * 60 * 1000,
  AI_RESULT: 24 * 60 * 60 * 1000,  // resume parse, JD analysis
  SKILL_GAPS: 12 * 60 * 60 * 1000,
}
