import { Outlet } from 'react-router-dom'
import { Navbar } from '../components/layout/Navbar'
import { Footer } from '../components/layout/Footer'
import { MockModeBanner } from '../components/layout/MockModeBanner'
import { CityPickerModal } from '../components/location/CityPickerModal'

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#172554]">
      <MockModeBanner />
      <Navbar />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CityPickerModal />
    </div>
  )
}
