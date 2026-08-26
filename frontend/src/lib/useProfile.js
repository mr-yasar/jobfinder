import { useState, useEffect, useCallback } from 'react'
import { apiFetch } from './api'

let profileCache = null
let profilePromise = null

export function useProfile() {
  const [profile, setProfile] = useState(profileCache)
  const [loading, setLoading] = useState(!profileCache)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const data = await apiFetch('/api/profile')
      profileCache = data
      setProfile(data)
      setError(null)
    } catch (err) {
      setError(err)
      setProfile(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (profileCache) {
      setProfile(profileCache)
      setLoading(false)
      return
    }
    if (!profilePromise) {
      profilePromise = apiFetch('/api/profile')
        .then(data => { profileCache = data; return data })
        .catch(err => { profilePromise = null; throw err })
    }
    profilePromise
      .then(data => { setProfile(data); setLoading(false) })
      .catch(err => { setError(err); setProfile(null); setLoading(false) })
  }, [])

  const invalidate = useCallback(() => {
    profileCache = null
    profilePromise = null
    refresh()
  }, [refresh])

  return { profile, loading, error, refresh, invalidate }
}

export function clearProfileCache() {
  profileCache = null
  profilePromise = null
}
