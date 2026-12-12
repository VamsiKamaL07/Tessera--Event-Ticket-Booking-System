import { describe, expect, it, vi, beforeEach } from 'vitest'
import apiClient from '../services/apiClient'
import { authService } from '../services/authService'
import { eventService, normalizeEvent } from '../services/eventService'
import { bookingService, normalizeBooking } from '../services/bookingService'

describe('Frontend-backend API contract compatibility', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('sends canonical registration payload and normalizes FastAPI user response', async () => {
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({
      data: {
        access_token: 'jwt-token',
        token_type: 'bearer',
        user: { id: 7, name: 'Ananya', email: 'ananya@example.com', role: 'user' },
      },
    })

    const res = await authService.register({
      fullName: 'Ananya',
      email: 'ananya@example.com',
      password: 'Password123',
    })

    expect(postSpy).toHaveBeenCalledWith('/api/auth/register', {
      name: 'Ananya',
      email: 'ananya@example.com',
      password: 'Password123',
    })
    expect(res.token).toBe('jwt-token')
    expect(res.user).toEqual({
      id: 7,
      fullName: 'Ananya',
      email: 'ananya@example.com',
      role: 'user',
    })
  })

  it('normalizes FastAPI event_date, ticket_price, seats_available, and category', () => {
    const evt = normalizeEvent({
      id: 4,
      event_code: 'TESS-004',
      name: 'Acoustic Night',
      venue: 'NCPA, Mumbai',
      category: 'concert',
      event_date: '2027-01-15T18:30:00Z',
      ticket_price: '499.00',
      seats_available: 42,
    })

    expect(evt).toMatchObject({
      id: '4',
      eventCode: 'TESS-004',
      name: 'Acoustic Night',
      venue: 'NCPA, Mumbai',
      category: 'Concerts',
      date: '2027-01-15',
      time: '18:30',
      price: 499,
      availableSeats: 42,
    })
  })

  it('sends tickets payload on bookTickets and derives TSR reference + restored seats', async () => {
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({
      data: {
        id: 12,
        event_id: 4,
        tickets: 2,
        total_price: '998.00',
        status: 'confirmed',
        booked_at: '2026-12-12T10:00:00Z',
        event: {
          id: 4,
          event_code: 'TESS-004',
          name: 'Acoustic Night',
          venue: 'NCPA, Mumbai',
          category: 'concert',
          event_date: '2027-01-15T18:30:00Z',
          ticket_price: '499.00',
          seats_available: 40,
        },
      },
    })

    const res = await eventService.bookTickets('4', 2)
    expect(postSpy).toHaveBeenCalledWith('/api/events/4/book', { tickets: 2 })
    expect(res.booking.bookingReference).toBe('TSR-12')
    expect(res.availableSeats).toBe(40)
    expect(res.updatedEvent.availableSeats).toBe(40)
  })

  it('normalizes FastAPI booking history and cancellation response', async () => {
    const normalized = normalizeBooking({
      id: 12,
      event_id: 4,
      tickets: 2,
      total_price: '998.00',
      status: 'confirmed',
      booked_at: '2026-12-12T10:00:00Z',
      event: {
        id: 4,
        event_code: 'TESS-004',
        name: 'Acoustic Night',
        venue: 'NCPA, Mumbai',
        category: 'concert',
        event_date: '2027-01-15T18:30:00Z',
        ticket_price: '499.00',
        seats_available: 40,
      },
    })

    expect(normalized).toMatchObject({
      id: '12',
      bookingReference: 'TSR-12',
      eventName: 'Acoustic Night',
      quantity: 2,
      totalPrice: 998,
      status: 'CONFIRMED',
      bookingDate: '2026-12-12T10:00:00Z',
    })

    vi.spyOn(apiClient, 'post').mockResolvedValue({
      data: {
        id: 12,
        event_id: 4,
        tickets: 2,
        total_price: '998.00',
        status: 'cancelled',
        booked_at: '2026-12-12T10:00:00Z',
        event: {
          id: 4,
          event_code: 'TESS-004',
          name: 'Acoustic Night',
          venue: 'NCPA, Mumbai',
          category: 'concert',
          event_date: '2027-01-15T18:30:00Z',
          ticket_price: '499.00',
          seats_available: 42,
        },
      },
    })

    const cancelRes = await bookingService.cancelBooking('12')
    expect(cancelRes.booking.status).toBe('CANCELLED')
    expect(cancelRes.restoredSeats).toBe(42)
  })
})
