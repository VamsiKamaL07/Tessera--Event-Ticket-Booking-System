import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Clock,
  Hash,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Ticket,
  Users,
} from 'lucide-react'
import { tesseraApi } from '../../services'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import {
  formatCurrency,
  formatEventDate,
  formatEventTime,
  isEventPast,
} from '../../utils/formatters'
import { validateTicketQuantity } from '../../utils/validation'
import { PageTransition, SuccessCheckmark } from '../../components/common/MotionPrimitives'
import { EventImage } from '../../components/common/EventImage'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { Modal } from '../../components/common/Modal'
import { ErrorState } from '../../components/common/ErrorState'

export function EventDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, isAuthenticated } = useAuth()
  const { showToast } = useToast()

  const [event, setEvent] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)

  const [quantity, setQuantity] = useState(1)
  const [quantityError, setQuantityError] = useState(null)

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false)
  const [isBookingSubmitting, setIsBookingSubmitting] = useState(false)
  const [bookingError, setBookingError] = useState(null)
  const [confirmedResult, setConfirmedResult] = useState(null)

  const loadEvent = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const fetched = await tesseraApi.events.getById(id)
      setEvent(fetched)
      setQuantity(1)
      setQuantityError(null)
    } catch (err) {
      setLoadError(err.message || 'Unable to load event details.')
    } finally {
      setIsLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadEvent()
  }, [loadEvent])

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-6 w-32 animate-pulse rounded bg-[#E8EEF7]" />
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="aspect-[16/9] w-full animate-pulse rounded-2xl bg-[#E8EEF7]" />
            <div className="h-10 w-3/4 animate-pulse rounded bg-[#E8EEF7]" />
            <div className="h-28 w-full animate-pulse rounded bg-[#F7FAFF]" />
          </div>
          <div className="lg:col-span-5">
            <div className="h-96 w-full animate-pulse rounded-2xl bg-[#F7FAFF]" />
          </div>
        </div>
      </div>
    )
  }

  if (loadError || !event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState
          title="Event unavailable"
          message={loadError || 'This event could not be found.'}
          onRetry={loadEvent}
        />
        <div className="mt-6 text-center">
          <Link to="/events" className="text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8]">
            &larr; Back to Explore Events
          </Link>
        </div>
      </div>
    )
  }

  const past = isEventPast(event)
  const soldOut = event.availableSeats <= 0
  const cannotBook = past || soldOut

  const handleDecrement = () => {
    if (cannotBook) return
    const next = Math.max(1, quantity - 1)
    setQuantity(next)
    setQuantityError(null)
  }

  const handleIncrement = () => {
    if (cannotBook) return
    if (quantity >= event.availableSeats) {
      setQuantityError(`Maximum ${event.availableSeats} seats available.`)
      return
    }
    const next = quantity + 1
    setQuantity(next)
    setQuantityError(null)
  }

  const handleQuantityInput = (e) => {
    const raw = e.target.value
    if (raw === '') {
      setQuantity('')
      setQuantityError('Enter a whole number of tickets.')
      return
    }
    const parsed = Number(raw)
    if (!Number.isInteger(parsed) || parsed < 1) {
      setQuantity(parsed)
      setQuantityError('Ticket quantity must be a positive whole number.')
      return
    }
    if (parsed > event.availableSeats) {
      setQuantity(parsed)
      setQuantityError(`Only ${event.availableSeats} seats are available.`)
      return
    }
    setQuantity(parsed)
    setQuantityError(null)
  }

  const handleOpenBooking = () => {
    setBookingError(null)
    if (cannotBook) return

    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } })
      return
    }

    const validation = validateTicketQuantity(Number(quantity), event.availableSeats, {
      isPast: past,
    })
    if (!validation.valid) {
      setQuantityError(validation.error)
      return
    }

    setConfirmedResult(null)
    setIsConfirmModalOpen(true)
  }

  const handleConfirmBooking = async () => {
    setBookingError(null)
    const validation = validateTicketQuantity(Number(quantity), event.availableSeats, {
      isPast: past,
    })
    if (!validation.valid) {
      setBookingError(validation.error)
      return
    }

    setIsBookingSubmitting(true)
    try {
      const response = await tesseraApi.events.book(event.id, Number(quantity), user)

      if (response.updatedEvent) {
        setEvent(response.updatedEvent)
      } else if (typeof response.availableSeats === 'number') {
        setEvent((prev) => ({ ...prev, availableSeats: response.availableSeats }))
      }

      setConfirmedResult(response)
      setQuantity(1)
      showToast({
        type: 'success',
        title: response.isMock ? 'Preview reservation recorded' : 'Booking confirmed',
        description: `Reserved ${quantity} ${quantity === 1 ? 'ticket' : 'tickets'} for ${event.name}.`,
      })
    } catch (err) {
      setBookingError(err.message || 'Unable to complete booking. Please try again.')
      showToast({
        type: 'error',
        title: 'Booking failed',
        description: err.message || 'Unable to complete booking.',
      })
    } finally {
      setIsBookingSubmitting(false)
    }
  }

  const numericQty = typeof quantity === 'number' && quantity > 0 ? quantity : 0
  const totalAmount = numericQty * event.price

  const bookButtonLabel = past
    ? 'Event Passed'
    : soldOut
      ? 'Sold Out'
      : !isAuthenticated
        ? 'Sign in to Book Tickets'
        : 'Book Tickets'

  return (
    <PageTransition className="bg-[#F7FAFF]/55 py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#64748B] transition-colors hover:text-[#2563EB]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Explore Events
        </Link>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Banner & Event Metadata */}
          <div className="space-y-6 lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-[#E8EEF7] bg-white shadow-[0_8px_24px_rgba(23,37,84,0.05)]">
              <div className="aspect-[16/9] w-full bg-[#F7FAFF]">
                <EventImage
                  src={event.imageUrl}
                  category={event.category}
                  alt={event.name}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8EEF7] bg-white p-6 shadow-[0_1px_2px_rgba(23,37,84,0.03)] sm:p-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge tone="blue">{event.category}</Badge>
                <Badge tone="neutral" className="font-mono">
                  <Hash className="h-3 w-3" aria-hidden="true" />
                  {event.eventCode}
                </Badge>
                {past && <Badge tone="neutral">Past Event</Badge>}
                {!past && soldOut && <Badge tone="danger">Sold Out</Badge>}
              </div>

              <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#172554] sm:text-3xl">
                {event.name}
              </h1>

              <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-[#E8EEF7] bg-[#F7FAFF]/70 p-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-[#64748B]">Date</p>
                    <p className="text-sm font-semibold text-[#172554]">
                      {formatEventDate(event.date)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-[#64748B]">Start Time</p>
                    <p className="text-sm font-semibold text-[#172554]">
                      {formatEventTime(event.time)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-[#64748B]">Venue</p>
                    <p className="text-sm font-semibold text-[#172554]">{event.venue}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-[#64748B]">Available Seats</p>
                    <p className="text-sm font-semibold text-[#172554]">
                      {event.availableSeats} {event.availableSeats === 1 ? 'seat' : 'seats'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h2 className="text-base font-semibold text-[#172554]">About this event</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#64748B]">
                  {event.description}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Booking Interface */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-[#E8EEF7] bg-white p-6 shadow-[0_8px_24px_rgba(23,37,84,0.06)]">
              <div className="flex items-baseline justify-between border-b border-[#E8EEF7] pb-5">
                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                    Ticket Price
                  </span>
                  <p className="mt-0.5 text-2xl font-bold text-[#172554]">
                    {formatCurrency(event.price)}
                    <span className="text-sm font-normal text-[#64748B]"> / ticket</span>
                  </p>
                </div>

                <Badge tone={past ? 'neutral' : soldOut ? 'danger' : 'success'}>
                  {past
                    ? 'Event Ended'
                    : soldOut
                      ? 'Sold Out'
                      : `${event.availableSeats} left`}
                </Badge>
              </div>

              <div className="mt-5 space-y-5">
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="ticket-quantity-input"
                      className="text-sm font-semibold text-[#172554]"
                    >
                      Ticket Quantity
                    </label>
                    <span className="text-xs text-[#64748B]">
                      Max {Math.max(0, event.availableSeats)} available
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Decrease ticket quantity"
                      disabled={cannotBook || numericQty <= 1}
                      onClick={handleDecrement}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8EEF7] bg-[#F7FAFF] text-[#172554] transition-colors hover:border-[#2563EB]/40 hover:bg-white disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <input
                      id="ticket-quantity-input"
                      type="number"
                      min="1"
                      max={Math.max(1, event.availableSeats)}
                      step="1"
                      disabled={cannotBook}
                      value={quantity}
                      onChange={handleQuantityInput}
                      aria-label="Ticket quantity"
                      className="h-11 flex-1 rounded-xl border border-[#E8EEF7] bg-white text-center text-base font-bold text-[#172554] focus:border-[#2563EB] focus:outline-none disabled:bg-[#F7FAFF] disabled:text-[#64748B]"
                    />

                    <button
                      type="button"
                      aria-label="Increase ticket quantity"
                      disabled={cannotBook || numericQty >= event.availableSeats}
                      onClick={handleIncrement}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8EEF7] bg-[#F7FAFF] text-[#172554] transition-colors hover:border-[#2563EB]/40 hover:bg-white disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {quantityError && (
                    <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-[#DC2626]">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {quantityError}
                    </p>
                  )}
                </div>

                {/* Booking Summary */}
                <div className="space-y-2.5 rounded-xl border border-[#E8EEF7] bg-[#F7FAFF]/70 p-4 text-sm">
                  <div className="flex items-center justify-between text-[#64748B]">
                    <span>
                      {numericQty} &times; {formatCurrency(event.price)}
                    </span>
                    <span className="font-medium text-[#172554]">
                      {formatCurrency(totalAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-[#E8EEF7] pt-2.5">
                    <span className="font-semibold text-[#172554]">Total</span>
                    <span className="text-lg font-bold text-[#172554]">
                      {formatCurrency(totalAmount)}
                    </span>
                  </div>
                </div>

                {bookingError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#DC2626]/25 bg-[#DC2626]/5 p-3 text-xs text-[#DC2626]"
                  >
                    {bookingError}
                  </div>
                )}

                <Button
                  size="lg"
                  className="w-full"
                  disabled={cannotBook || Boolean(quantityError) || numericQty < 1}
                  onClick={handleOpenBooking}
                >
                  <Ticket className="h-4 w-4" aria-hidden="true" />
                  {bookButtonLabel}
                </Button>

                {!isAuthenticated && !cannotBook && (
                  <p className="text-center text-xs text-[#64748B]">
                    You will be asked to sign in before finalizing your reservation.
                  </p>
                )}

                <div className="flex items-start gap-2.5 border-t border-[#E8EEF7] pt-4 text-xs text-[#64748B]">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
                  <span>
                    Seat inventory and booking confirmations are validated server-side upon
                    submission.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Confirmation & Success Modal */}
      <Modal
        isOpen={isConfirmModalOpen}
        onClose={() => !isBookingSubmitting && setIsConfirmModalOpen(false)}
        title={
          confirmedResult
            ? confirmedResult.isMock
              ? 'Preview Reservation Recorded'
              : 'Booking Confirmed'
            : 'Confirm Your Booking'
        }
        maxWidth="max-w-md"
      >
        {confirmedResult ? (
          <div className="space-y-5 text-center">
            <div className="flex justify-center pt-2">
              <SuccessCheckmark />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#172554]">{event.name}</h3>
              <p className="mt-1 text-sm text-[#64748B]">
                {confirmedResult.isMock
                  ? 'Recorded in local Development Mock Mode (no backend connected).'
                  : 'Your tickets are confirmed and added to My Bookings.'}
              </p>
            </div>
            <div className="rounded-xl border border-[#E8EEF7] bg-[#F7FAFF] p-4 text-left text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Reference</span>
                <span className="font-mono font-semibold text-[#2563EB]">
                  {confirmedResult.booking?.bookingReference ||
                    confirmedResult.booking?.booking_reference ||
                    'Confirmed'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Remaining seats</span>
                <span className="font-semibold text-[#172554]">{event.availableSeats}</span>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setIsConfirmModalOpen(false)}
              >
                Close
              </Button>
              <Button className="flex-1" onClick={() => navigate('/bookings')}>
                View My Bookings
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {bookingError && (
              <div
                role="alert"
                className="rounded-xl border border-[#DC2626]/25 bg-[#DC2626]/5 px-4 py-3 text-sm text-[#DC2626]"
              >
                {bookingError}
              </div>
            )}

            <div className="rounded-xl border border-[#E8EEF7] bg-[#F7FAFF] p-4 space-y-2 text-sm">
              <p className="font-semibold text-[#172554]">{event.name}</p>
              <p className="text-xs text-[#64748B]">
                {formatEventDate(event.date)} at {formatEventTime(event.time)} &middot; {event.venue}
              </p>
              <div className="mt-3 flex justify-between border-t border-[#E8EEF7] pt-3">
                <span className="text-[#64748B]">
                  {numericQty} {numericQty === 1 ? 'ticket' : 'tickets'}
                </span>
                <span className="font-bold text-[#172554]">{formatCurrency(totalAmount)}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setIsConfirmModalOpen(false)}
                disabled={isBookingSubmitting}
              >
                Cancel
              </Button>
              <Button onClick={handleConfirmBooking} isLoading={isBookingSubmitting}>
                Confirm Booking
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </PageTransition>
  )
}
