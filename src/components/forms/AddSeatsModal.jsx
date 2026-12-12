import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { addSeatsSchema } from '../../utils/validation'
import { Modal } from '../common/Modal'
import { Button } from '../common/Button'

export function AddSeatsModal({
  isOpen,
  onClose,
  onSubmit,
  event,
  isSubmitting = false,
  apiError = null,
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addSeatsSchema),
    defaultValues: { seats: 10 },
  })

  useEffect(() => {
    if (isOpen) {
      reset({ seats: 10 })
    }
  }, [isOpen, reset])

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Seats to Event"
      subtitle={event ? `${event.name} (${event.availableSeats} currently available)` : ''}
      maxWidth="max-w-md"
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

        <div>
          <label htmlFor="add-seats-input" className="mb-1.5 block text-xs font-semibold text-[#172554]">
            Additional Seats
          </label>
          <input
            id="add-seats-input"
            type="number"
            min="1"
            step="1"
            className={`h-11 w-full rounded-lg border px-3 text-sm text-[#172554] focus:outline-none ${
              errors.seats
                ? 'border-[#DC2626] bg-[#DC2626]/[0.02]'
                : 'border-[#E8EEF7] bg-[#F7FAFF]/40 focus:border-[#2563EB] focus:bg-white'
            }`}
            {...register('seats')}
          />
          {errors.seats && <p className="mt-1 text-xs text-[#DC2626]">{errors.seats.message}</p>}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#E8EEF7] pt-4">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Add Seats
          </Button>
        </div>
      </form>
    </Modal>
  )
}
