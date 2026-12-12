import { describe, expect, it, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { EventDetailsPage } from '../pages/EventDetails/EventDetailsPage'
import { renderWithProviders } from './testUtils'
import { tesseraApi } from '../services'
import { validateTicketQuantity } from '../utils/validation'

describe('Booking rules, ticket quantity validation, sold-out and past events', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    window.sessionStorage.clear()
  })

  it('validates positive whole ticket quantities against available seats', () => {
    expect(validateTicketQuantity(0, 10).valid).toBe(false)
    expect(validateTicketQuantity(1.5, 10).valid).toBe(false)
    expect(validateTicketQuantity(11, 10).valid).toBe(false)
    expect(validateTicketQuantity(3, 10)).toEqual({ valid: true, error: null })
    expect(validateTicketQuantity(1, 0).valid).toBe(false)
    expect(validateTicketQuantity(1, 10, { isPast: true }).valid).toBe(false)
  })

  it('enforces quantity cap and updates live total on EventDetailsPage', async () => {
    const user = userEvent.setup()
    window.sessionStorage.setItem(
      'tessera_auth_user',
      JSON.stringify({ id: 'u-1', fullName: 'Sam Lee', email: 'sam@example.com', role: 'user' })
    )

    vi.spyOn(tesseraApi.events, 'getById').mockResolvedValue({
      id: 'evt-10',
      eventCode: 'CON-10',
      name: 'Acoustic Night',
      venue: 'Beacon Hall',
      category: 'Concerts',
      date: '2027-08-20',
      time: '20:00',
      price: 50,
      availableSeats: 2,
      description: 'Live acoustic evening.',
      imageUrl: '',
    })

    renderWithProviders(
      <Routes>
        <Route path="/events/:id" element={<EventDetailsPage />} />
      </Routes>,
      { route: '/events/evt-10' }
    )

    expect(await screen.findByRole('heading', { name: 'Acoustic Night' })).toBeInTheDocument()

    const incrementBtn = screen.getByRole('button', { name: /increase ticket quantity/i })
    await user.click(incrementBtn)
    expect(screen.getByLabelText('Ticket quantity')).toHaveValue(2)
    expect(screen.getAllByText('$100.00').length).toBeGreaterThan(0)
    expect(incrementBtn).toBeDisabled()

    const qtyInput = screen.getByLabelText('Ticket quantity')
    await user.clear(qtyInput)
    await user.type(qtyInput, '5')
    await waitFor(() => {
      expect(screen.getByText(/only 2 seats are available/i)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /book tickets/i })).toBeDisabled()
    })
  })

  it('disables booking button when an event is sold out', async () => {
    vi.spyOn(tesseraApi.events, 'getById').mockResolvedValue({
      id: 'evt-soldout',
      eventCode: 'CON-SO',
      name: 'Sold Out Show',
      venue: 'Grand Arena',
      category: 'Concerts',
      date: '2027-09-12',
      time: '19:00',
      price: 90,
      availableSeats: 0,
      description: 'No seats remaining.',
      imageUrl: '',
    })

    renderWithProviders(
      <Routes>
        <Route path="/events/:id" element={<EventDetailsPage />} />
      </Routes>,
      { route: '/events/evt-soldout' }
    )

    const button = await screen.findByRole('button', { name: /sold out/i })
    expect(button).toBeDisabled()
  })

  it('disables booking button when an event is in the past', async () => {
    vi.spyOn(tesseraApi.events, 'getById').mockResolvedValue({
      id: 'evt-past',
      eventCode: 'CNF-PAST',
      name: 'Past Conference',
      venue: 'Civic Center',
      category: 'Conferences',
      date: '2024-03-10',
      time: '09:00',
      price: 120,
      availableSeats: 15,
      description: 'Already took place.',
      imageUrl: '',
    })

    renderWithProviders(
      <Routes>
        <Route path="/events/:id" element={<EventDetailsPage />} />
      </Routes>,
      { route: '/events/evt-past' }
    )

    const button = await screen.findByRole('button', { name: /event passed/i })
    expect(button).toBeDisabled()
  })

  it('completes booking confirmation and updates remaining seats from backend response', async () => {
    const user = userEvent.setup()
    window.sessionStorage.setItem(
      'tessera_auth_user',
      JSON.stringify({ id: 'u-1', fullName: 'Sam Lee', email: 'sam@example.com', role: 'user' })
    )

    vi.spyOn(tesseraApi.events, 'getById').mockResolvedValue({
      id: 'evt-11',
      eventCode: 'CON-11',
      name: 'Jazz Evening',
      venue: 'Symphony Hall',
      category: 'Concerts',
      date: '2027-10-12',
      time: '19:30',
      price: 60,
      availableSeats: 10,
      description: 'Live jazz ensemble.',
      imageUrl: '',
    })

    const bookSpy = vi.spyOn(tesseraApi.events, 'book').mockResolvedValue({
      booking: { id: 'bkg-99', bookingReference: 'TSR-9910' },
      updatedEvent: {
        id: 'evt-11',
        eventCode: 'CON-11',
        name: 'Jazz Evening',
        venue: 'Symphony Hall',
        category: 'Concerts',
        date: '2027-10-12',
        time: '19:30',
        price: 60,
        availableSeats: 8,
        description: 'Live jazz ensemble.',
        imageUrl: '',
      },
      availableSeats: 8,
    })

    renderWithProviders(
      <Routes>
        <Route path="/events/:id" element={<EventDetailsPage />} />
      </Routes>,
      { route: '/events/evt-11' }
    )

    expect(await screen.findByRole('heading', { name: 'Jazz Evening' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /increase ticket quantity/i }))
    await user.click(screen.getByRole('button', { name: /^book tickets$/i }))
    await user.click(await screen.findByRole('button', { name: /confirm booking/i }))

    await waitFor(() => {
      expect(bookSpy).toHaveBeenCalledWith('evt-11', 2, expect.objectContaining({ id: 'u-1' }))
      expect(screen.getByText('TSR-9910')).toBeInTheDocument()
      expect(screen.getByText('8 seats')).toBeInTheDocument()
    })
  })
})
