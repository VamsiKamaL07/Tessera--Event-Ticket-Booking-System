import { useState } from 'react'
import { getFallbackImageForCategory, resolveEventImage } from '../../utils/eventImages'

export function EventImage({ src, category, alt, className = '' }) {
  const initialSrc = resolveEventImage(src, category)
  const [failedSrc, setFailedSrc] = useState(null)

  const activeSrc = failedSrc === initialSrc ? getFallbackImageForCategory(category) : initialSrc

  const handleError = () => {
    if (failedSrc !== initialSrc) {
      setFailedSrc(initialSrc)
    }
  }

  return <img src={activeSrc} alt={alt} onError={handleError} className={className} loading="lazy" />
}
