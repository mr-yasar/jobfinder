export const aiCache = {
  get(key) {
    try {
      const dataStr = localStorage.getItem(`ai_cache_${key}`)
      if (!dataStr) return null
      const data = JSON.parse(dataStr)
      const now = Date.now()
      // Cache valid for 60 minutes
      if (now - data.timestamp > 60 * 60 * 1000) {
        localStorage.removeItem(`ai_cache_${key}`)
        return null
      }
      return data.value
    } catch {
      return null
    }
  },
  
  set(key, value) {
    try {
      const data = {
        value,
        timestamp: Date.now()
      }
      localStorage.setItem(`ai_cache_${key}`, JSON.stringify(data))
    } catch {}
  },
  
  key(params) {
    // Generate simple deterministic base64 hash key
    return btoa(unescape(encodeURIComponent(JSON.stringify(params))))
  }
}
