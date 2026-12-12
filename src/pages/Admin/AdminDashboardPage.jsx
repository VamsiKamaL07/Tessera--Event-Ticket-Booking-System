import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Armchair,
  CalendarDays,
  CheckCircle2,
  Edit3,
  Plus,
  Search,
  Ticket,
  Trash2,
  XCircle,
} from 'lucide-react'
import { tesseraApi } from '../../services'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import {
  formatBookingDate,
  formatCurrency,
  formatEventDate,
  formatEventTime,
} from '../../utils/formatters'
import { AnimatedNumber, PageTransition } from '../../components/common/MotionPrimitives'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { ErrorState } from '../../components/common/ErrorState'
import { EventFormModal } from '../../components/forms/EventFormModal'
import { AddSeatsModal } from '../../components/forms/AddSeatsModal'

export function AdminDashboardPage() {
  const { user } = useAuth()
  const { showToast } = useToast()

  const [events, setEvents] = useState([])
  const [bookings, setBookings] = useState([])
  const [bookingsError, setBookingsError] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)

  const [activeSection, setActiveSection] = useState('events')
  const [bookingSearch, setBookingSearch] = useState('')

  // Event create/edit modal state
  const [isEventModalOpen, setIsEventModalOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)
  const [isSavingEvent, setIsSavingEvent] = useState(false)
  const [eventFormError, setEventFormError] = useState(null)

  // Add seats modal state
  const [seatsTargetEvent, setSeatsTargetEvent] = useState(null)
  const [isAddingSeats, setIsAddingSeats] = useState(false)
  const [seatsError, setSeatsError] = useState(null)

  // Delete confirmation state
  const [deleteTargetEvent, setDeleteTargetEvent] = useState(null)
  const [isDeletingEvent, setIsDeletingEvent] = useState(false)

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    setBookingsError(null)

    try {
      const [eventsResult, bookingsResult] = await Promise.allSettled([
        tesseraApi.events.getAll(),
        tesseraApi.bookings.getAllAdmin(user),
      ])

      if (eventsResult.status === 'fulfilled') {
        setEvents(eventsResult.value)
      } else {
        throw eventsResult.reason
      }

      if (bookingsResult.status === 'fulfilled') {
        setBookings(bookingsResult.value)
      } else {
        setBookings([])
        setBookingsError(
          bookingsResult.reason?.message ||
            'Admin bookings listing endpoint is unavailable on the configured backend.'
        )
      }
    } catch (err) {
      setLoadError(err.message || 'Unable to load admin dashboard data.')
    } finally {
      setIsLoading(false)
    }
  }, [user])

  useEffect(() => {
    loadDashboardData()
  }, [loadDashboardData])

  const metrics = useMemo(() => {
    const totalEvents = events.length
    const availableSeats = events.reduce((sum, e) => sum + (Number(e.availableSeats) || 0), 0)
    const totalBookings = bookings.length
    const confirmedBookings = bookings.filter(
      (b) => String(b.status).toUpperCase() === 'CONFIRMED'
    ).length
    const cancelledBookings = bookings.filter(
      (b) => String(b.status).toUpperCase() === 'CANCELLED'
    ).length

    return {
      totalEvents,
      totalBookings,
      confirmedBookings,
      cancelledBookings,
      availableSeats,
    }
  }, [events, bookings])

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase()
    if (!q) return bookings
    return bookings.filter(
      (b) =>
        b.bookingReference.toLowerCase().includes(q) ||
        b.eventName.toLowerCase().includes(q) ||
        (b.userName || '').toLowerCase().includes(q) ||
        (b.userEmail || '').toLowerCase().includes(q) ||
        String(b.status).toLowerCase().includes(q)
    )
  }, [bookings, bookingSearch])

  const handleOpenCreate = () => {
    setEditingEvent(null)
    setEventFormError(null)
    setIsEventModalOpen(true)
  }

  const handleOpenEdit = (event) => {
    setEditingEvent(event)
    setEventFormError(null)
    setIsEventModalOpen(true)
  }

  const handleSaveEvent = async (values) => {
    setEventFormError(null)
    setIsSavingEvent(true)
    try {
      if (editingEvent) {
        const updated = await tesseraApi.events.update(editingEvent.id, values, user)
        setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)))
        showToast({
          type: 'success',
          title: 'Event updated',
          description: `"${updated.name}" changes saved.`,
        })
      } else {
        const created = await tesseraApi.events.create(values, user)
        setEvents((prev) => [created, ...prev])
        showToast({
          type: 'success',
          title: 'Event created',
          description: `"${created.name}" is now listed in the catalog.`,
        })
      }
      setIsEventModalOpen(false)
      setEditingEvent(null)
    } catch (err) {
      setEventFormError(err.message || 'Unable to save event.')
    } finally {
      setIsSavingEvent(false)
    }
  }

  const handleDeleteEvent = async () => {
    if (!deleteTargetEvent) return
    setIsDeletingEvent(true)
    try {
      await tesseraApi.events.delete(deleteTargetEvent.id, user)
      setEvents((prev) => prev.filter((e) => e.id !== deleteTargetEvent.id))
      showToast({
        type: 'success',
        title: 'Event deleted',
        description: `"${deleteTargetEvent.name}" has been removed.`,
      })
      setDeleteTargetEvent(null)
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Delete failed',
        description: err.message || 'Could not delete event.',
      })
    } finally {
      setIsDeletingEvent(false)
    }
  }

  const handleAddSeats = async ({ seats }) => {
    if (!seatsTargetEvent) return
    setSeatsError(null)
    setIsAddingSeats(true)
    try {
      const updated = await tesseraApi.events.addSeats(seatsTargetEvent.id, seats, user)
      setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)))
      showToast({
        type: 'success',
        title: 'Seats added',
        description: `Added ${seats} seats to "${updated.name}".`,
      })
      setSeatsTargetEvent(null)
    } catch (err) {
      setSeatsError(err.message || 'Could not add seats.')
    } finally {
      setIsAddingSeats(false)
    }
  }

  const statCards = [
    {
      label: 'Total Events',
      value: metrics.totalEvents,
      icon: CalendarDays,
      tone: 'bg-[#DBEAFE] text-[#2563EB]',
    },
    {
      label: 'Total Bookings',
      value: metrics.totalBookings,
      icon: Ticket,
      tone: 'bg-[#F7FAFF] text-[#172554]',
    },
    {
      label: 'Confirmed Bookings',
      value: metrics.confirmedBookings,
      icon: CheckCircle2,
      tone: 'bg-[#16A34A]/10 text-[#16A34A]',
    },
    {
      label: 'Cancelled Bookings',
      value: metrics.cancelledBookings,
      icon: XCircle,
      tone: 'bg-[#DC2626]/10 text-[#DC2626]',
    },
    {
      label: 'Available Seats',
      value: metrics.availableSeats,
      icon: Armchair,
      tone: 'bg-[#DBEAFE] text-[#1D4ED8]',
    },
  ]

  return (
    <PageTransition className="bg-[#F7FAFF]/55 py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Administration
            </p>
            <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#172554]">
              Admin Dashboard
            </h1>
            <p className="mt-1.5 text-sm text-[#64748B]">
              Manage events, seat allocations, and monitor bookings across the platform.
            </p>
          </div>
          <Button onClick={handleOpenCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Event
          </Button>
        </div>

        {loadError ? (
          <div className="mt-8">
            <ErrorState
              title="Unable to load admin data"
              message={loadError}
              onRetry={loadDashboardData}
            />
          </div>
        ) : (
          <>
            {/* Overview Cards */}
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {statCards.map((card) => {
                const Icon = card.icon
                return (
                  <div
                    key={card.label}
                    className="rounded-2xl border border-[#E8EEF7] bg-white p-5 shadow-[0_1px_2px_rgba(23,37,84,0.03)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#64748B]">{card.label}</span>
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.tone}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <p className="mt-3 text-2xl font-bold text-[#172554]">
                      {isLoading ? (
                        <span className="inline-block h-7 w-12 animate-pulse rounded bg-[#E8EEF7]" />
                      ) : (
                        <AnimatedNumber value={card.value} />
                      )}
                    </p>
                  </div>
                )
              })}
            </div>

            {/* Management Tabs */}
            <div
              role="tablist"
              aria-label="Admin management sections"
              className="mt-8 flex items-center gap-2 border-b border-[#E8EEF7] pb-4"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeSection === 'events'}
                onClick={() => setActiveSection('events')}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                  activeSection === 'events'
                    ? 'bg-[#2563EB] text-white'
                    : 'border border-[#E8EEF7] bg-white text-[#64748B] hover:text-[#172554]'
                }`}
              >
                Event Management ({events.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeSection === 'bookings'}
                onClick={() => setActiveSection('bookings')}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                  activeSection === 'bookings'
                    ? 'bg-[#2563EB] text-white'
                    : 'border border-[#E8EEF7] bg-white text-[#64748B] hover:text-[#172554]'
                }`}
              >
                Bookings Management ({bookings.length})
              </button>
            </div>

            {activeSection === 'events' ? (
              <section className="mt-6 overflow-hidden rounded-2xl border border-[#E8EEF7] bg-white shadow-[0_1px_2px_rgba(23,37,84,0.03)]">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="border-b border-[#E8EEF7] bg-[#F7FAFF] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                      <tr>
                        <th className="px-5 py-3.5">Event</th>
                        <th className="px-5 py-3.5">Category</th>
                        <th className="px-5 py-3.5">Schedule</th>
                        <th className="px-5 py-3.5">Price</th>
                        <th className="px-5 py-3.5">Seats</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8EEF7]">
                      {isLoading ? (
                        Array.from({ length: 4 }).map((_, i) => (
                          <tr key={i}>
                            <td colSpan={6} className="px-5 py-4">
                              <div className="h-5 w-full animate-pulse rounded bg-[#F7FAFF]" />
                            </td>
                          </tr>
                        ))
                      ) : events.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-5 py-10 text-center text-[#64748B]">
                            No events created yet. Click &ldquo;Create Event&rdquo; to publish one.
                          </td>
                        </tr>
                      ) : (
                        events.map((evt) => (
                          <tr key={evt.id} className="hover:bg-[#F7FAFF]/50">
                            <td className="px-5 py-4">
                              <p className="font-semibold text-[#172554]">{evt.name}</p>
                              <p className="mt-0.5 text-xs text-[#64748B]">
                                <span className="font-mono">{evt.eventCode}</span> &middot; {evt.venue}
                              </p>
                            </td>
                            <td className="px-5 py-4">
                              <Badge tone="blue">{evt.category}</Badge>
                            </td>
                            <td className="px-5 py-4 text-xs text-[#64748B]">
                              <p className="font-medium text-[#172554]">
                                {formatEventDate(evt.date)}
                              </p>
                              <p>{formatEventTime(evt.time)}</p>
                            </td>
                            <td className="px-5 py-4 font-semibold text-[#172554]">
                              {formatCurrency(evt.price)}
                            </td>
                            <td className="px-5 py-4">
                              <Badge tone={evt.availableSeats > 0 ? 'success' : 'danger'}>
                                {evt.availableSeats} left
                              </Badge>
                            </td>
                            <td className="px-5 py-4 text-right">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setSeatsError(null)
                                    setSeatsTargetEvent(evt)
                                  }}
                                >
                                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                  Add Seats
                                </Button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenEdit(evt)}
                                  aria-label={`Edit ${evt.name}`}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8EEF7] text-[#172554] transition-colors hover:border-[#2563EB]/40 hover:bg-[#F7FAFF]"
                                >
                                  <Edit3 className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTargetEvent(evt)}
                                  aria-label={`Delete ${evt.name}`}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DC2626]/25 text-[#DC2626] transition-colors hover:bg-[#DC2626]/5"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : (
              <section className="mt-6 space-y-4">
                {bookingsError ? (
                  <div className="rounded-2xl border border-[#E8EEF7] bg-white p-6 text-sm text-[#64748B]">
                    <p className="font-semibold text-[#172554]">
                      Admin bookings feed unavailable
                    </p>
                    <p className="mt-1">{bookingsError}</p>
                  </div>
                ) : (
                  <>
                    <div className="relative max-w-md">
                      <label htmlFor="admin-booking-search" className="sr-only">
                        Search bookings
                      </label>
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                        aria-hidden="true"
                      />
                      <input
                        id="admin-booking-search"
                        type="search"
                        value={bookingSearch}
                        onChange={(e) => setBookingSearch(e.target.value)}
                        placeholder="Search by reference, attendee, email, or event..."
                        className="h-11 w-full rounded-xl border border-[#E8EEF7] bg-white pr-4 pl-10 text-sm text-[#172554] focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-[#E8EEF7] bg-white shadow-[0_1px_2px_rgba(23,37,84,0.03)]">
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left text-sm">
                          <thead className="border-b border-[#E8EEF7] bg-[#F7FAFF] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                            <tr>
                              <th className="px-5 py-3.5">Reference</th>
                              <th className="px-5 py-3.5">Event</th>
                              <th className="px-5 py-3.5">Customer</th>
                              <th className="px-5 py-3.5">Tickets</th>
                              <th className="px-5 py-3.5">Total</th>
                              <th className="px-5 py-3.5">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E8EEF7]">
                            {filteredBookings.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="px-5 py-10 text-center text-[#64748B]">
                                  No bookings match your search.
                                </td>
                              </tr>
                            ) : (
                              filteredBookings.map((booking) => {
                                const isCancelled =
                                  String(booking.status).toUpperCase() === 'CANCELLED'
                                return (
                                  <tr key={booking.id} className="hover:bg-[#F7FAFF]/50">
                                    <td className="px-5 py-4 font-mono text-xs font-semibold text-[#2563EB]">
                                      {booking.bookingReference}
                                    </td>
                                    <td className="px-5 py-4">
                                      <p className="font-semibold text-[#172554]">
                                        {booking.eventName}
                                      </p>
                                      <p className="text-xs text-[#64748B]">
                                        {formatBookingDate(booking.bookingDate)}
                                      </p>
                                    </td>
                                    <td className="px-5 py-4">
                                      <p className="font-medium text-[#172554]">
                                        {booking.userName || 'Registered User'}
                                      </p>
                                      <p className="text-xs text-[#64748B]">
                                        {booking.userEmail || '—'}
                                      </p>
                                    </td>
                                    <td className="px-5 py-4 font-medium text-[#172554]">
                                      {booking.quantity}
                                    </td>
                                    <td className="px-5 py-4 font-semibold text-[#172554]">
                                      {formatCurrency(booking.totalPrice)}
                                    </td>
                                    <td className="px-5 py-4">
                                      <Badge tone={isCancelled ? 'danger' : 'success'}>
                                        {isCancelled ? 'Cancelled' : 'Confirmed'}
                                      </Badge>
                                    </td>
                                  </tr>
                                )
                              })
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </>
                )}
              </section>
            )}
          </>
        )}
      </div>

      <EventFormModal
        isOpen={isEventModalOpen}
        onClose={() => !isSavingEvent && setIsEventModalOpen(false)}
        onSubmit={handleSaveEvent}
        initialEvent={editingEvent}
        isSubmitting={isSavingEvent}
        apiError={eventFormError}
      />

      <AddSeatsModal
        isOpen={Boolean(seatsTargetEvent)}
        onClose={() => !isAddingSeats && setSeatsTargetEvent(null)}
        onSubmit={handleAddSeats}
        event={seatsTargetEvent}
        isSubmitting={isAddingSeats}
        apiError={seatsError}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTargetEvent)}
        onClose={() => !isDeletingEvent && setDeleteTargetEvent(null)}
        onConfirm={handleDeleteEvent}
        isLoading={isDeletingEvent}
        title="Delete Event?"
        message={
          deleteTargetEvent
            ? `Are you sure you want to permanently delete "${deleteTargetEvent.name}"? This action is enforced by the backend and cannot be undone.`
            : ''
        }
        confirmLabel="Delete Event"
        cancelLabel="Cancel"
      />
    </PageTransition>
  )
}
