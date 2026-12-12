import { Link } from 'react-router-dom'
import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { EventImage } from '../common/EventImage'
import {
  formatBookingDate,
  formatCurrency,
  formatEventDate,
  formatEventTime,
  isEventPast,
} from '../../utils/formatters'

export function isBookingCancelEligible(booking) {
  if (!booking) return false
  if (String(booking.status).toUpperCase() === 'CANCELLED') return false
  if (booking.canCancel === false) return false
  const past = isEventPast({ date: booking.eventDate, time: booking.eventTime })
  return !past
}

export function BookingCard({ booking, onRequestCancel, isCancelling = false }) {
  const isCancelled = String(booking.status).toUpperCase() === 'CANCELLED'
  const isPast = isEventPast({ date: booking.eventDate, time: booking.eventTime })
  const eligible = isBookingCancelEligible(booking)

  const statusTone = isCancelled ? 'danger' : isPast ? 'neutral' : 'success'
  const statusLabel = isCancelled ? 'Cancelled' : isPast ? 'Completed' : 'Confirmed'

  return (
    <article className="flex flex-col gap-5 rounded-2xl border border-[#E8EEF7] bg-white p-5 shadow-[0_1px_2px_rgba(23,37,84,0.03)] transition-shadow hover:shadow-[0_8px_20px_rgba(23,37,84,0.05)] sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Link
          to={`/events/${booking.eventId}`}
          className="block h-24 w-full shrink-0 overflow-hidden rounded-xl border border-[#E8EEF7] bg-[#F7FAFF] sm:w-36"
        >
          <EventImage
            src={booking.eventImageUrl}
            category={booking.eventCategory}
            alt={booking.eventName}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
        </Link>

        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-[#2563EB]">
              {booking.bookingReference}
            </span>
            <Badge tone={statusTone}>{statusLabel}</Badge>
            {booking.isMock && (
              <Badge tone="blue" className="text-[11px]">
                Preview Booking
              </Badge>
            )}
          </div>

          <h3 className="text-base font-semibold text-[#172554]">
            <Link to={`/events/${booking.eventId}`} className="hover:text-[#2563EB]">
              {booking.eventName}
            </Link>
          </h3>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
              {formatEventDate(booking.eventDate)}
              {booking.eventTime ? ` at ${formatEventTime(booking.eventTime)}` : ''}
            </span>
            {booking.eventVenue && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {booking.eventVenue}
              </span>
            )}
          </div>

          <p className="text-xs text-[#64748B]">
            Booked on {formatBookingDate(booking.bookingDate)}
          </p>
        </div>
      </div>

      <div className="flex flex-row items-center justify-between gap-4 border-t border-[#E8EEF7] pt-4 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
        <div className="text-left sm:text-right">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
            <Ticket className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
            <span>
              {booking.quantity} {booking.quantity === 1 ? 'ticket' : 'tickets'}
            </span>
          </div>
          <p className="mt-0.5 text-lg font-bold text-[#172554]">
            {formatCurrency(booking.totalPrice)}
          </p>
        </div>

        {eligible && (
          <Button
            variant="dangerOutline"
            size="sm"
            isLoading={isCancelling}
            disabled={isCancelling}
            onClick={() => onRequestCancel(booking)}
          >
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Cancel Booking
          </Button>
        )}
      </div>
    </article>
  )
}
