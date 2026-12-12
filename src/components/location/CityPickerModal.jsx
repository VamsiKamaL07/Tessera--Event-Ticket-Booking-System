import { useNavigate } from 'react-router-dom'
import { useCity } from '../../hooks/useCity'
import { useToast } from '../../context/ToastContext'
import { Modal } from '../common/Modal'
import { CitySelectorContent } from './CitySelectorContent'

export function CityPickerModal() {
  const { selectedCity, isCityModalOpen, closeCityModal, selectCity, selectAllIndia } = useCity()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const handleSelectCity = (city, state) => {
    selectCity(city, state)
    showToast({
      type: 'info',
      title: `Location updated to ${city}`,
      description: state ? `Showing experiences in ${city}, ${state}.` : `Showing events in ${city}.`,
    })
    navigate('/events')
  }

  const handleSelectAllIndia = () => {
    selectAllIndia()
    showToast({
      type: 'info',
      title: 'Showing All India events',
      description: 'Events across all Indian cities and venues are now displayed.',
    })
    navigate('/events')
  }

  return (
    <Modal
      isOpen={isCityModalOpen}
      onClose={closeCityModal}
      title="Select Your City"
      subtitle="Choose from leading Indian metros or browse all 28 states & 8 union territories."
      maxWidth="max-w-4xl"
    >
      <CitySelectorContent
        selectedCity={selectedCity}
        onSelectCity={handleSelectCity}
        onSelectAllIndia={handleSelectAllIndia}
      />
    </Modal>
  )
}
