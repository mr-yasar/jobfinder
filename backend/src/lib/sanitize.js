// Shared sanitization helpers — single source of truth
// Used by profile, bookmarks, and applications routes

export function sanitizeString(str, maxLen = 500) {
  if (typeof str !== 'string') return ''
  return str.trim().substring(0, maxLen)
}

export function sanitizeArray(arr, maxItems = 20) {
  if (!Array.isArray(arr)) return []
  return arr
    .filter(x => typeof x === 'string')
    .map(x => x.trim().substring(0, 100))
    .slice(0, maxItems)
}

/**
 * Validates a URL is http/https — rejects javascript: and other protocols.
 * Returns the url if safe, null if not.
 */
export function safeUrl(url) {
  if (!url || typeof url !== 'string') return null
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? url : null
  } catch {
    return null
  }
}
