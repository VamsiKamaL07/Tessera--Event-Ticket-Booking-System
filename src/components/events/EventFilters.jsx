import { Search, SlidersHorizontal, X } from 'lucide-react'
import { EVENT_CATEGORIES } from '../../utils/validation'
import { Button } from '../common/Button'

export function EventFilters({
  filters,
  venues,
  onChange,
  onClear,
  activeFilterCount,
}) {
  const handleField = (field) => (event) => {
    onChange({ [field]: event.target.value })
  }

  return (
    <section
      aria-label="Search and filter events"
      className="rounded-2xl border border-[#E8EEF7] bg-white p-5 shadow-[0_1px_2px_rgba(23,37,84,0.03)] sm:p-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <label htmlFor="event-search-input" className="sr-only">
            Search events by name, venue, or category
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            id="event-search-input"
            type="search"
            value={filters.query}
            onChange={handleField('query')}
            placeholder="Search by event name, venue, or category..."
            className="h-11 w-full rounded-xl border border-[#E8EEF7] bg-[#F7FAFF]/60 pr-4 pl-10 text-sm text-[#172554] placeholder:text-[#64748B] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <label htmlFor="event-sort-select" className="text-xs font-medium text-[#64748B]">
              Sort by
            </label>
            <select
              id="event-sort-select"
              value={filters.sortBy}
              onChange={handleField('sortBy')}
              className="h-11 rounded-xl border border-[#E8EEF7] bg-white px-3 text-sm font-medium text-[#172554] focus:border-[#2563EB] focus:outline-none"
            >
              <option value="date_asc">Date: Soonest first</option>
              <option value="date_desc">Date: Latest first</option>
              <option value="price_asc">Price: Low to high</option>
              <option value="price_desc">Price: High to low</option>
            </select>
          </div>

          {activeFilterCount > 0 && (
            <Button variant="outline" size="md" onClick={onClear} className="h-11">
              <X className="h-4 w-4" aria-hidden="true" />
              Clear filters ({activeFilterCount})
            </Button>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#E8EEF7] pt-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label
            htmlFor="filter-category"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#64748B]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={handleField('category')}
            className="h-10 w-full rounded-lg border border-[#E8EEF7] bg-[#F7FAFF]/40 px-3 text-sm text-[#172554] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          >
            <option value="All">All Categories</option>
            {EVENT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-venue" className="mb-1.5 block text-xs font-medium text-[#64748B]">
            Venue
          </label>
          <select
            id="filter-venue"
            value={filters.venue}
            onChange={handleField('venue')}
            className="h-10 w-full rounded-lg border border-[#E8EEF7] bg-[#F7FAFF]/40 px-3 text-sm text-[#172554] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          >
            <option value="All">All Venues</option>
            {venues.map((venue) => (
              <option key={venue} value={venue}>
                {venue}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-date-from"
            className="mb-1.5 block text-xs font-medium text-[#64748B]"
          >
            From Date
          </label>
          <input
            id="filter-date-from"
            type="date"
            value={filters.dateFrom}
            onChange={handleField('dateFrom')}
            className="h-10 w-full rounded-lg border border-[#E8EEF7] bg-[#F7FAFF]/40 px-3 text-sm text-[#172554] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="filter-date-to"
            className="mb-1.5 block text-xs font-medium text-[#64748B]"
          >
            To Date
          </label>
          <input
            id="filter-date-to"
            type="date"
            value={filters.dateTo}
            onChange={handleField('dateTo')}
            className="h-10 w-full rounded-lg border border-[#E8EEF7] bg-[#F7FAFF]/40 px-3 text-sm text-[#172554] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium text-[#64748B]">Price Range ($)</span>
          <div className="grid grid-cols-2 gap-2">
            <input
              aria-label="Minimum price"
              type="number"
              min="0"
              placeholder="Min"
              value={filters.minPrice}
              onChange={handleField('minPrice')}
              className="h-10 w-full rounded-lg border border-[#E8EEF7] bg-[#F7FAFF]/40 px-2.5 text-sm text-[#172554] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
            <input
              aria-label="Maximum price"
              type="number"
              min="0"
              placeholder="Max"
              value={filters.maxPrice}
              onChange={handleField('maxPrice')}
              className="h-10 w-full rounded-lg border border-[#E8EEF7] bg-[#F7FAFF]/40 px-2.5 text-sm text-[#172554] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
