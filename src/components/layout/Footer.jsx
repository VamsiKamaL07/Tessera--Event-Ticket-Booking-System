import { Link } from 'react-router-dom'
import { Mail, Ticket } from 'lucide-react'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="border-t border-[#E8EEF7] bg-[#F7FAFF]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                <Ticket className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-base font-extrabold tracking-tight text-[#172554]">
                TESSERA
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-[#64748B]">
              Find your next great experience. Discover live concerts, conferences, sports, and
              theatre with transparent seat availability.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#172554]">
              Explore
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-[#64748B]">
              <li>
                <Link to="/events" className="transition-colors hover:text-[#2563EB]">
                  All Events
                </Link>
              </li>
              <li>
                <Link
                  to="/events?category=Concerts"
                  className="transition-colors hover:text-[#2563EB]"
                >
                  Concerts
                </Link>
              </li>
              <li>
                <Link
                  to="/events?category=Conferences"
                  className="transition-colors hover:text-[#2563EB]"
                >
                  Conferences
                </Link>
              </li>
              <li>
                <Link
                  to="/events?category=Sports"
                  className="transition-colors hover:text-[#2563EB]"
                >
                  Sports
                </Link>
              </li>
              <li>
                <Link
                  to="/events?category=Theatre"
                  className="transition-colors hover:text-[#2563EB]"
                >
                  Theatre
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#172554]">
              Account
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-[#64748B]">
              <li>
                <Link to="/bookings" className="transition-colors hover:text-[#2563EB]">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition-colors hover:text-[#2563EB]">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition-colors hover:text-[#2563EB]">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#172554]">
              Contact
            </h3>
            <div className="mt-3.5 space-y-2.5 text-sm text-[#64748B]">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                <span>Support email placeholder</span>
              </p>
              <p className="text-xs leading-relaxed text-[#64748B]">
                Official venue & support contact details are provided once connected to your
                organization’s backend configuration.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#E8EEF7] pt-6 text-xs text-[#64748B] sm:flex-row sm:items-center">
          <p>&copy; {CURRENT_YEAR} TESSERA. All rights reserved.</p>
          <p>Built for transparent, reliable ticket reservations.</p>
        </div>
      </div>
    </footer>
  )
}
