/**
 * Token storage helper.
 *
 * Security strategy & limitations:
 * 1. HttpOnly cookies set by the FastAPI backend are preferred and automatically
 *    supported via `withCredentials: true` in `apiClient.js`.
 * 2. When a backend returns a bearer JWT in the JSON response instead of setting
 *    an HttpOnly cookie, we retain the token in module memory and `sessionStorage`
 *    (rather than `localStorage`) so it is scoped to the browser tab session.
 * 3. Client-side decoding is strictly for UI display/routing hints; the backend
 *    must validate JWT signatures, expiration, and roles on every protected endpoint.
 */

const TOKEN_STORAGE_KEY = 'tessera_auth_token'
const USER_STORAGE_KEY = 'tessera_auth_user'

let inMemoryToken = null

export function getStoredToken() {
  if (inMemoryToken) return inMemoryToken
  try {
    const token = window.sessionStorage.getItem(TOKEN_STORAGE_KEY)
    inMemoryToken = token
    return token
  } catch {
    return null
  }
}

export function setStoredToken(token) {
  inMemoryToken = token || null
  try {
    if (token) {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token)
    } else {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function getStoredUser() {
  try {
    const raw = window.sessionStorage.getItem(USER_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setStoredUser(user) {
  try {
    if (user) {
      window.sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
    } else {
      window.sessionStorage.removeItem(USER_STORAGE_KEY)
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function clearAuthStorage() {
  inMemoryToken = null
  try {
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY)
    window.sessionStorage.removeItem(USER_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}

export function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 3) return null
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    const json = atob(padded)
    return JSON.parse(json)
  } catch {
    return null
  }
}

export function isTokenExpired(token) {
  const payload = decodeJwtPayload(token)
  if (!payload || typeof payload.exp !== 'number') return false
  return payload.exp * 1000 <= Date.now()
}
