import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Compass,
  MapPin,
  ShieldCheck,
  Sparkles,
  Ticket,
} from 'lucide-react'
import { tesseraApi } from '../../services'
import { useCity } from '../../hooks/useCity'
import { POPULAR_INDIAN_CITIES } from '../../data/indianLocations'
import { HERO_EVENT_IMAGE } from '../../utils/eventImages'
import { EVENT_CATEGORIES } from '../../utils/validation'
import { isEventPast } from '../../utils/formatters'
import { PageTransition } from '../../components/common/MotionPrimitives'
import { CategoryCard } from '../../components/events/CategoryCard'
import { EventCard } from '../../components/events/EventCard'
import { EventCardSkeleton } from '../../components/common/Skeletons'
import { ErrorState } from '../../components/common/ErrorState'

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Discover events',
    description:
      'Browse upcoming concerts, conferences, sports fixtures, and theatre productions with filters for date, venue, and price.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Reserve your tickets',
    description:
      'Review live seat availability, choose your exact ticket quantity, and confirm your booking with transparent pricing.',
    icon: Ticket,
  },
  {
    step: '03',
    title: 'Enjoy the experience',
    description:
      'Access your booking reference anytime in My Bookings and manage eligible reservations effortlessly.',
    icon: CalendarCheck,
  },
]

export function HomePage() {
  const navigate = useNavigate()
  const prefersReduced = useReducedMotion()
  const { selectedCity, hasConfirmedLocation, selectCity } = useCity()

  const [featuredEvents, setFeaturedEvents] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadFeaturedEvents = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const events = await tesseraApi.events.getAll()
      const upcoming = events
        .filter((event) => !isEventPast(event))
        .sort((a, b) => a.date.localeCompare(b.date))
      setFeaturedEvents(upcoming.slice(0, 6))
    } catch (err) {
      setError(err.message || 'Unable to load featured events.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadFeaturedEvents()
  }, [])

  const handleSelectCategory = (category) => {
    navigate(`/events?category=${encodeURIComponent(category)}`)
  }

  return (
    <PageTransition>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E8EEF7] bg-white">
        {/* Subtle decorative blue shapes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-0 h-[420px] w-[420px] rounded-full bg-[#DBEAFE]/45 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 -left-24 h-72 w-72 rounded-full bg-[#F7FAFF] ring-1 ring-[#E8EEF7]"
        />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-14 lg:px-8 lg:py-24">
          <div className="lg:col-span-6">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 rounded-full border border-[#DBEAFE] bg-[#F7FAFF] px-3.5 py-1.5 text-xs font-semibold text-[#2563EB]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Curated Live Events &amp; Ticketing
            </motion.div>

            <motion.h1
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 text-4xl font-bold tracking-tight text-[#172554] sm:text-5xl lg:leading-[1.1]"
            >
              Find your next great experience.
            </motion.h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-xl text-base leading-relaxed text-[#64748B] sm:text-lg"
            >
              From live music to unforgettable gatherings, discover events worth making time for.
            </motion.p>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <Link
                to={hasConfirmedLocation ? '/events' : '/select-city'}
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#2563EB] px-6 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(37,99,235,0.28)] transition-all hover:bg-[#1D4ED8] active:scale-[0.99]"
              >
                Explore Events
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/select-city"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-[#DBEAFE] bg-[#F7FAFF] px-5 text-sm font-semibold text-[#1D4ED8] transition-colors hover:border-[#2563EB]/40 hover:bg-[#DBEAFE]/50"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {selectedCity ? selectedCity : 'Select City'}
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex h-12 items-center rounded-xl border border-[#E8EEF7] bg-white px-6 text-sm font-semibold text-[#172554] transition-colors hover:border-[#2563EB]/30 hover:bg-[#F7FAFF]"
              >
                How It Works
              </a>
            </motion.div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.3 }}
              className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#E8EEF7] pt-6 text-xs font-medium text-[#64748B]"
            >
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                Real-time seat availability
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                Backend-verified reservations
              </span>
              <span className="inline-flex items-center gap-2">
                <Ticket className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                Eligible booking cancellations
              </span>
            </motion.div>
          </div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="relative lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-2xl border border-[#E8EEF7] bg-[#F7FAFF] p-2 shadow-[0_20px_48px_rgba(23,37,84,0.1)]">
              <div className="aspect-[16/11] overflow-hidden rounded-xl">
                <img
                  src={HERO_EVENT_IMAGE}
                  alt="Audience enjoying a live amphitheatre concert at dusk"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-2 flex items-center justify-between rounded-xl bg-white px-4 py-3 text-xs">
                <div>
                  <p className="font-semibold text-[#172554]">Live Seat Inventory</p>
                  <p className="text-[#64748B]">Clear pricing with zero hidden steps</p>
                </div>
                <Link
                  to="/events"
                  className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                >
                  Browse schedule
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Leading Indian Cities Quick-Select Strip */}
      <section className="border-b border-[#E8EEF7] bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            <MapPin className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
            <span>Step 2 &middot; Popular Indian Cities</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {POPULAR_INDIAN_CITIES.slice(0, 8).map((item) => {
              const isActive = selectedCity === item.city
              return (
                <button
                  key={item.city}
                  type="button"
                  onClick={() => {
                    selectCity(item.city, item.state)
                    navigate('/events')
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'border-[#2563EB] bg-[#2563EB] text-white'
                      : 'border-[#E8EEF7] bg-[#F7FAFF] text-[#172554] hover:border-[#2563EB]/40 hover:bg-[#DBEAFE]/50'
                  }`}
                >
                  {item.city}
                </button>
              )
            })}
            <Link
              to="/select-city"
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
            >
              All 36 States &amp; UTs
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Event Categories */}
      <section className="bg-[#F7FAFF] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Browse by Category
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#172554] sm:text-3xl">
                Choose the experience that moves you
              </h2>
            </div>
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
            >
              View all categories
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {EVENT_CATEGORIES.map((category) => (
              <CategoryCard
                key={category}
                category={category}
                onSelect={handleSelectCategory}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Upcoming Highlights
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#172554] sm:text-3xl">
                Featured events
              </h2>
            </div>
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
            >
              Explore full calendar
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8">
            {isLoading ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <EventCardSkeleton key={index} />
                ))}
              </div>
            ) : error ? (
              <ErrorState
                title="Couldn’t load featured events"
                message={error}
                onRetry={loadFeaturedEvents}
              />
            ) : featuredEvents.length === 0 ? (
              <div className="rounded-2xl border border-[#E8EEF7] bg-[#F7FAFF] p-10 text-center text-sm text-[#64748B]">
                No upcoming events are listed yet. Check back soon or explore all listings.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {featuredEvents.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-t border-[#E8EEF7] bg-[#F7FAFF] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              How It Works
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#172554] sm:text-3xl">
              From discovery to your seat in three steps
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-[#E8EEF7] bg-white p-6 shadow-[0_1px_2px_rgba(23,37,84,0.03)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DBEAFE] text-[#2563EB]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-sm font-bold text-[#2563EB]/60">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-[#172554]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{item.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </PageTransition>
  )
}
