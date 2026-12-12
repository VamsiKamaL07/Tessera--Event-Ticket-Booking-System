import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Shield,
  Ticket,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCity } from '../../hooks/useCity'

export function TesseraLogo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-[0_2px_8px_rgba(37,99,235,0.28)]">
        <Ticket className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="text-lg font-extrabold tracking-tight text-[#172554]">TESSERA</span>
    </span>
  )
}

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const { selectedCity, openCityModal } = useCity()
  const navigate = useNavigate()
  const prefersReduced = useReducedMotion()

  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false)
      }
    }
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsProfileOpen(false)
        setIsMobileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    window.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      window.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const handleLogout = () => {
    logout()
    setIsProfileOpen(false)
    setIsMobileOpen(false)
    navigate('/')
  }

  const navLinkClass = ({ isActive }) =>
    `relative px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
      isActive
        ? 'bg-[#DBEAFE]/70 text-[#2563EB]'
        : 'text-[#64748B] hover:bg-[#F7FAFF] hover:text-[#172554]'
    }`

  const mobileLinkClass = ({ isActive }) =>
    `flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#DBEAFE]/70 text-[#2563EB]'
        : 'text-[#172554] hover:bg-[#F7FAFF]'
    }`

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8EEF7] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          aria-label="Tessera Home"
          className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <TesseraLogo />
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/events" className={navLinkClass}>
            Explore Events
          </NavLink>
          <NavLink to="/bookings" className={navLinkClass}>
            My Bookings
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              Admin
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={openCityModal}
            aria-label="Select city"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E8EEF7] bg-[#F7FAFF] px-3 text-xs font-semibold text-[#172554] transition-colors hover:border-[#2563EB]/40 hover:bg-white"
          >
            <MapPin className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
            <span className="max-w-[110px] truncate">{selectedCity || 'Select City'}</span>
            <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
          </button>

          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="rounded-lg px-4 py-2 text-sm font-semibold text-[#172554] transition-colors hover:bg-[#F7FAFF] hover:text-[#2563EB]"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex h-10 items-center rounded-lg bg-[#2563EB] px-4.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(37,99,235,0.25)] transition-colors hover:bg-[#1D4ED8]"
              >
                Get Started
              </Link>
            </>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsProfileOpen((open) => !open)}
                aria-expanded={isProfileOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2.5 rounded-xl border border-[#E8EEF7] bg-[#F7FAFF] px-3 py-1.5 text-sm font-medium text-[#172554] transition-colors hover:border-[#2563EB]/30 hover:bg-white"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#DBEAFE] text-[#2563EB]">
                  <User className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="max-w-[140px] truncate font-semibold">
                  {user?.fullName || user?.email}
                </span>
                {isAdmin && (
                  <span className="rounded bg-[#172554] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                    Admin
                  </span>
                )}
                <ChevronDown
                  className={`h-4 w-4 text-[#64748B] transition-transform duration-150 ${
                    isProfileOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {isProfileOpen && (
                  <motion.div
                    role="menu"
                    initial={prefersReduced ? false : { opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-[#E8EEF7] bg-white p-1.5 shadow-[0_16px_36px_rgba(23,37,84,0.12)]"
                  >
                    <div className="border-b border-[#E8EEF7] px-3 py-2.5">
                      <p className="truncate text-sm font-semibold text-[#172554]">
                        {user?.fullName || 'Tessera Member'}
                      </p>
                      <p className="truncate text-xs text-[#64748B]">{user?.email}</p>
                    </div>
                    <div className="py-1">
                      <Link
                        role="menuitem"
                        to="/bookings"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#172554] transition-colors hover:bg-[#F7FAFF]"
                      >
                        <Ticket className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                        My Bookings
                      </Link>
                      {isAdmin && (
                        <Link
                          role="menuitem"
                          to="/admin"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#172554] transition-colors hover:bg-[#F7FAFF]"
                        >
                          <LayoutDashboard className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                          Admin Dashboard
                        </Link>
                      )}
                    </div>
                    <div className="border-t border-[#E8EEF7] pt-1">
                      <button
                        role="menuitem"
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#DC2626] transition-colors hover:bg-[#DC2626]/5"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsMobileOpen((open) => !open)}
          aria-label={isMobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E8EEF7] text-[#172554] transition-colors hover:bg-[#F7FAFF] md:hidden"
        >
          {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[#E8EEF7] bg-white md:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              <NavLink to="/" end className={mobileLinkClass} onClick={() => setIsMobileOpen(false)}>
                Home
              </NavLink>
              <NavLink
                to="/events"
                className={mobileLinkClass}
                onClick={() => setIsMobileOpen(false)}
              >
                Explore Events
              </NavLink>
              <NavLink
                to="/bookings"
                className={mobileLinkClass}
                onClick={() => setIsMobileOpen(false)}
              >
                My Bookings
              </NavLink>
              {isAdmin && (
                <NavLink
                  to="/admin"
                  className={mobileLinkClass}
                  onClick={() => setIsMobileOpen(false)}
                >
                  <span className="inline-flex items-center gap-2">
                    <Shield className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                    Admin Dashboard
                  </span>
                </NavLink>
              )}

              <div className="mt-3 border-t border-[#E8EEF7] pt-3 space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileOpen(false)
                    openCityModal()
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-[#E8EEF7] bg-[#F7FAFF] px-4 py-2.5 text-sm font-semibold text-[#172554]"
                >
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                    {selectedCity || 'Select City'}
                  </span>
                  <span className="text-xs font-medium text-[#2563EB]">Change</span>
                </button>

                {!isAuthenticated ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      to="/login"
                      onClick={() => setIsMobileOpen(false)}
                      className="inline-flex h-10 items-center justify-center rounded-lg border border-[#E8EEF7] bg-white text-sm font-semibold text-[#172554]"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setIsMobileOpen(false)}
                      className="inline-flex h-10 items-center justify-center rounded-lg bg-[#2563EB] text-sm font-semibold text-white"
                    >
                      Get Started
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="rounded-xl bg-[#F7FAFF] px-3.5 py-2.5">
                      <p className="text-sm font-semibold text-[#172554]">{user?.fullName}</p>
                      <p className="text-xs text-[#64748B]">{user?.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#DC2626]/25 py-2.5 text-sm font-semibold text-[#DC2626]"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
