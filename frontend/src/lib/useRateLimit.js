import { useState, useEffect, useRef } from 'react'

export default function useRateLimit(cooldownMs = 30000) {
  const [secondsLeft, setSecondsLeft] = useState(0)
  const timerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const call = (fn) => {
    if (secondsLeft > 0) return false
    
    fn()
    
    const limit = Math.ceil(cooldownMs / 1000)
    setSecondsLeft(limit)
    
    if (timerRef.current) clearInterval(timerRef.current)
    
    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    
    return true
  }

  return {
    canCall: secondsLeft === 0,
    call,
    secondsLeft
  }
}
