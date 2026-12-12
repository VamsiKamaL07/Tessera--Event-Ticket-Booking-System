import { useMemo, useState } from 'react'
import {
  Building2,
  Castle,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Globe2,
  GraduationCap,
  Landmark,
  MapPin,
  Search,
  Sparkles,
  Trees,
  Waves,
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import {
  INDIAN_STATES_AND_UTS,
  POPULAR_INDIAN_CITIES,
  searchIndianLocations,
} from '../../data/indianLocations'

const POPULAR_ICONS = {
  landmark: Landmark,
  building2: Building2,
  sparkles: Sparkles,
  castle: Castle,
  arch: Landmark,
  compass: Compass,
  waves: Waves,
  graduation: GraduationCap,
  bridge: Building2,
  palmtree: Trees,
}

export function CitySelectorContent({
  selectedCity,
  onSelectCity,
  onSelectAllIndia,
  defaultShowAllStates = false,
}) {
  const prefersReduced = useReducedMotion()
  const [query, setQuery] = useState('')
  const [showAllStates, setShowAllStates] = useState(defaultShowAllStates)
  const [selectedRegionFilter, setSelectedRegionFilter] = useState('All')

  const searchResults = useMemo(() => searchIndianLocations(query), [query])
  const isSearching = query.trim().length > 0

  const filteredStates = useMemo(() => {
    if (selectedRegionFilter === 'States') {
      return INDIAN_STATES_AND_UTS.filter((r) => r.type === 'State')
    }
    if (selectedRegionFilter === 'UTs') {
      return INDIAN_STATES_AND_UTS.filter((r) => r.type === 'Union Territory')
    }
    return INDIAN_STATES_AND_UTS
  }, [selectedRegionFilter])

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor="city-search-input" className="sr-only">
            Search for an Indian city or state
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            id="city-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for your city or Indian state (e.g. Mumbai, Bengaluru, Kerala)..."
            className="h-11 w-full rounded-xl border border-[#E8EEF7] bg-[#F7FAFF]/70 pr-4 pl-10 text-sm text-[#172554] placeholder:text-[#64748B] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={onSelectAllIndia}
          className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors ${
            selectedCity === null
              ? 'border-[#2563EB] bg-[#DBEAFE]/60 text-[#1D4ED8]'
              : 'border-[#E8EEF7] bg-white text-[#172554] hover:border-[#2563EB]/40 hover:bg-[#F7FAFF]'
          }`}
        >
          <Globe2 className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
          All India Events
        </button>
      </div>

      {/* Live Search Results */}
      {isSearching ? (
        <div className="rounded-2xl border border-[#E8EEF7] bg-[#F7FAFF]/50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Matching Cities ({searchResults.length})
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
            >
              Clear search
            </button>
          </div>

          {searchResults.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#64748B]">
              No Indian city or state matched &ldquo;{query.trim()}&rdquo;. Try another city name or
              browse all states below.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
              {searchResults.slice(0, 36).map((item) => {
                const isActive = selectedCity === item.city
                return (
                  <button
                    key={`${item.city}-${item.state}`}
                    type="button"
                    onClick={() => onSelectCity(item.city, item.state)}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                      isActive
                        ? 'border-[#2563EB] bg-[#DBEAFE]/60 text-[#172554]'
                        : 'border-[#E8EEF7] bg-white text-[#172554] hover:border-[#2563EB]/40 hover:bg-[#F7FAFF]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{item.city}</p>
                      <p className="truncate text-xs text-[#64748B]">{item.state}</p>
                    </div>
                    {isActive && <Check className="h-4 w-4 shrink-0 text-[#2563EB]" />}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Popular Cities (BookMyShow-style grid) */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Popular Cities
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {POPULAR_INDIAN_CITIES.map((item) => {
                const Icon = POPULAR_ICONS[item.iconKey] || Landmark
                const isActive = selectedCity === item.city
                return (
                  <motion.button
                    key={item.city}
                    type="button"
                    onClick={() => onSelectCity(item.city, item.state)}
                    whileHover={prefersReduced ? undefined : { y: -2 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.985 }}
                    transition={{ duration: 0.14 }}
                    className={`group flex flex-col items-center justify-center gap-2 rounded-xl border px-3 py-4 text-center transition-all ${
                      isActive
                        ? 'border-[#2563EB] bg-[#DBEAFE]/55 shadow-[0_4px_14px_rgba(37,99,235,0.12)]'
                        : 'border-[#E8EEF7] bg-white hover:border-[#2563EB]/40 hover:bg-[#F7FAFF]'
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                        isActive
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-[#F7FAFF] text-[#2563EB] group-hover:bg-[#DBEAFE]'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#172554]">{item.city}</p>
                      <p className="text-[11px] text-[#64748B]">{item.state}</p>
                    </div>
                  </motion.button>
                )
              })}
            </div>
          </div>

          {/* Toggle & Directory of All 28 States & 8 Union Territories */}
          <div className="border-t border-[#E8EEF7] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowAllStates((open) => !open)}
                aria-expanded={showAllStates}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
              >
                {showAllStates ? (
                  <>
                    Hide All States &amp; Cities
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    View All 28 States &amp; 8 Union Territories
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>

              {showAllStates && (
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8EEF7] bg-[#F7FAFF] p-1 text-xs">
                  {[
                    { id: 'All', label: 'All (36)' },
                    { id: 'States', label: 'States (28)' },
                    { id: 'UTs', label: 'Union Territories (8)' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSelectedRegionFilter(tab.id)}
                      className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                        selectedRegionFilter === tab.id
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#64748B] hover:text-[#172554]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {showAllStates && (
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {filteredStates.map((region) => (
                  <div
                    key={region.name}
                    className="rounded-xl border border-[#E8EEF7] bg-[#F7FAFF]/50 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#172554]">
                        <MapPin className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                        {region.name}
                      </h3>
                      <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-[#64748B] border border-[#E8EEF7]">
                        {region.type}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {region.cities.map((city) => {
                        const isActive = selectedCity === city
                        return (
                          <button
                            key={`${region.name}-${city}`}
                            type="button"
                            onClick={() => onSelectCity(city, region.name)}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                              isActive
                                ? 'border-[#2563EB] bg-[#2563EB] text-white'
                                : 'border-[#E8EEF7] bg-white text-[#172554] hover:border-[#2563EB]/40 hover:bg-[#DBEAFE]/40'
                            }`}
                          >
                            {city}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
