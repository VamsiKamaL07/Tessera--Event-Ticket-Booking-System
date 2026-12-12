import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight, Calendar, MapPin, Users } from 'lucide-react'
import { EventImage } from '../common/EventImage'
import { Badge } from '../common/Badge'
import { formatCurrency, formatEventDate, formatEventTime, isEventPast } from '../../utils/formatters'

export function EventCard({ event }) {
  const prefersReduced = useReducedMotion()
  const past = isEventPast(event)
  const soldOut = event.availableSeats <= 0

  return (
    <motion.article
      layout
      initial={prefersReduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
      whileHover={prefersReduced ? undefined : { y: -4 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E8EEF7] bg-white shadow-[0_1px_2px_rgba(23,37,84,0.04),0_8px_24px_rgba(23,37,84,0.04)] transition-shadow duration-300 hover:border-[#2563EB]/25 hover:shadow-[0_4px_12px_rgba(37,99,235,0.08),0_16px_32px_rgba(23,37,84,0.08)]"
    >
      <Link to={`/events/${event.id}`} className="relative block aspect-[16/10] overflow-hidden bg-[#F7FAFF]">
        <EventImage
          src={event.imageUrl}
          category={event.category}
          alt={event.name}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <Badge tone="blue" className="bg-white/95 backdrop-blur-xs shadow-xs">
            {event.category}
          </Badge>
          {past ? (
            <Badge tone="neutral" className="bg-white/95">
              Past Event
            </Badge>
          ) : soldOut ? (
            <Badge tone="danger" className="bg-white/95">
              Sold Out
            </Badge>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#2563EB]">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {formatEventDate(event.date)} &middot; {formatEventTime(event.time)}
          </span>
        </div>

        <h3 className="mt-2.5 line-clamp-2 text-lg font-semibold leading-snug text-[#172554]">
          <Link
            to={`/events/${event.id}`}
            className="transition-colors hover:text-[#2563EB] focus-visible:outline-none"
          >
            {event.name}
          </Link>
        </h3>

        <div className="mt-3 mb-5 space-y-1.5 text-sm text-[#64748B]">
          <p className="flex items-center gap-2 truncate">
            <MapPin className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
            <span className="truncate">{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
            <span>
              {past
                ? 'Sales closed'
                : soldOut
                  ? '0 seats available'
                  : `${event.availableSeats} seats available`}
            </span>
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-[#E8EEF7] pt-4">
          <div>
            <span className="block text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
              Ticket Price
            </span>
            <span className="text-lg font-bold text-[#172554]">
              {formatCurrency(event.price)}
            </span>
          </div>

          <Link
            to={`/events/${event.id}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#F7FAFF] px-3.5 text-sm font-semibold text-[#2563EB] border border-[#DBEAFE] transition-all hover:bg-[#2563EB] hover:text-white hover:border-[#2563EB] active:scale-[0.98]"
          >
            View Details
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.article>
  )
}
