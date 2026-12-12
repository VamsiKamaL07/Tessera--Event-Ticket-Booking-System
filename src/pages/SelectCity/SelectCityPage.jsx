import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin } from 'lucide-react'
import { useCity } from '../../hooks/useCity'
import { useToast } from '../../context/ToastContext'
import { PageTransition } from '../../components/common/MotionPrimitives'
import { CitySelectorContent } from '../../components/location/CitySelectorContent'

export function SelectCityPage() {
  const { selectedCity, selectCity, selectAllIndia } = useCity()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const handleChooseCity = (city, state) => {
    selectCity(city, state)
    showToast({
      type: 'info',
      title: `City set to ${city}`,
      description: state ? `Discovering events in ${city}, ${state}.` : `Discovering events in ${city}.`,
    })
    navigate('/events')
  }

  const handleBrowseAllIndia = () => {
    selectAllIndia()
    navigate('/events')
  }

  return (
    <PageTransition className="bg-[#F7FAFF]/65 py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Progress breadcrumb: Welcome -> Select City -> Explore Events */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] transition-colors hover:text-[#2563EB]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Welcome
          </Link>

          <nav aria-label="Onboarding steps" className="flex items-center gap-2 text-xs font-medium">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#16A34A]/10 px-3 py-1 text-[#16A34A]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              1. Welcome
            </span>
            <span className="text-[#64748B]" aria-hidden="true">/</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#2563EB] px-3 py-1 text-white">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              2. Select City
            </span>
            <span className="text-[#64748B]" aria-hidden="true">/</span>
            <span className="rounded-full border border-[#E8EEF7] bg-white px-3 py-1 text-[#64748B]">
              3. Explore Events
            </span>
          </nav>
        </div>

        <div className="rounded-2xl border border-[#E8EEF7] bg-white p-6 shadow-[0_8px_24px_rgba(23,37,84,0.05)] sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E8EEF7] pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Step 2 &middot; Location Discovery
              </p>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#172554] sm:text-3xl">
                Select your city in India
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[#64748B]">
                Choose a popular metro or pick any city across all 28 Indian states and 8 union
                territories to personalize your upcoming event schedule.
              </p>
            </div>

            <button
              type="button"
              onClick={handleBrowseAllIndia}
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
            >
              Skip &amp; browse all India
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-6">
            <CitySelectorContent
              selectedCity={selectedCity}
              onSelectCity={handleChooseCity}
              onSelectAllIndia={handleBrowseAllIndia}
              defaultShowAllStates
            />
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
