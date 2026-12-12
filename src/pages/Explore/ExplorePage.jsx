import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import { Globe2, MapPin } from 'lucide-react'
import { tesseraApi } from '../../services'
import { useDebounce } from '../../hooks/useDebounce'
import { useCity } from '../../hooks/useCity'
import { PageTransition } from '../../components/common/MotionPrimitives'
import { EventFilters } from '../../components/events/EventFilters'
import { EventCard } from '../../components/events/EventCard'
import { EventCardSkeleton } from '../../components/common/Skeletons'
import { EmptyState, ErrorState } from '../../components/common/ErrorState'

const INITIAL_FILTERS = {
  query: '',
  category: 'All',
  venue: 'All',
  dateFrom: '',
  dateTo: '',
  minPrice: '',
  maxPrice: '',
  sortBy: 'date_asc',
}

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { selectedCity, selectedState, openCityModal, selectAllIndia } = useCity()
  const initialCategory = searchParams.get('category') || 'All'

  const [filters, setFilters] = useState({
    ...INITIAL_FILTERS,
    category: initialCategory,
  })
  const [events, setEvents] = useState([])
  const [allVenues, setAllVenues] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const debouncedQuery = useDebounce(filters.query, 220)

  // Keep category synchronized when navigating from navbar/footer/home category links
  useEffect(() => {
    const paramCategory = searchParams.get('category') || 'All'
    setFilters((prev) =>
      prev.category === paramCategory ? prev : { ...prev, category: paramCategory }
    )
  }, [searchParams])

  // Fetch baseline venue list once
  useEffect(() => {
    let active = true
    tesseraApi.events
      .getAll()
      .then((list) => {
        if (!active) return
        const uniqueVenues = Array.from(new Set(list.map((evt) => evt.venue).filter(Boolean))).sort()
        setAllVenues(uniqueVenues)
      })
      .catch(() => {
        // Handled cleanly in main search effect
      })
    return () => {
      active = false
    }
  }, [])

  const fetchFilteredEvents = useCallback(async (activeFilters) => {
    setIsLoading(true)
    setError(null)
    try {
      const results = await tesseraApi.events.search(activeFilters)
      setEvents(results)
      if (results.length > 0) {
        setAllVenues((prev) => {
          const merged = new Set([...prev, ...results.map((e) => e.venue).filter(Boolean)])
          return Array.from(merged).sort()
        })
      }
    } catch (err) {
      setError(err.message || 'Unable to load events right now.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const effectiveFilters = useMemo(
    () => ({
      ...filters,
      query: debouncedQuery,
      city: selectedCity || '',
    }),
    [filters, debouncedQuery, selectedCity]
  )

  useEffect(() => {
    fetchFilteredEvents(effectiveFilters)
  }, [effectiveFilters, fetchFilteredEvents])

  const handleFilterChange = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }))
    if (Object.prototype.hasOwnProperty.call(patch, 'category')) {
      const nextParams = new URLSearchParams(searchParams)
      if (patch.category && patch.category !== 'All') {
        nextParams.set('category', patch.category)
      } else {
        nextParams.delete('category')
      }
      setSearchParams(nextParams, { replace: true })
    }
  }

  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS)
    setSearchParams({}, { replace: true })
    if (selectedCity) {
      selectAllIndia()
    }
  }

  const activeFilterCount = useMemo(() => {
    let count = 0
    if (selectedCity) count += 1
    if (filters.query.trim()) count += 1
    if (filters.category !== 'All') count += 1
    if (filters.venue !== 'All') count += 1
    if (filters.dateFrom) count += 1
    if (filters.dateTo) count += 1
    if (filters.minPrice !== '') count += 1
    if (filters.maxPrice !== '') count += 1
    return count
  }, [filters, selectedCity])

  return (
    <PageTransition className="bg-[#F7FAFF]/55 py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Event Discovery
            </p>
            <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#172554]">
              Explore Upcoming Events
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#64748B]">
              Search across venues, dates, categories, and ticket price ranges with real-time filter
              updates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openCityModal}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#DBEAFE] bg-white px-4 text-sm font-semibold text-[#172554] shadow-xs transition-colors hover:border-[#2563EB]/40 hover:bg-[#F7FAFF]"
            >
              <MapPin className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
              <span>
                {selectedCity
                  ? `${selectedCity}${selectedState ? `, ${selectedState}` : ''}`
                  : 'All India'}
              </span>
              <span className="text-xs font-semibold text-[#2563EB]">Change</span>
            </button>
            {selectedCity && (
              <button
                type="button"
                onClick={selectAllIndia}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E8EEF7] bg-white px-3.5 text-xs font-semibold text-[#64748B] transition-colors hover:text-[#172554]"
              >
                <Globe2 className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                View All India
              </button>
            )}
          </div>
        </div>

        <EventFilters
          filters={filters}
          venues={allVenues}
          onChange={handleFilterChange}
          onClear={handleClearFilters}
          activeFilterCount={activeFilterCount}
        />

        <div className="mt-6 flex items-center justify-between text-sm text-[#64748B]">
          <p>
            {isLoading
              ? 'Loading events...'
              : `Showing ${events.length} ${events.length === 1 ? 'event' : 'events'}`}
          </p>
        </div>

        <div className="mt-5">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <EventCardSkeleton key={index} />
              ))}
            </div>
          ) : error ? (
            <ErrorState
              title="Failed to search events"
              message={error}
              onRetry={() => fetchFilteredEvents(effectiveFilters)}
            />
          ) : events.length === 0 ? (
            <EmptyState
              title="No matching events found"
              message="No events match your current search or filter combination. Clear filters to view the full calendar."
              actionLabel="Clear Filters"
              onAction={handleClearFilters}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {events.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  )
}
