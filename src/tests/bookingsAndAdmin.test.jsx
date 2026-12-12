import { describe, expect, it, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import { BookingCard } from '../components/bookings/BookingCard'
import { AppRoutes } from '../App'
import { renderWithProviders } from './testUtils'
import { tesseraApi } from '../services'

describe('Booking cancellation visibility and admin route protection', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    window.sessionStorage.clear()
  })

  it('shows Cancel Booking only for eligible upcoming confirmed bookings', () => {
    const upcomingConfirmed = {
      id: 'b-1',
      bookingReference: 'TSR-101',
      eventId: 'evt-1',
      eventName: 'Future Concert',
      eventCategory: 'Concerts',
      eventImageUrl: '',
      eventVenue: 'Main Hall',
      eventDate: '2027-08-12',
      eventTime: '19:30',
      quantity: 2,
      totalPrice: 140,
      bookingDate: '2026-12-01T12:00:00Z',
      status: 'CONFIRMED',
    }

    const alreadyCancelled = {
      ...upcomingConfirmed,
      id: 'b-2',
      bookingReference: 'TSR-102',
      status: 'CANCELLED',
    }

    const pastBooking = {
      ...upcomingConfirmed,
      id: 'b-3',
      bookingReference: 'TSR-103',
      eventDate: '2024-01-10',
    }

    renderWithProviders(
      <div>
        <BookingCard booking={upcomingConfirmed} onRequestCancel={vi.fn()} />
        <BookingCard booking={alreadyCancelled} onRequestCancel={vi.fn()} />
        <BookingCard booking={pastBooking} onRequestCancel={vi.fn()} />
      </div>
    )

    const cancelButtons = screen.getAllByRole('button', { name: /cancel booking/i })
    expect(cancelButtons).toHaveLength(1)
  })

  it('redirects unauthenticated users away from /admin to /login', async () => {
    renderWithProviders(<AppRoutes />, { route: '/admin' })

    expect(await screen.findByRole('heading', { name: /sign in to tessera/i })).toBeInTheDocument()
  })

  it('blocks authenticated non-admin users from accessing AdminDashboard', async () => {
    window.sessionStorage.setItem(
      'tessera_auth_user',
      JSON.stringify({
        id: 'u-regular',
        fullName: 'Regular User',
        email: 'user@example.com',
        role: 'user',
      })
    )

    renderWithProviders(<AppRoutes />, { route: '/admin' })

    expect(
      await screen.findByRole('heading', { name: /administrator access required/i })
    ).toBeInTheDocument()
  })

  it('allows authenticated admin users to render AdminDashboard', async () => {
    window.sessionStorage.setItem(
      'tessera_auth_user',
      JSON.stringify({
        id: 'u-admin',
        fullName: 'Admin User',
        email: 'admin@example.com',
        role: 'admin',
      })
    )
    vi.spyOn(tesseraApi.events, 'getAll').mockResolvedValue([])
    vi.spyOn(tesseraApi.bookings, 'getAllAdmin').mockResolvedValue([])

    renderWithProviders(<AppRoutes />, { route: '/admin' })

    expect(await screen.findByRole('heading', { name: /admin dashboard/i })).toBeInTheDocument()
  })
})
