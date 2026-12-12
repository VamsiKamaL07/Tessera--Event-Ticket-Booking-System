import apiClient from './apiClient'

export function normalizeEvent(raw) {
  if (!raw) return null
  return {
    id: String(raw.id),
    eventCode: raw.event_code || raw.eventCode || '',
    name: raw.name || raw.title || '',
    venue: raw.venue || '',
    city: raw.city || '',
    state: raw.state || '',
    category: raw.category || 'Concerts',
    date: raw.date ? String(raw.date).split('T')[0] : '',
    time: raw.time || raw.start_time || '19:00',
    price: Number(raw.price ?? raw.ticket_price ?? 0),
    availableSeats: Number(raw.available_seats ?? raw.availableSeats ?? 0),
    description: raw.description || '',
    imageUrl: raw.image_url || raw.imageUrl || '',
  }
}

function toEventPayload(eventInput) {
  return {
    event_code: eventInput.eventCode,
    name: eventInput.name,
    venue: eventInput.venue,
    category: eventInput.category,
    date: eventInput.date,
    time: eventInput.time,
    price: Number(eventInput.price),
    available_seats: Number(eventInput.availableSeats),
    description: eventInput.description,
    image_url: eventInput.imageUrl || null,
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
    if (filters.query) params.q = filters.query
    if (filters.city) params.city = filters.city
    if (filters.category && filters.category !== 'All') params.category = filters.category
    if (filters.venue && filters.venue !== 'All') params.venue = filters.venue
    if (filters.dateFrom) params.date_from = filters.dateFrom
    if (filters.dateTo) params.date_to = filters.dateTo
    if (filters.minPrice !== '' && filters.minPrice !== undefined) params.min_price = filters.minPrice
    if (filters.maxPrice !== '' && filters.maxPrice !== undefined) params.max_price = filters.maxPrice
    if (filters.sortBy) params.sort_by = filters.sortBy

    const { data } = await apiClient.get('/api/events/search', { params })
    const items = Array.isArray(data) ? data : data?.items || data?.events || []
    return items.map(normalizeEvent)
  },

  async getEventById(eventId) {
    const events = await this.getEvents()
    const match = events.find((event) => String(event.id) === String(eventId))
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
      quantity: Number(quantity),
    })
    return {
      booking: data?.booking || data,
      updatedEvent: data?.event ? normalizeEvent(data.event) : null,
      availableSeats:
        data?.available_seats ?? data?.event?.available_seats ?? data?.availableSeats ?? null,
    }
  },

  async addSeats(eventId, seats) {
    const { data } = await apiClient.post(`/api/events/${eventId}/add-seats`, {
      seats: Number(seats),
    })
    return normalizeEvent(data?.event || data)
  },
}
