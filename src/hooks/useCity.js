import { useContext } from 'react'
import { CityContext } from '../context/CityContext'

export function useCity() {
  const ctx = useContext(CityContext)
  if (!ctx) {
    throw new Error('useCity must be used inside a CityProvider')
  }
  return ctx
}
