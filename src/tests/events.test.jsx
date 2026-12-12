import { describe, expect, it, vi, beforeEach } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { EventCard } from '../components/events/EventCard'
import { EventImage } from '../components/common/EventImage'
import { ExplorePage } from '../pages/Explore/ExplorePage'
import { renderWithProviders } from './testUtils'
import { tesseraApi } from '../services'
import { getFallbackImageForCategory } from '../utils/eventImages'

const SAMPLE_EVENTS = [
  {
    id: 'evt-1',
    eventCode: 'CON-1',
    name: 'Nordic Chamber Evening',
    venue: 'Symphony Hall, Boston',
    category: 'Concerts',
    date: '2027-05-10',
    time: '19:30',
    price: 85,
    availableSeats: 30,
    description: 'Chamber music performance.',
    imageUrl: '',
  },
  {
    id: 'evt-2',
    eventCode: 'CNF-2',
    name: 'Architecture Summit',
    venue: 'Civic Center, Seattle',
    category: 'Conferences',
    date: '2027-06-15',
    time: '09:00',
    price: 210,
    availableSeats: 55,
    description: 'Engineering architecture summit.',
    imageUrl: '',
  },
]

describe('Event card rendering, search, and category filtering', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('renders event card details and View Details link', () => {
    renderWithProviders(<EventCard event={SAMPLE_EVENTS[0]} />)

    expect(screen.getByText('Nordic Chamber Evening')).toBeInTheDocument()
    expect(screen.getByText('Concerts')).toBeInTheDocument()
    expect(screen.getByText('Symphony Hall, Boston')).toBeInTheDocument()
    expect(screen.getByText('$85.00')).toBeInTheDocument()
    expect(screen.getByText('30 seats available')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /view details/i })).toHaveAttribute(
      'href',
      '/events/evt-1'
    )
  })

  it('filters events by search query and category on ExplorePage', async () => {
    const user = userEvent.setup()
    vi.spyOn(tesseraApi.events, 'getAll').mockResolvedValue(SAMPLE_EVENTS)
    const searchSpy = vi
      .spyOn(tesseraApi.events, 'search')
      .mockImplementation(async (filters) => {
        return SAMPLE_EVENTS.filter((evt) => {
          const matchesCat =
            !filters.category || filters.category === 'All' || evt.category === filters.category
          const q = (filters.query || '').toLowerCase()
          const matchesQ =
            !q || evt.name.toLowerCase().includes(q) || evt.venue.toLowerCase().includes(q)
          return matchesCat && matchesQ
        })
      })

    renderWithProviders(
      <Routes>
        <Route path="/events" element={<ExplorePage />} />
      </Routes>,
      { route: '/events' }
    )

    expect(await screen.findByText('Nordic Chamber Evening')).toBeInTheDocument()
    expect(screen.getByText('Architecture Summit')).toBeInTheDocument()

    // Category filter
    await user.selectOptions(screen.getByLabelText(/^category$/i), 'Conferences')
    await waitFor(() => {
      expect(screen.queryByText('Nordic Chamber Evening')).not.toBeInTheDocument()
      expect(screen.getByText('Architecture Summit')).toBeInTheDocument()
    })

    // Clear and test search bar
    await user.click(screen.getByRole('button', { name: /clear filters/i }))
    await user.type(
      screen.getByPlaceholderText(/search by event name, venue, or category/i),
      'Boston'
    )

    await waitFor(() => {
      expect(searchSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({ query: 'Boston' })
      )
      expect(screen.getByText('Nordic Chamber Evening')).toBeInTheDocument()
      expect(screen.queryByText('Architecture Summit')).not.toBeInTheDocument()
    })
  })

  it('falls back to category event photography when an image URL fails to load', () => {
    renderWithProviders(
      <EventImage src="https://invalid.example.test/broken.jpg" category="Sports" alt="Sports Cup" />
    )

    const img = screen.getByAltText('Sports Cup')
    expect(img).toHaveAttribute('src', 'https://invalid.example.test/broken.jpg')

    fireEvent.error(img)
    expect(img).toHaveAttribute('src', getFallbackImageForCategory('Sports'))
  })
})
