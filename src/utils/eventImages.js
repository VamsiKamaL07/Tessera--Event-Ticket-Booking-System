import heroConcertImg from '../assets/images/hero-concert.jpg'
import eventConcertImg from '../assets/images/event-concert.jpg'
import eventConferenceImg from '../assets/images/event-conference.jpg'
import eventSportsImg from '../assets/images/event-sports.jpg'
import eventTheatreImg from '../assets/images/event-theatre.jpg'

export const HERO_EVENT_IMAGE = heroConcertImg

export const CATEGORY_FALLBACK_IMAGES = {
  Concerts: eventConcertImg,
  Conferences: eventConferenceImg,
  Sports: eventSportsImg,
  Theatre: eventTheatreImg,
}

export function getFallbackImageForCategory(category) {
  return CATEGORY_FALLBACK_IMAGES[category] || heroConcertImg
}

export function resolveEventImage(imageUrl, category) {
  if (typeof imageUrl === 'string' && imageUrl.trim().length > 0) {
    return imageUrl.trim()
  }
  return getFallbackImageForCategory(category)
}
