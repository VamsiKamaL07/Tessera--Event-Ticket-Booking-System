import { MemoryRouter } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { render } from '@testing-library/react'
import { AuthProvider } from '../context/AuthContext'
import { CityProvider } from '../context/CityContext'
import { ToastProvider } from '../context/ToastContext'

export function renderWithProviders(ui, { route = '/' } = {}) {
  return render(
    <MotionConfig reducedMotion="always">
      <MemoryRouter initialEntries={[route]}>
        <AuthProvider>
          <CityProvider>
            <ToastProvider>{ui}</ToastProvider>
          </CityProvider>
        </AuthProvider>
      </MemoryRouter>
    </MotionConfig>
  )
}
