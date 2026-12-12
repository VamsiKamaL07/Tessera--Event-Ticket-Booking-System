import { INITIAL_MOCK_BOOKINGS, INITIAL_MOCK_EVENTS } from './mockData'
import { isEventPast } from '../utils/formatters'
import { ApiError } from '../services/apiClient'
import { getCityMatchTerms } from '../data/indianLocations'

const STORAGE_KEY_EVENTS = 'tessera_mock_events_v1'
const STORAGE_KEY_BOOKINGS = 'tessera_mock_bookings_v1'

function delay(ms = 180) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function loadStore(key, fallback) {
  try {
    const raw = window.sessionStorage.getItem(key)
    if (raw) return JSON.parse(raw)
  } catch {
    // Fallback to initial copy
  }
  return structuredClone(fallback)
}

function saveStore(key, data) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(data))
  } catch {
    // Ignore storage errors
  }
}

function getEventsStore() {
  return loadStore(STORAGE_KEY_EVENTS, INITIAL_MOCK_EVENTS)
}

function setEventsStore(events) {
  saveStore(STORAGE_KEY_EVENTS, events)
}

function getBookingsStore() {
  return loadStore(STORAGE_KEY_BOOKINGS, INITIAL_MOCK_BOOKINGS)
}

function setBookingsStore(bookings) {
  saveStore(STORAGE_KEY_BOOKINGS, bookings)
}

/**
 * Isolated development mock backend adapter.
 * Used ONLY when VITE_API_BASE_URL is not configured.
 * All bookings created here are explicitly flagged `isMock: true` so the UI
 * never misrepresents mock reservations as genuine backend-confirmed bookings.
 */
export const mockBackend = {
  async register({ fullName, email }) {
    await delay()
    const user = {
      id: `mock-user-${Date.now()}`,
      fullName,
      email,
      role: 'user',
      isMockSession: true,
    }
    return {
      user,
      token: null,
      message: 'Development mock account created (no backend connected).',
    }
  },

  async login({ email }) {
    await delay()
    const user = {
      id: 'mock-user-1',
      fullName: email.split('@')[0].replace(/[._-]/g, ' ') || 'Preview User',
      email,
      role: 'user',
      isMockSession: true,
    }
    return {
      user,
      token: null,
    }
  },

  async loginAsMockPreviewRole(role = 'user') {
    await delay(100)
    const normalizedRole = role === 'admin' ? 'admin' : 'user'
    return {
      user: {
        id: normalizedRole === 'admin' ? 'mock-admin-1' : 'mock-user-1',
        fullName: normalizedRole === 'admin' ? 'Preview Admin' : 'Preview Member',
        email: normalizedRole === 'admin' ? 'admin@preview.local' : 'member@preview.local',
        role: normalizedRole,
        isMockSession: true,
      },
      token: null,
    }
  },

  async getEvents() {
    await delay()
    return getEventsStore()
  },

  async searchEvents(filters = {}) {
    await delay(140)
    let results = [...getEventsStore()]
    const q = (filters.query || '').trim().toLowerCase()

    if (q) {
      results = results.filter(
        (evt) =>
          evt.name.toLowerCase().includes(q) ||
          evt.venue.toLowerCase().includes(q) ||
          (evt.city || '').toLowerCase().includes(q) ||
          (evt.state || '').toLowerCase().includes(q) ||
          evt.category.toLowerCase().includes(q) ||
          evt.eventCode.toLowerCase().includes(q)
      )
    }

    if (filters.city) {
      const terms = getCityMatchTerms(filters.city)
      results = results.filter((evt) =>
        terms.some(
          (term) =>
            (evt.city || '').toLowerCase() === term ||
            evt.venue.toLowerCase().includes(term)
        )
      )
    }

    if (filters.category && filters.category !== 'All') {
      results = results.filter((evt) => evt.category === filters.category)
    }

    if (filters.venue && filters.venue !== 'All') {
      results = results.filter((evt) => evt.venue === filters.venue)
    }

    if (filters.dateFrom) {
      results = results.filter((evt) => evt.date >= filters.dateFrom)
    }

    if (filters.dateTo) {
      results = results.filter((evt) => evt.date <= filters.dateTo)
    }

    if (filters.minPrice !== '' && filters.minPrice !== undefined) {
      const min = Number(filters.minPrice)
      if (!Number.isNaN(min)) results = results.filter((evt) => evt.price >= min)
    }

    if (filters.maxPrice !== '' && filters.maxPrice !== undefined) {
      const max = Number(filters.maxPrice)
      if (!Number.isNaN(max)) results = results.filter((evt) => evt.price <= max)
    }

    if (filters.sortBy === 'date_asc') {
      results.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    } else if (filters.sortBy === 'date_desc') {
      results.sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`))
    } else if (filters.sortBy === 'price_asc') {
      results.sort((a, b) => a.price - b.price)
    } else if (filters.sortBy === 'price_desc') {
      results.sort((a, b) => b.price - a.price)
    }

    return results
  },

  async getEventById(eventId) {
    await delay(120)
    const event = getEventsStore().find((evt) => String(evt.id) === String(eventId))
    if (!event) {
      throw new ApiError('Event not found.', { status: 404 })
    }
    return event
  },

  async createEvent(eventInput, currentUser) {
    await delay()
    if (currentUser?.role !== 'admin') {
      throw new ApiError('Administrator role required.', { status: 403 })
    }
    const events = getEventsStore()
    if (events.some((e) => e.eventCode.toLowerCase() === eventInput.eventCode.toLowerCase())) {
      throw new ApiError('An event with this event code already exists.', { status: 409 })
    }
    const created = {
      id: `evt-${Date.now()}`,
      ...eventInput,
      price: Number(eventInput.price),
      availableSeats: Number(eventInput.availableSeats),
    }
    setEventsStore([created, ...events])
    return created
  },

  async updateEvent(eventId, eventInput, currentUser) {
    await delay()
    if (currentUser?.role !== 'admin') {
      throw new ApiError('Administrator role required.', { status: 403 })
    }
    const events = getEventsStore()
    const index = events.findIndex((e) => String(e.id) === String(eventId))
    if (index === -1) {
      throw new ApiError('Event not found.', { status: 404 })
    }
    const updated = {
      ...events[index],
      ...eventInput,
      id: events[index].id,
      price: Number(eventInput.price),
      availableSeats: Number(eventInput.availableSeats),
    }
    events[index] = updated
    setEventsStore(events)
    return updated
  },

  async deleteEvent(eventId, currentUser) {
    await delay()
    if (currentUser?.role !== 'admin') {
      throw new ApiError('Administrator role required.', { status: 403 })
    }
    const events = getEventsStore()
    const filtered = events.filter((e) => String(e.id) !== String(eventId))
    if (filtered.length === events.length) {
      throw new ApiError('Event not found.', { status: 404 })
    }
    setEventsStore(filtered)
    return { deleted: true }
  },

  async addSeats(eventId, seats, currentUser) {
    await delay()
    if (currentUser?.role !== 'admin') {
      throw new ApiError('Administrator role required.', { status: 403 })
    }
    const seatCount = Number(seats)
    if (!Number.isInteger(seatCount) || seatCount < 1) {
      throw new ApiError('Seat addition must be a positive whole number.', { status: 400 })
    }
    const events = getEventsStore()
    const index = events.findIndex((e) => String(e.id) === String(eventId))
    if (index === -1) {
      throw new ApiError('Event not found.', { status: 404 })
    }
    events[index] = {
      ...events[index],
      availableSeats: events[index].availableSeats + seatCount,
    }
    setEventsStore(events)
    return events[index]
  },

  async bookTickets(eventId, quantity, currentUser) {
    await delay(240)
    if (!currentUser) {
      throw new ApiError('Authentication is required to book tickets.', { status: 401 })
    }
    const qty = Number(quantity)
    if (!Number.isInteger(qty) || qty < 1) {
      throw new ApiError('Ticket quantity must be a positive whole number.', { status: 400 })
    }

    const events = getEventsStore()
    const index = events.findIndex((e) => String(e.id) === String(eventId))
    if (index === -1) {
      throw new ApiError('Event not found.', { status: 404 })
    }

    const targetEvent = events[index]
    if (isEventPast(targetEvent)) {
      throw new ApiError('Cannot book tickets for an event that has already passed.', { status: 400 })
    }
    if (targetEvent.availableSeats <= 0) {
      throw new ApiError('This event is sold out.', { status: 409 })
    }
    if (qty > targetEvent.availableSeats) {
      throw new ApiError(`Only ${targetEvent.availableSeats} seats remain available.`, { status: 409 })
    }

    const updatedEvent = {
      ...targetEvent,
      availableSeats: targetEvent.availableSeats - qty,
    }
    events[index] = updatedEvent
    setEventsStore(events)

    const booking = {
      id: `bkg-${Date.now()}`,
      bookingReference: `TSR-MOCK-${Math.floor(100000 + Math.random() * 900000)}`,
      eventId: updatedEvent.id,
      eventName: updatedEvent.name,
      eventCategory: updatedEvent.category,
      eventImageUrl: updatedEvent.imageUrl,
      eventVenue: updatedEvent.venue,
      eventDate: updatedEvent.date,
      eventTime: updatedEvent.time,
      quantity: qty,
      totalPrice: Number((updatedEvent.price * qty).toFixed(2)),
      bookingDate: new Date().toISOString(),
      status: 'CONFIRMED',
      userId: currentUser.id,
      userName: currentUser.fullName,
      userEmail: currentUser.email,
      isMock: true,
    }

    const bookings = getBookingsStore()
    setBookingsStore([booking, ...bookings])

    return {
      booking,
      updatedEvent,
      availableSeats: updatedEvent.availableSeats,
      isMock: true,
    }
  },

  async getMyBookings(currentUser) {
    await delay()
    if (!currentUser) {
      throw new ApiError('Authentication required.', { status: 401 })
    }
    const bookings = getBookingsStore()
    return bookings
      .filter((b) => b.userId === currentUser.id)
      .map((b) => ({ ...b, isMock: true }))
  },

  async cancelBooking(bookingId, currentUser) {
    await delay(200)
    if (!currentUser) {
      throw new ApiError('Authentication required.', { status: 401 })
    }
    const bookings = getBookingsStore()
    const index = bookings.findIndex((b) => String(b.id) === String(bookingId))
    if (index === -1) {
      throw new ApiError('Booking not found.', { status: 404 })
    }
    const target = bookings[index]
    if (target.userId !== currentUser.id && currentUser.role !== 'admin') {
      throw new ApiError('You are not authorized to cancel another user’s booking.', { status: 403 })
    }
    if (target.status === 'CANCELLED') {
      throw new ApiError('This booking has already been cancelled.', { status: 409 })
    }
    if (isEventPast({ date: target.eventDate, time: target.eventTime })) {
      throw new ApiError('Past event bookings cannot be cancelled.', { status: 400 })
    }

    const updatedBooking = {
      ...target,
      status: 'CANCELLED',
      isMock: true,
    }
    bookings[index] = updatedBooking
    setBookingsStore(bookings)

    const events = getEventsStore()
    const evtIndex = events.findIndex((e) => String(e.id) === String(target.eventId))
    let updatedEvent = null
    if (evtIndex !== -1) {
      events[evtIndex] = {
        ...events[evtIndex],
        availableSeats: events[evtIndex].availableSeats + target.quantity,
      }
      updatedEvent = events[evtIndex]
      setEventsStore(events)
    }

    return {
      booking: updatedBooking,
      updatedEvent,
      restoredSeats: updatedEvent ? updatedEvent.availableSeats : null,
    }
  },

  async getAllBookingsAdmin(currentUser) {
    await delay()
    if (currentUser?.role !== 'admin') {
      throw new ApiError('Administrator role required.', { status: 403 })
    }
    return getBookingsStore().map((b) => ({ ...b, isMock: true }))
  },
}
