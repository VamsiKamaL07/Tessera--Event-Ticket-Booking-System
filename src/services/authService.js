import apiClient from './apiClient'
import { decodeJwtPayload } from '../utils/tokenStorage'

function normalizeUser(rawUser, token) {
  const jwtClaims = token ? decodeJwtPayload(token) : null
  const source = rawUser || {}
  const role =
    source.role ||
    (source.is_admin ? 'admin' : null) ||
    jwtClaims?.role ||
    (jwtClaims?.is_admin ? 'admin' : null) ||
    'user'

  return {
    id: source.id ?? jwtClaims?.sub ?? null,
    fullName: source.full_name || source.fullName || source.name || jwtClaims?.name || '',
    email: source.email || jwtClaims?.email || '',
    role: String(role).toLowerCase(),
  }
}

export const authService = {
  async register({ fullName, email, password }) {
    const payload = {
      full_name: fullName,
      email,
      password,
    }
    const { data } = await apiClient.post('/api/auth/register', payload)
    const token = data?.access_token || data?.token || null
    const user = data?.user || data?.id ? normalizeUser(data?.user || data, token) : null
    return {
      user,
      token,
      message: data?.message || 'Registration successful.',
    }
  },

  async login({ email, password }) {
    const payload = {
      email,
      password,
    }
    const { data } = await apiClient.post('/api/auth/login', payload)
    const token = data?.access_token || data?.token || null
    const user = normalizeUser(data?.user || data, token)
    return {
      user,
      token,
    }
  },
}
