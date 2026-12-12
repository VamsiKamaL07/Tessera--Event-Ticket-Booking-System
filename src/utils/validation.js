import { z } from 'zod'

export const EVENT_CATEGORIES = ['Concerts', 'Conferences', 'Sports', 'Theatre']

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required.')
    .email('Please enter a valid email address.'),
  password: z
    .string()
    .min(1, 'Password is required.')
    .min(6, 'Password must be at least 6 characters.'),
})

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters.')
      .max(100, 'Full name must be under 100 characters.'),
    email: z
      .string()
      .trim()
      .min(1, 'Email address is required.')
      .email('Please enter a valid email address.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .regex(/[A-Za-z]/, 'Password must include at least one letter.')
      .regex(/\d/, 'Password must include at least one number.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })

export const eventFormSchema = z.object({
  eventCode: z
    .string()
    .trim()
    .min(3, 'Event code must be at least 3 characters.')
    .max(24, 'Event code must be 24 characters or fewer.')
    .regex(/^[A-Za-z0-9_-]+$/, 'Use only letters, numbers, hyphens, or underscores.'),
  name: z
    .string()
    .trim()
    .min(3, 'Event name must be at least 3 characters.')
    .max(140, 'Event name is too long.'),
  venue: z
    .string()
    .trim()
    .min(2, 'Venue name is required.')
    .max(140, 'Venue name is too long.'),
  category: z.enum(['Concerts', 'Conferences', 'Sports', 'Theatre'], {
    errorMap: () => ({ message: 'Select a valid event category.' }),
  }),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter a valid date (YYYY-MM-DD).'),
  time: z
    .string()
    .trim()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Enter a valid start time (HH:MM).'),
  price: z.coerce
    .number({ invalid_type_error: 'Ticket price must be a number.' })
    .min(0, 'Ticket price cannot be negative.')
    .max(100000, 'Ticket price exceeds maximum limit.'),
  availableSeats: z.coerce
    .number({ invalid_type_error: 'Available seats must be a whole number.' })
    .int('Available seats must be a whole number.')
    .min(0, 'Available seats cannot be negative.')
    .max(1000000, 'Seat count is too large.'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters.')
    .max(2000, 'Description must be 2000 characters or fewer.'),
  imageUrl: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^https?:\/\/.+/i.test(value) || value.startsWith('/'),
      'Image URL must start with http://, https://, or /'
    ),
})

export const addSeatsSchema = z.object({
  seats: z.coerce
    .number({ invalid_type_error: 'Enter a valid number of seats.' })
    .int('Seat count must be a whole number.')
    .min(1, 'Add at least 1 seat.')
    .max(50000, 'Cannot add more than 50,000 seats at once.'),
})

export function validateTicketQuantity(quantity, availableSeats, { isPast = false } = {}) {
  if (isPast) {
    return { valid: false, error: 'Bookings are closed because this event has already passed.' }
  }
  if (availableSeats <= 0) {
    return { valid: false, error: 'This event is currently sold out.' }
  }
  if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1) {
    return { valid: false, error: 'Select at least 1 whole ticket.' }
  }
  if (quantity > availableSeats) {
    return {
      valid: false,
      error: `Only ${availableSeats} ${availableSeats === 1 ? 'seat is' : 'seats are'} available.`,
    }
  }
  return { valid: true, error: null }
}
