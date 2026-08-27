import { supabase } from './supabase'

let _accessToken = null

export function setAccessToken(token) {
  _accessToken = token
}

export function clearAccessToken() {
  _accessToken = null
}

export async function apiFetch(url, opts = {}) {
  const headers = { ...opts.headers }
  if (_accessToken) {
    headers['Authorization'] = `Bearer ${_accessToken}`
  }
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 20000)
  const signal = opts.signal || controller.signal

  try {
    const res = await fetch(url, { ...opts, headers, signal })
    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      throw new Error(body.error || `Request failed (${res.status})`)
    }
    return await res.json().catch(() => { throw new Error('Invalid response from server') })
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please try again.')
    }
    throw err
  } finally {
    clearTimeout(timeoutId)
  }
}

export async function apiFetchRaw(url, opts = {}) {
  const headers = { ...opts.headers }
  if (_accessToken) {
    headers['Authorization'] = `Bearer ${_accessToken}`
  }
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 20000)
  const signal = opts.signal || controller.signal

  try {
    return await fetch(url, { ...opts, headers, signal })
  } finally {
    clearTimeout(timeoutId)
  }
}

export function safeUrl(url) {
  if (!url || typeof url !== 'string') return '#'
  try {
    const parsed = new URL(url)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return url
  } catch {}
  return '#'
}

