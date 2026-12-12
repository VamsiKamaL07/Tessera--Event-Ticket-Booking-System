import { IS_MOCK_MODE } from './apiClient'
import { authService } from './authService'
import { eventService } from './eventService'
import { bookingService } from './bookingService'
import { mockBackend } from '../mocks/mockBackend'

/**
 * Centralized gateway separating real FastAPI services from the isolated
 * development mock adapter. Production API modules never embed mock logic.
 */
export const tesseraApi = {
  isMockMode: IS_MOCK_MODE,

  auth: {
    register: (payload) =>
      IS_MOCK_MODE ? mockBackend.register(payload) : authService.register(payload),
    login: (payload) =>
      IS_MOCK_MODE ? mockBackend.login(payload) : authService.login(payload),
    loginAsMockPreviewRole: (role) => {
      if (!IS_MOCK_MODE) {
        throw new Error('Mock preview login is disabled when a backend API is configured.')
      }
      return mockBackend.loginAsMockPreviewRole(role)
    },
  },

  events: {
    getAll: () => (IS_MOCK_MODE ? mockBackend.getEvents() : eventService.getEvents()),
    search: (filters) =>
      IS_MOCK_MODE ? mockBackend.searchEvents(filters) : eventService.searchEvents(filters),
    getById: (id) => (IS_MOCK_MODE ? mockBackend.getEventById(id) : eventService.getEventById(id)),
    create: (payload, currentUser) =>
      IS_MOCK_MODE ? mockBackend.createEvent(payload, currentUser) : eventService.createEvent(payload),
    update: (id, payload, currentUser) =>
      IS_MOCK_MODE
        ? mockBackend.updateEvent(id, payload, currentUser)
        : eventService.updateEvent(id, payload),
    delete: (id, currentUser) =>
      IS_MOCK_MODE ? mockBackend.deleteEvent(id, currentUser) : eventService.deleteEvent(id),
    book: (id, quantity, currentUser) =>
      IS_MOCK_MODE
        ? mockBackend.bookTickets(id, quantity, currentUser)
        : eventService.bookTickets(id, quantity),
    addSeats: (id, seats, currentUser) =>
      IS_MOCK_MODE
        ? mockBackend.addSeats(id, seats, currentUser)
        : eventService.addSeats(id, seats),
  },

  bookings: {
    getMine: (currentUser) =>
      IS_MOCK_MODE ? mockBackend.getMyBookings(currentUser) : bookingService.getMyBookings(),
    cancel: (bookingId, currentUser) =>
      IS_MOCK_MODE
        ? mockBackend.cancelBooking(bookingId, currentUser)
        : bookingService.cancelBooking(bookingId),
    getAllAdmin: (currentUser) =>
      IS_MOCK_MODE
        ? mockBackend.getAllBookingsAdmin(currentUser)
        : bookingService.getAllBookingsAdmin(),
  },
}

export { authService, eventService, bookingService }
