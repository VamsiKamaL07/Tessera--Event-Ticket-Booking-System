import { AlertCircle, SearchX } from 'lucide-react'
import { Button } from './Button'

export function ErrorState({
  title = 'Unable to load content',
  message = 'Something went wrong while fetching data. Please try again.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-[#DC2626]/20 bg-white px-6 py-12 text-center shadow-[0_1px_2px_rgba(23,37,84,0.03)]"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#DC2626]/10 text-[#DC2626]">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#172554]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#64748B]">{message}</p>
      {onRetry && (
        <Button variant="outline" className="mt-5" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  )
}

export function EmptyState({
  title = 'No results found',
  message = 'Try adjusting your filters or search terms.',
  actionLabel,
  onAction,
  icon: Icon = SearchX,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E8EEF7] bg-[#F7FAFF]/70 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#DBEAFE] text-[#2563EB]">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#172554]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#64748B]">{message}</p>
      {actionLabel && onAction && (
        <Button variant="outline" className="mt-5" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
