import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Ticket } from 'lucide-react'
import { tesseraApi } from '../../services'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { isEventPast } from '../../utils/formatters'
import { PageTransition } from '../../components/common/MotionPrimitives'
import { BookingCard } from '../../components/bookings/BookingCard'
import { BookingRowSkeleton } from '../../components/common/Skeletons'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { EmptyState, ErrorState } from '../../components/common/ErrorState'

const TABS = [
  { id: 'all', label: 'All Bookings' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
  { id: 'cancelled', label: 'Cancelled' },
]

export function MyBookingsPage() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [bookings, setBookings] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('all')

  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancellingId, setCancellingId] = useState(null)

  const loadBookings = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const items = await tesseraApi.bookings.getMine(user)
      setBookings(items)
    } catch (err) {
      setError(err.message || 'Unable to load your bookings.')
    } finally {
      setIsLoading(false)
    }
  }, [user])

  useEffect(() => {
    loadBookings()
  }, [loadBookings])

  const categorized = useMemo(() => {
    const upcoming = []
    const past = []
    const cancelled = []

    for (const booking of bookings) {
      if (String(booking.status).toUpperCase() === 'CANCELLED') {
        cancelled.push(booking)
      } else if (isEventPast({ date: booking.eventDate, time: booking.eventTime })) {
        past.push(booking)
      } else {
        upcoming.push(booking)
      }
    }

    return { upcoming, past, cancelled }
  }, [bookings])

  const handleConfirmCancel = async () => {
    if (!cancelTarget || cancellingId) return
    const targetId = cancelTarget.id
    setCancellingId(targetId)

    try {
      const result = await tesseraApi.bookings.cancel(targetId, user)
      setBookings((prev) =>
        prev.map((item) => {
          if (item.id !== targetId) return item
          const updated = result.booking || {}
          return {
            ...item,
            bookingReference: updated.bookingReference || item.bookingReference,
            eventName:
              updated.eventName && updated.eventName !== 'Event'
                ? updated.eventName
                : item.eventName,
            eventImageUrl: updated.eventImageUrl || item.eventImageUrl,
            eventVenue: updated.eventVenue || item.eventVenue,
            eventDate: updated.eventDate || item.eventDate,
            eventTime: updated.eventTime || item.eventTime,
            quantity: updated.quantity || item.quantity,
            totalPrice: updated.totalPrice || item.totalPrice,
            bookingDate: updated.bookingDate || item.bookingDate,
            status: 'CANCELLED',
            canCancel: false,
          }
        })
      )

      const seatsNote =
        typeof result.restoredSeats === 'number'
          ? ` Updated event availability: ${result.restoredSeats} seats.`
          : ''

      showToast({
        type: 'success',
        title: 'Booking cancelled',
        description: `Reservation ${cancelTarget.bookingReference} has been cancelled.${seatsNote}`,
      })
      setCancelTarget(null)
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Cancellation failed',
        description: err.message || 'Could not cancel this booking.',
      })
    } finally {
      setCancellingId(null)
    }
  }

  const renderSection = (title, items, emptyMessage) => (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-[#172554]">
          {title}{' '}
          <span className="ml-1 text-sm font-medium text-[#64748B]">({items.length})</span>
        </h2>
      </div>
      {items.length === 0 ? (
        <div className="rounded-2xl border border-[#E8EEF7] bg-white px-6 py-8 text-center text-sm text-[#64748B]">
          {emptyMessage}
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onRequestCancel={setCancelTarget}
              isCancelling={cancellingId === booking.id}
            />
          ))}
        </div>
      )}
    </section>
  )

  return (
    <PageTransition className="bg-[#F7FAFF]/55 py-10 sm:py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Your Reservations
            </p>
            <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#172554]">
              My Bookings
            </h1>
            <p className="mt-1.5 text-sm text-[#64748B]">
              View upcoming tickets, past attendance, and manage eligible cancellations.
            </p>
          </div>
          <Link
            to="/events"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#2563EB] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
          >
            Browse More Events
          </Link>
        </div>

        {/* Filter Tabs */}
        <div
          role="tablist"
          aria-label="Booking categories"
          className="mt-7 flex flex-wrap gap-2 border-b border-[#E8EEF7] pb-4"
        >
          {TABS.map((tab) => {
            const count =
              tab.id === 'all'
                ? bookings.length
                : categorized[tab.id]?.length ?? 0
            const isSelected = activeTab === tab.id

            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  isSelected
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'border border-[#E8EEF7] bg-white text-[#64748B] hover:text-[#172554]'
                }`}
              >
                {tab.label}
                <span
                  className={`rounded-md px-1.5 py-0.5 text-xs ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-[#F7FAFF] text-[#64748B]'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-8 space-y-10">
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <BookingRowSkeleton key={idx} />
              ))}
            </div>
          ) : error ? (
            <ErrorState
              title="Unable to load bookings"
              message={error}
              onRetry={loadBookings}
            />
          ) : bookings.length === 0 ? (
            <EmptyState
              icon={Ticket}
              title="No bookings yet"
              message="When you reserve tickets for an upcoming event, your booking details will appear here."
              actionLabel="Explore Events"
              onAction={() => navigate('/events')}
            />
          ) : activeTab === 'all' ? (
            <>
              {renderSection(
                'Upcoming Bookings',
                categorized.upcoming,
                'You have no upcoming reservations.'
              )}
              {renderSection(
                'Past Bookings',
                categorized.past,
                'No past events on your account.'
              )}
              {renderSection(
                'Cancelled Bookings',
                categorized.cancelled,
                'You have no cancelled bookings.'
              )}
            </>
          ) : activeTab === 'upcoming' ? (
            renderSection(
              'Upcoming Bookings',
              categorized.upcoming,
              'You have no upcoming reservations.'
            )
          ) : activeTab === 'past' ? (
            renderSection('Past Bookings', categorized.past, 'No past events on your account.')
          ) : (
            renderSection(
              'Cancelled Bookings',
              categorized.cancelled,
              'You have no cancelled bookings.'
            )
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => !cancellingId && setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        isLoading={Boolean(cancellingId)}
        title="Cancel this booking?"
        message={
          cancelTarget
            ? `Are you sure you want to cancel reservation ${cancelTarget.bookingReference} for "${cancelTarget.eventName}" (${cancelTarget.quantity} ${cancelTarget.quantity === 1 ? 'ticket' : 'tickets'})? Released seats will return to the event inventory.`
            : ''
        }
        confirmLabel="Confirm Cancellation"
        cancelLabel="Keep Booking"
      />
    </PageTransition>
  )
}
