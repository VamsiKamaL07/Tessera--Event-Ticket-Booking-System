export function formatCurrency(amount) {
  const numeric = Number(amount)
  if (!Number.isFinite(numeric)) {
    return '$0.00'
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numeric)
}

export function formatEventDate(dateString) {
  if (!dateString) return 'Date TBA'
  const parsed = parseEventDateTime(dateString, '12:00')
  if (!parsed || Number.isNaN(parsed.getTime())) return String(dateString)
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed)
}

export function formatEventTime(timeString) {
  if (!timeString) return 'Time TBA'
  const match = String(timeString).trim().match(/^(\d{1,2}):(\d{2})/)
  if (!match) return String(timeString)
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return String(timeString)

  const period = hours >= 12 ? 'PM' : 'AM'
  const displayHours = hours % 12 === 0 ? 12 : hours % 12
  return `${displayHours}:${String(minutes).padStart(2, '0')} ${period}`
}

export function formatBookingDate(isoString) {
  if (!isoString) return '—'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return String(isoString)
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export function parseEventDateTime(dateString, timeString = '23:59') {
  if (!dateString) return null
  const datePart = String(dateString).split('T')[0]
  const [year, month, day] = datePart.split('-').map(Number)
  if (!year || !month || !day) {
    const fallback = new Date(dateString)
    return Number.isNaN(fallback.getTime()) ? null : fallback
  }

  const timeMatch = String(timeString || '23:59').match(/^(\d{1,2}):(\d{2})/)
  const hours = timeMatch ? Number(timeMatch[1]) : 23
  const minutes = timeMatch ? Number(timeMatch[2]) : 59
  return new Date(year, month - 1, day, hours, minutes, 0, 0)
}

export function isEventPast(event, now = new Date()) {
  if (!event?.date) return false
  const eventDate = parseEventDateTime(event.date, event.time || '23:59')
  if (!eventDate) return false
  return eventDate.getTime() < now.getTime()
}
