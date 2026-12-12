import { describe, expect, it, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { HomePage } from '../pages/Home/HomePage'
import { SelectCityPage } from '../pages/SelectCity/SelectCityPage'
import { ExplorePage } from '../pages/Explore/ExplorePage'
import { renderWithProviders } from './testUtils'
import { tesseraApi } from '../services'
import { INDIAN_STATES_AND_UTS } from '../data/indianLocations'

describe('Welcome to Select City Indian location flow', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    window.sessionStorage.clear()
  })

  it('includes all 28 Indian states and 8 union territories', () => {
    const states = INDIAN_STATES_AND_UTS.filter((item) => item.type === 'State')
    const uts = INDIAN_STATES_AND_UTS.filter((item) => item.type === 'Union Territory')
    expect(states).toHaveLength(28)
    expect(uts).toHaveLength(8)
  })

  it('navigates from Welcome page to Select City first, then selects a city into Explore Events', async () => {
    const user = userEvent.setup()
    vi.spyOn(tesseraApi.events, 'getAll').mockResolvedValue([])
    const searchSpy = vi.spyOn(tesseraApi.events, 'search').mockResolvedValue([])

    renderWithProviders(
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/select-city" element={<SelectCityPage />} />
        <Route path="/events" element={<ExplorePage />} />
      </Routes>,
      { route: '/' }
    )

    expect(
      await screen.findByRole('heading', { name: /find your next great experience/i })
    ).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: /explore events/i }))

    expect(
      await screen.findByRole('heading', { name: /select your city in india/i })
    ).toBeInTheDocument()

    await user.type(
      screen.getByPlaceholderText(/search for your city or indian state/i),
      'Jaipur'
    )
    await user.click(await screen.findByRole('button', { name: /jaipur/i }))

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /explore upcoming events/i })
      ).toBeInTheDocument()
      expect(searchSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({ city: 'Jaipur' })
      )
    })
  })
})
