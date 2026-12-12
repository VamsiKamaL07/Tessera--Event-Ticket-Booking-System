import { describe, expect, it, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { ExplorePage } from '../pages/Explore/ExplorePage'
import { LoginPage } from '../pages/Login/LoginPage'
import { renderWithProviders } from './testUtils'
import { tesseraApi } from '../services'
import { ApiError, normalizeApiError } from '../services/apiClient'

describe('Centralized API error handling', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    window.sessionStorage.clear()
  })

  it('normalizes Axios FastAPI validation errors into readable ApiError instances', () => {
    const axiosLikeError = {
      isAxiosError: true,
      response: {
        status: 422,
        data: {
          detail: [{ msg: 'Field required' }, { msg: 'Must be positive' }],
        },
      },
    }
    const normalized = normalizeApiError(axiosLikeError)
    expect(normalized).toBeInstanceOf(ApiError)
    expect(normalized.status).toBe(422)
    expect(normalized.message).toContain('Field required')
    expect(normalized.message).toContain('Must be positive')
  })

  it('displays API error state on ExplorePage when search request fails', async () => {
    vi.spyOn(tesseraApi.events, 'getAll').mockResolvedValue([])
    vi.spyOn(tesseraApi.events, 'search').mockRejectedValue(
      new ApiError('Backend service temporarily unavailable.', { status: 503 })
    )

    renderWithProviders(
      <Routes>
        <Route path="/events" element={<ExplorePage />} />
      </Routes>,
      { route: '/events' }
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /backend service temporarily unavailable/i
    )
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument()
  })

  it('displays backend error message on LoginPage when login fails', async () => {
    const user = userEvent.setup()
    vi.spyOn(tesseraApi.auth, 'login').mockRejectedValue(
      new ApiError('Invalid email or password.', { status: 401 })
    )

    renderWithProviders(<LoginPage />, { route: '/login' })

    await user.type(screen.getByLabelText(/email address/i), 'alex@example.com')
    await user.type(screen.getByLabelText(/^password$/i), 'WrongPass1')
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/invalid email or password/i)
  })
})
