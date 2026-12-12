import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig } from 'motion/react'
import { AuthProvider } from './context/AuthContext'
import { CityProvider } from './context/CityContext'
import { ToastProvider } from './context/ToastContext'
import { MainLayout } from './layouts/MainLayout'
import { AdminRoute, ProtectedRoute } from './components/common/ProtectedRoute'
import { HomePage } from './pages/Home/HomePage'
import { SelectCityPage } from './pages/SelectCity/SelectCityPage'
import { ExplorePage } from './pages/Explore/ExplorePage'
import { EventDetailsPage } from './pages/EventDetails/EventDetailsPage'
import { LoginPage } from './pages/Login/LoginPage'
import { RegisterPage } from './pages/Register/RegisterPage'
import { MyBookingsPage } from './pages/MyBookings/MyBookingsPage'
import { AdminDashboardPage } from './pages/Admin/AdminDashboardPage'

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">404</p>
      <h1 className="mt-2 text-3xl font-bold text-[#172554]">Page not found</h1>
      <p className="mt-2 text-sm text-[#64748B]">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex h-10 items-center rounded-lg bg-[#2563EB] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
      >
        Back to Home
      </Link>
    </div>
  )
}

export function AppRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/select-city" element={<SelectCityPage />} />
          <Route path="/events" element={<ExplorePage />} />
          <Route path="/events/:id" element={<EventDetailsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <MyBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
          <CityProvider>
            <ToastProvider>
              <AppRoutes />
            </ToastProvider>
          </CityProvider>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  )
}
