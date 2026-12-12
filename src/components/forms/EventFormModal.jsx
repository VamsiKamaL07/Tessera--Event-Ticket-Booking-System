import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { EVENT_CATEGORIES, eventFormSchema } from '../../utils/validation'
import { Modal } from '../common/Modal'
import { Button } from '../common/Button'

const DEFAULT_VALUES = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'Concerts',
  date: '',
  time: '19:00',
  price: 50,
  availableSeats: 100,
  description: '',
  imageUrl: '',
}

export function EventFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialEvent = null,
  isSubmitting = false,
  apiError = null,
}) {
  const isEditing = Boolean(initialEvent)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(eventFormSchema),
    defaultValues: DEFAULT_VALUES,
  })

  useEffect(() => {
    if (isOpen) {
      reset(
        initialEvent
          ? {
              eventCode: initialEvent.eventCode || '',
              name: initialEvent.name || '',
              venue: initialEvent.venue || '',
              category: initialEvent.category || 'Concerts',
              date: initialEvent.date || '',
              time: initialEvent.time || '19:00',
              price: initialEvent.price ?? 0,
              availableSeats: initialEvent.availableSeats ?? 0,
              description: initialEvent.description || '',
              imageUrl: initialEvent.imageUrl || '',
            }
          : DEFAULT_VALUES
      )
    }
  }, [isOpen, initialEvent, reset])

  const fieldClass = (hasError) =>
    `h-10 w-full rounded-lg border px-3 text-sm text-[#172554] transition-colors focus:outline-none ${
      hasError
        ? 'border-[#DC2626] bg-[#DC2626]/[0.02] focus:border-[#DC2626]'
        : 'border-[#E8EEF7] bg-[#F7FAFF]/40 focus:border-[#2563EB] focus:bg-white'
    }`

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Event' : 'Create New Event'}
      subtitle={
        isEditing
          ? 'Update event schedule, pricing, or venue details.'
          : 'Publish a new event to the Tessera catalog.'
      }
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {apiError && (
          <div
            role="alert"
            className="rounded-xl border border-[#DC2626]/25 bg-[#DC2626]/5 px-4 py-3 text-sm text-[#DC2626]"
          >
            {apiError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="eventCode" className="mb-1.5 block text-xs font-semibold text-[#172554]">
              Event Code
            </label>
            <input
              id="eventCode"
              type="text"
              placeholder="e.g. CON-2027-NY"
              className={fieldClass(errors.eventCode)}
              {...register('eventCode')}
            />
            {errors.eventCode && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.eventCode.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="category" className="mb-1.5 block text-xs font-semibold text-[#172554]">
              Category
            </label>
            <select
              id="category"
              className={fieldClass(errors.category)}
              {...register('category')}
            >
              {EVENT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.category.message}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="name" className="mb-1.5 block text-xs font-semibold text-[#172554]">
            Event Name
          </label>
          <input
            id="name"
            type="text"
            placeholder="e.g. Nordic Chamber & Acoustic Evening"
            className={fieldClass(errors.name)}
            {...register('name')}
          />
          {errors.name && <p className="mt-1 text-xs text-[#DC2626]">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="venue" className="mb-1.5 block text-xs font-semibold text-[#172554]">
            Venue
          </label>
          <input
            id="venue"
            type="text"
            placeholder="e.g. Symphony Hall, Boston"
            className={fieldClass(errors.venue)}
            {...register('venue')}
          />
          {errors.venue && <p className="mt-1 text-xs text-[#DC2626]">{errors.venue.message}</p>}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="date" className="mb-1.5 block text-xs font-semibold text-[#172554]">
              Date
            </label>
            <input id="date" type="date" className={fieldClass(errors.date)} {...register('date')} />
            {errors.date && <p className="mt-1 text-xs text-[#DC2626]">{errors.date.message}</p>}
          </div>

          <div>
            <label htmlFor="time" className="mb-1.5 block text-xs font-semibold text-[#172554]">
              Time
            </label>
            <input id="time" type="time" className={fieldClass(errors.time)} {...register('time')} />
            {errors.time && <p className="mt-1 text-xs text-[#DC2626]">{errors.time.message}</p>}
          </div>

          <div>
            <label htmlFor="price" className="mb-1.5 block text-xs font-semibold text-[#172554]">
              Ticket Price ($)
            </label>
            <input
              id="price"
              type="number"
              step="0.01"
              min="0"
              className={fieldClass(errors.price)}
              {...register('price')}
            />
            {errors.price && <p className="mt-1 text-xs text-[#DC2626]">{errors.price.message}</p>}
          </div>

          <div>
            <label
              htmlFor="availableSeats"
              className="mb-1.5 block text-xs font-semibold text-[#172554]"
            >
              Available Seats
            </label>
            <input
              id="availableSeats"
              type="number"
              min="0"
              step="1"
              className={fieldClass(errors.availableSeats)}
              {...register('availableSeats')}
            />
            {errors.availableSeats && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.availableSeats.message}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="imageUrl" className="mb-1.5 block text-xs font-semibold text-[#172554]">
            Event Image URL <span className="font-normal text-[#64748B]">(optional)</span>
          </label>
          <input
            id="imageUrl"
            type="url"
            placeholder="https://example.com/event-photo.jpg"
            className={fieldClass(errors.imageUrl)}
            {...register('imageUrl')}
          />
          {errors.imageUrl && (
            <p className="mt-1 text-xs text-[#DC2626]">{errors.imageUrl.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="description" className="mb-1.5 block text-xs font-semibold text-[#172554]">
            Event Description
          </label>
          <textarea
            id="description"
            rows={4}
            placeholder="Provide clear details on the program, doors opening time, and seating..."
            className={`w-full rounded-lg border px-3 py-2.5 text-sm text-[#172554] transition-colors focus:outline-none ${
              errors.description
                ? 'border-[#DC2626] bg-[#DC2626]/[0.02] focus:border-[#DC2626]'
                : 'border-[#E8EEF7] bg-[#F7FAFF]/40 focus:border-[#2563EB] focus:bg-white'
            }`}
            {...register('description')}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-[#DC2626]">{errors.description.message}</p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#E8EEF7] pt-4">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Create Event'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
