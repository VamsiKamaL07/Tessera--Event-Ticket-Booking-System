import { Navigate, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Link } from 'react-router-dom'

export function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}

export function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-2xl border border-[#E8EEF7] bg-white p-8 shadow-[0_8px_24px_rgba(23,37,84,0.05)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#DC2626]/10 text-[#DC2626]">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#172554]">Administrator Access Required</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
            Your current account does not have administrator privileges. Admin access and mutations
            are enforced by the backend authorization layer.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/events"
              className="inline-flex h-10 items-center rounded-lg bg-[#2563EB] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
            >
              Explore Events
            </Link>
            <Link
              to="/"
              className="inline-flex h-10 items-center rounded-lg border border-[#E8EEF7] bg-white px-4 text-sm font-semibold text-[#172554] transition-colors hover:bg-[#F7FAFF]"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return children
}
