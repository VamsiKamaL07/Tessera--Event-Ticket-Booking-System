import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { tesseraApi } from '../services'
import { IS_MOCK_MODE, registerUnauthorizedHandler } from '../services/apiClient'
import {
  clearAuthStorage,
  getStoredToken,
  getStoredUser,
  isTokenExpired,
  setStoredToken,
  setStoredUser,
} from '../utils/tokenStorage'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = getStoredToken()
    if (token && isTokenExpired(token)) {
      clearAuthStorage()
      return null
    }
    return getStoredUser()
  })
  const [token, setToken] = useState(() => {
    const stored = getStoredToken()
    if (stored && isTokenExpired(stored)) {
      return null
    }
    return stored
  })
  const [isAuthLoading, setIsAuthLoading] = useState(false)

  const logout = useCallback(() => {
    clearAuthStorage()
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      logout()
    })
    return () => registerUnauthorizedHandler(null)
  }, [logout])

  const persistSession = useCallback((nextUser, nextToken) => {
    if (nextToken) {
      setStoredToken(nextToken)
      setToken(nextToken)
    } else {
      setStoredToken(null)
      setToken(null)
    }
    setStoredUser(nextUser)
    setUser(nextUser)
  }, [])

  const login = useCallback(
    async (credentials) => {
      setIsAuthLoading(true)
      try {
        const result = await tesseraApi.auth.login(credentials)
        persistSession(result.user, result.token)
        return result
      } finally {
        setIsAuthLoading(false)
      }
    },
    [persistSession]
  )

  const register = useCallback(
    async (details) => {
      setIsAuthLoading(true)
      try {
        const result = await tesseraApi.auth.register(details)
        if (result.user && (result.token || IS_MOCK_MODE)) {
          persistSession(result.user, result.token)
        }
        return result
      } finally {
        setIsAuthLoading(false)
      }
    },
    [persistSession]
  )

  const loginAsMockPreview = useCallback(
    async (role) => {
      if (!IS_MOCK_MODE) return null
      setIsAuthLoading(true)
      try {
        const result = await tesseraApi.auth.loginAsMockPreviewRole(role)
        persistSession(result.user, null)
        return result
      } finally {
        setIsAuthLoading(false)
      }
    },
    [persistSession]
  )

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      isAuthLoading,
      isMockMode: IS_MOCK_MODE,
      login,
      register,
      logout,
      loginAsMockPreview,
    }),
    [user, token, isAuthLoading, login, register, logout, loginAsMockPreview]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return ctx
}
