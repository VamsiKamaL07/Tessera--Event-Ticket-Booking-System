import apiClient from './apiClient'

const DISPLAY_CATEGORY_MAP = {
  concert: 'Concerts',
  concerts: 'Concerts',
  conference: 'Conferences',
  conferences: 'Conferences',
  sports: 'Sports',
  sport: 'Sports',
  theatre: 'Theatre',
  theater: 'Theatre',
}

function normalizeDisplayCategory(rawCategory) {
  const key = String(rawCategory || 'Concerts').trim().toLowerCase()
  return DISPLAY_CATEGORY_MAP[key] || rawCategory || 'Concerts'
}

function extractDateAndTime(raw) {
  if (raw.date) {
    return {
      date: String(raw.date).split('T')[0],
      time: raw.time || raw.start_time || '19:00',
    }
  }
  const iso = raw.event_date || raw.eventDate || ''
  if (iso && String(iso).includes('T')) {
    const parsed = new Date(iso)
    if (!Number.isNaN(parsed.getTime())) {
      const year = parsed.getUTCFullYear()
      const month = String(parsed.getUTCMonth() + 1).padStart(2, '0')
      const day = String(parsed.getUTCDate()).padStart(2, '0')
      const hours = String(parsed.getUTCHours()).padStart(2, '0')
      const minutes = String(parsed.getUTCMinutes()).padStart(2, '0')
      return {
        date: `${year}-${month}-${day}`,
        time: `${hours}:${minutes}`,
      }
    }
  }
  return {
    date: iso ? String(iso).split('T')[0] : '',
    time: raw.time || raw.start_time || '19:00',
  }
}

export function normalizeEvent(raw) {
  if (!raw) return null
  const { date, time } = extractDateAndTime(raw)
  return {
    id: String(raw.id),
    eventCode: raw.event_code || raw.eventCode || '',
    name: raw.name || raw.title || '',
    venue: raw.venue || '',
    city: raw.city || '',
    state: raw.state || '',
    category: normalizeDisplayCategory(raw.category),
    date,
    time,
    price: Number(raw.ticket_price ?? raw.price ?? 0),
    availableSeats: Number(raw.seats_available ?? raw.available_seats ?? raw.availableSeats ?? 0),
    description: raw.description || '',
    imageUrl: raw.image_url || raw.imageUrl || '',
  }
}

function toEventPayload(eventInput) {
  const datePart = eventInput.date || ''
  const timePart = eventInput.time || '19:00'
  const eventDate = datePart.includes('T') ? datePart : `${datePart}T${timePart}:00Z`
  return {
    event_code: eventInput.eventCode,
    name: eventInput.name,
    venue: eventInput.venue,
    category: String(eventInput.category || 'Concerts').toLowerCase(),
    description: eventInput.description || null,
    event_date: eventDate,
    ticket_price: Number(eventInput.price).toFixed(2),
    seats_available: Number(eventInput.availableSeats),
  }
}

export const eventService = {
  async getEvents() {
    const { data } = await apiClient.get('/api/events')
    const items = Array.isArray(data) ? data : data?.items || data?.events || []
    return items.map(normalizeEvent)
  },

  async searchEvents(filters = {}) {
    const params = {}
    if (filters.query) params.name = filters.query
    if (filters.venue && filters.venue !== 'All') {
      params.venue = filters.venue
    } else if (filters.city) {
      params.venue = filters.city
    }
    if (filters.category && filters.category !== 'All') params.category = filters.category
    if (filters.dateFrom) params.start_date = filters.dateFrom
    if (filters.dateTo) params.end_date = filters.dateTo
    if (filters.minPrice !== '' && filters.minPrice !== undefined) params.min_price = filters.minPrice
    if (filters.maxPrice !== '' && filters.maxPrice !== undefined) params.max_price = filters.maxPrice
    if (filters.sortBy) params.sort_by = filters.sortBy

    const { data } = await apiClient.get('/api/events/search', { params })
    const items = Array.isArray(data) ? data : data?.items || data?.events || []
    return items.map(normalizeEvent)
  },

  async getEventById(eventId) {
    const events = await this.getEvents()
    let match = events.find((event) => String(event.id) === String(eventId))
    if (!match) {
      const allEvents = await this.searchEvents({})
      match = allEvents.find((event) => String(event.id) === String(eventId))
    }
    if (!match) {
      const error = new Error('Event not found.')
      error.status = 404
      throw error
    }
    return match
  },

  async createEvent(eventInput) {
    const { data } = await apiClient.post('/api/events', toEventPayload(eventInput))
    return normalizeEvent(data?.event || data)
  },

  async updateEvent(eventId, eventInput) {
    const { data } = await apiClient.put(`/api/events/${eventId}`, toEventPayload(eventInput))
    return normalizeEvent(data?.event || data)
  },

  async deleteEvent(eventId) {
    const { data } = await apiClient.delete(`/api/events/${eventId}`)
    return data
  },

  async bookTickets(eventId, quantity) {
    const { data } = await apiClient.post(`/api/events/${eventId}/book`, {
      tickets: Number(quantity),
    })
    const rawBooking = data?.booking || data
    const normalizedBooking = rawBooking
      ? {
          ...rawBooking,
          bookingReference:
            rawBooking.booking_reference ||
            rawBooking.bookingReference ||
            (rawBooking.id !== undefined ? `TSR-${rawBooking.id}` : 'Confirmed'),
        }
      : null
    return {
      booking: normalizedBooking,
      updatedEvent: data?.event ? normalizeEvent(data.event) : null,
      availableSeats:
        data?.event?.seats_available ??
        data?.seats_available ??
        data?.available_seats ??
        data?.event?.available_seats ??
        data?.availableSeats ??
        null,
    }
  },

  async addSeats(eventId, seats) {
    const { data } = await apiClient.post(`/api/events/${eventId}/add-seats`, {
      seats: Number(seats),
    })
    return normalizeEvent(data?.event || data)
  },
}
