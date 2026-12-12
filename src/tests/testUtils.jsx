import { MemoryRouter } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { render } from '@testing-library/react'
import { AuthProvider } from '../context/AuthContext'
import { ToastProvider } from '../context/ToastContext'

export function renderWithProviders(ui, { route = '/' } = {}) {
  return render(
    <MotionConfig reducedMotion="always">
      <MemoryRouter initialEntries={[route]}>
        <AuthProvider>
          <ToastProvider>{ui}</ToastProvider>
        </AuthProvider>
      </MemoryRouter>
    </MotionConfig>
  )
}
