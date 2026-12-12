import axios from 'axios'
import { clearAuthStorage, getStoredToken, isTokenExpired } from '../utils/tokenStorage'

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '')

/**
 * Isolated mock mode flag:
 * Active when VITE_API_BASE_URL is not configured, or when VITE_USE_MOCK === 'true'.
 * Production API services remain completely free of mock logic.
 */
export const IS_MOCK_MODE =
  import.meta.env.VITE_USE_MOCK === 'true' || API_BASE_URL.length === 0

let unauthorizedHandler = null

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null
}

export class ApiError extends Error {
  constructor(message, { status = null, details = null, isNetworkError = false, code = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
    this.isNetworkError = isNetworkError
    this.code = code
  }
}

export function normalizeApiError(error) {
  if (error instanceof ApiError) {
    return error
  }

  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return new ApiError(
        'Unable to reach the Tessera server. Please check your connection or try again shortly.',
        { status: null, isNetworkError: true, code: error.code || 'NETWORK_ERROR' }
      )
    }

    const { status, data } = error.response
    let message = 'An unexpected server error occurred.'

    if (typeof data?.detail === 'string') {
      message = data.detail
    } else if (Array.isArray(data?.detail) && data.detail.length > 0) {
      message = data.detail
        .map((item) => item?.msg || item?.message || String(item))
        .filter(Boolean)
        .join(' ')
    } else if (typeof data?.message === 'string') {
      message = data.message
    } else if (typeof data?.error === 'string') {
      message = data.error
    } else if (status === 401) {
      message = 'Your session has expired or credentials are invalid. Please sign in again.'
    } else if (status === 403) {
      message = 'You do not have permission to perform this action.'
    } else if (status === 404) {
      message = 'The requested resource could not be found.'
    } else if (status === 409) {
      message = 'This request conflicts with the current resource state.'
    }

    return new ApiError(message, {
      status,
      details: data || null,
      isNetworkError: false,
      code: data?.code || null,
    })
  }

  return new ApiError(error?.message || 'An unexpected error occurred.')
}

const apiClient = axios.create({
  baseURL: API_BASE_URL || undefined,
  withCredentials: true,
  timeout: 45000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken()
    if (token) {
      if (isTokenExpired(token)) {
        clearAuthStorage()
      } else {
        config.headers = config.headers || {}
        if (!config.headers.Authorization) {
          config.headers.Authorization = `Bearer ${token}`
        }
      }
    }
    return config
  },
  (error) => Promise.reject(normalizeApiError(error))
)

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = normalizeApiError(error)
    if (normalized.status === 401 && unauthorizedHandler) {
      unauthorizedHandler(normalized)
    }
    return Promise.reject(normalized)
  }
)

export default apiClient
