import { createContext, useCallback, useMemo, useState } from 'react'

const STORAGE_KEY = 'tessera_selected_location_v1'

export const CityContext = createContext(null)

function readStoredLocation() {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return { selectedCity: null, selectedState: null, hasConfirmedLocation: false }
    const parsed = JSON.parse(raw)
    return {
      selectedCity: parsed?.selectedCity || null,
      selectedState: parsed?.selectedState || null,
      hasConfirmedLocation: Boolean(parsed?.hasConfirmedLocation),
    }
  } catch {
    return { selectedCity: null, selectedState: null, hasConfirmedLocation: false }
  }
}

function writeStoredLocation(location) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(location))
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function CityProvider({ children }) {
  const [location, setLocation] = useState(readStoredLocation)
  const [isCityModalOpen, setIsCityModalOpen] = useState(false)

  const selectCity = useCallback((city, state = null) => {
    const next = {
      selectedCity: city || null,
      selectedState: state || null,
      hasConfirmedLocation: true,
    }
    setLocation(next)
    writeStoredLocation(next)
    setIsCityModalOpen(false)
  }, [])

  const selectAllIndia = useCallback(() => {
    const next = {
      selectedCity: null,
      selectedState: null,
      hasConfirmedLocation: true,
    }
    setLocation(next)
    writeStoredLocation(next)
    setIsCityModalOpen(false)
  }, [])

  const openCityModal = useCallback(() => setIsCityModalOpen(true), [])
  const closeCityModal = useCallback(() => setIsCityModalOpen(false), [])

  const value = useMemo(
    () => ({
      selectedCity: location.selectedCity,
      selectedState: location.selectedState,
      hasConfirmedLocation: location.hasConfirmedLocation,
      isCityModalOpen,
      selectCity,
      selectAllIndia,
      openCityModal,
      closeCityModal,
    }),
    [location, isCityModalOpen, selectCity, selectAllIndia, openCityModal, closeCityModal]
  )

  return <CityContext.Provider value={value}>{children}</CityContext.Provider>
}
