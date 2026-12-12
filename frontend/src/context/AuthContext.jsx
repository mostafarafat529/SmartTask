/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import * as authService from '../services/auth.service'
import { normalizeUser } from '../utils/user'

const AuthContext = createContext(null)

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  const checkSession = useCallback(async (signal) => {
    try {
      const currentUser = await authService.getCurrentUser({ signal })

      if (!signal?.aborted) setUser(currentUser)
    } catch (error) {
      if (error?.code !== 'ERR_CANCELED' && !signal?.aborted) {
        setUser(null)
      }
    } finally {
      if (!signal?.aborted) setAuthLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    // The session request updates state only after the async response settles.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    checkSession(controller.signal)

    return () => controller.abort()
  }, [checkSession])

  const login = useCallback(async (credentials) => {
    const currentUser = await authService.login(credentials)

    setUser(currentUser)

    return currentUser
  }, [])

  const register = useCallback(async (details) => {
    // Registration does not create a session in the current backend contract.
    return authService.register(details)
  }, [])

  const logout = useCallback(() => {
    // There is no backend logout endpoint in the agreed contract yet.
    // Clearing local auth state removes access to protected UI immediately;
    // the HTTP-only cookie is managed by the backend.
    setUser(normalizeUser(null))
  }, [])

  const refreshSession = useCallback(async () => {
    setAuthLoading(true)
    await checkSession()
  }, [checkSession])

  const setSessionUser = useCallback((nextUser) => {
    setUser(normalizeUser(nextUser))
  }, [])

  const value = {
    user,
    isAuthenticated: Boolean(user),
    authLoading,
    login,
    register,
    logout,
    checkSession: refreshSession,
    setSessionUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
