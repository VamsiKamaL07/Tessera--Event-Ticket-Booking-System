import apiClient from './apiClient'
import { normalizeEvent } from './eventService'

export function normalizeBooking(raw) {
  if (!raw) return null
  const event = raw.event ? normalizeEvent(raw.event) : null
  const rawStatus = String(raw.status || 'CONFIRMED').toUpperCase()

  return {
    id: String(raw.id),
    bookingReference: raw.booking_reference || raw.bookingReference || `TSR-${raw.id}`,
    eventId: String(raw.event_id || raw.eventId || event?.id || ''),
    eventName: raw.event_name || raw.eventName || event?.name || 'Event',
    eventCategory: raw.event_category || raw.eventCategory || event?.category || 'Concerts',
    eventImageUrl: raw.event_image_url || raw.eventImageUrl || event?.imageUrl || '',
    eventVenue: raw.event_venue || raw.eventVenue || event?.venue || '',
    eventDate: raw.event_date || raw.eventDate || event?.date || '',
    eventTime: raw.event_time || raw.eventTime || event?.time || '',
    quantity: Number(raw.quantity ?? raw.tickets ?? raw.ticket_count ?? 1),
    totalPrice: Number(raw.total_price ?? raw.totalPrice ?? 0),
    bookingDate: raw.booking_date || raw.bookingDate || raw.booked_at || raw.created_at || '',
    status: rawStatus,
    userId: raw.user_id || raw.userId || null,
    userName: raw.user_name || raw.userName || raw.user?.full_name || '',
    userEmail: raw.user_email || raw.userEmail || raw.user?.email || '',
    canCancel:
      typeof raw.can_cancel === 'boolean'
        ? raw.can_cancel
        : typeof raw.canCancel === 'boolean'
          ? raw.canCancel
          : null,
  }
}

export const bookingService = {
  async getMyBookings() {
    const { data } = await apiClient.get('/api/bookings/me')
    const items = Array.isArray(data) ? data : data?.items || data?.bookings || []
    return items.map(normalizeBooking)
  },

  async cancelBooking(bookingId) {
    const { data } = await apiClient.post(`/api/bookings/${bookingId}/cancel`)
    return {
      booking: normalizeBooking(data?.booking || data),
      updatedEvent: data?.event ? normalizeEvent(data.event) : null,
      restoredSeats:
        data?.event?.seats_available ??
        data?.seats_available ??
        data?.available_seats ??
        data?.event?.available_seats ??
        data?.restored_seats ??
        null,
    }
  },

  /**
   * Assumed admin bookings endpoint for Admin Dashboard -> Bookings Management.
   * Requires backend implementation with admin role authorization.
   */
  async getAllBookingsAdmin() {
    const { data } = await apiClient.get('/api/bookings')
    const items = Array.isArray(data) ? data : data?.items || data?.bookings || []
    return items.map(normalizeBooking)
  },
}
