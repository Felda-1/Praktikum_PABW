import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../api/client'

const TOKEN_KEY = 'sipustaka_token'
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [bootError, setBootError] = useState('')

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => clearSession()
    window.addEventListener('sipustaka:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('sipustaka:unauthorized', handleUnauthorized)
  }, [clearSession])

  useEffect(() => {
    let active = true

    async function checkSession() {
      if (!token) {
        if (active) {
          setUser(null)
          setLoading(false)
          setBootError('')
        }
        return
      }

      setLoading(true)
      try {
        const response = await apiRequest('/me', { token })
        if (active) {
          setUser(response?.data || null)
          setBootError('')
        }
      } catch (error) {
        if (error?.status === 401) {
          clearSession()
          if (active) setBootError('Sesi telah berakhir. Silakan login kembali.')
        } else if (active) {
          setBootError(error?.message || 'Gagal memeriksa sesi.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    checkSession()
    return () => {
      active = false
    }
  }, [token, clearSession])

  const login = useCallback(async (email, password) => {
    const response = await apiRequest('/login', {
      method: 'POST',
      body: { email, password },
    })
    const nextToken = response?.data?.token
    if (!nextToken) throw new Error('Respons login tidak menyertakan token.')
    localStorage.setItem(TOKEN_KEY, nextToken)
    setToken(nextToken)
    setUser(response?.data?.user || null)
    setBootError('')
    return response
  }, [])

  const register = useCallback(async (payload) => {
    const response = await apiRequest('/register', {
      method: 'POST',
      body: payload,
    })
    const nextToken = response?.data?.token
    if (!nextToken) throw new Error('Respons registrasi tidak menyertakan token.')
    localStorage.setItem(TOKEN_KEY, nextToken)
    setToken(nextToken)
    setUser(response?.data?.user || null)
    setBootError('')
    return response
  }, [])

  const logout = useCallback(async () => {
    try {
      if (token) await apiRequest('/logout', { method: 'POST', token })
    } catch {
      // Token tetap dibersihkan di sisi klien meskipun server tidak dapat dihubungi.
    } finally {
      clearSession()
    }
  }, [token, clearSession])

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      bootError,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
      refreshSession: async () => {
        if (!token) return null
        const response = await apiRequest('/me', { token })
        setUser(response?.data || null)
        return response?.data
      },
    }),
    [token, user, loading, bootError, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth harus dipakai di dalam AuthProvider.')
  return context
}
