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
  const res = await fetch(url, { ...opts, headers })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `Request failed (${res.status})`)
  }
  return res.json().catch(() => { throw new Error('Invalid response from server') })
}

export async function apiFetchRaw(url, opts = {}) {
  const headers = { ...opts.headers }
  if (_accessToken) {
    headers['Authorization'] = `Bearer ${_accessToken}`
  }
  return fetch(url, { ...opts, headers })
}

export function safeUrl(url) {
  if (!url || typeof url !== 'string') return '#'
  try {
    const parsed = new URL(url)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return url
  } catch {}
  return '#'
}

