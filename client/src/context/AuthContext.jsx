import { createContext, useContext, useEffect, useState } from 'react'
import { request } from '../services/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [merchant, setMerchant] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const expireSession = () => setMerchant(null)
    window.addEventListener('ledgerpay:session-expired', expireSession)
    request('/auth/me', { signal: controller.signal })
      .then(setMerchant)
      .catch(error => {
        if (error.status !== 401 && error.name !== 'AbortError') setError(error.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => {
      controller.abort()
      window.removeEventListener('ledgerpay:session-expired', expireSession)
    }
  }, [attempt])

  async function authenticate(action, body) {
    const user = await request(`/auth/${action}`, { method: 'POST', body })
    setMerchant(user)
    setError('')
    return user
  }

  async function logout() {
    try {
      await request('/auth/logout', { method: 'POST' })
    } catch (error) {
      if (error.status !== 401) throw error
    }
    setMerchant(null)
  }

  function retry() {
    setError('')
    setLoading(true)
    setAttempt(value => value + 1)
  }

  return <AuthContext.Provider value={{ merchant, setMerchant, loading, error, authenticate, logout, retry }}>
    {children}
  </AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
