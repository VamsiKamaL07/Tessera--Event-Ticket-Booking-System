import { FlaskConical, Shield, User } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export function MockModeBanner() {
  const { isMockMode, user, loginAsMockPreview } = useAuth()

  if (!isMockMode) return null

  return (
    <div
      role="region"
      aria-label="Development mock mode notice"
      className="border-b border-[#2563EB]/15 bg-[#F7FAFF] px-4 py-2 text-xs text-[#172554]"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 sm:px-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-[#DBEAFE] px-2 py-0.5 font-semibold text-[#1D4ED8]">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            Development Mock Mode
          </span>
          <span className="text-[#64748B]">
            Backend API URL not configured. Bookings shown here are simulated local previews, not
            genuine backend confirmations.
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[#64748B]">Preview session:</span>
          <button
            type="button"
            onClick={() => loginAsMockPreview('user')}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-medium transition-colors ${
              user?.role === 'user'
                ? 'border-[#2563EB] bg-[#2563EB] text-white'
                : 'border-[#E8EEF7] bg-white text-[#172554] hover:border-[#2563EB]/40'
            }`}
          >
            <User className="h-3 w-3" aria-hidden="true" />
            Member
          </button>
          <button
            type="button"
            onClick={() => loginAsMockPreview('admin')}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-medium transition-colors ${
              user?.role === 'admin'
                ? 'border-[#172554] bg-[#172554] text-white'
                : 'border-[#E8EEF7] bg-white text-[#172554] hover:border-[#172554]/40'
            }`}
          >
            <Shield className="h-3 w-3" aria-hidden="true" />
            Admin
          </button>
        </div>
      </div>
    </div>
  )
}
