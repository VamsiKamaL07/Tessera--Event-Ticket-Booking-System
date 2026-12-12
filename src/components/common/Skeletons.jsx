export function EventCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl border border-[#E8EEF7] bg-white shadow-[0_1px_2px_rgba(23,37,84,0.03)]"
    >
      <div className="aspect-[16/10] w-full animate-pulse bg-[#E8EEF7]" />
      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between">
          <div className="h-5 w-20 animate-pulse rounded-md bg-[#E8EEF7]" />
          <div className="h-4 w-24 animate-pulse rounded-md bg-[#F7FAFF]" />
        </div>
        <div className="h-6 w-3/4 animate-pulse rounded-md bg-[#E8EEF7]" />
        <div className="space-y-2 pt-1">
          <div className="h-4 w-2/3 animate-pulse rounded bg-[#F7FAFF]" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-[#F7FAFF]" />
        </div>
        <div className="flex items-center justify-between border-t border-[#E8EEF7] pt-4">
          <div className="h-6 w-16 animate-pulse rounded bg-[#E8EEF7]" />
          <div className="h-9 w-28 animate-pulse rounded-lg bg-[#DBEAFE]/60" />
        </div>
      </div>
    </div>
  )
}

export function BookingRowSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-4 rounded-2xl border border-[#E8EEF7] bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-center gap-4">
        <div className="h-20 w-28 shrink-0 animate-pulse rounded-xl bg-[#E8EEF7]" />
        <div className="space-y-2">
          <div className="h-4 w-28 animate-pulse rounded bg-[#F7FAFF]" />
          <div className="h-5 w-52 animate-pulse rounded bg-[#E8EEF7]" />
          <div className="h-4 w-36 animate-pulse rounded bg-[#F7FAFF]" />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="h-8 w-24 animate-pulse rounded-lg bg-[#E8EEF7]" />
        <div className="h-9 w-28 animate-pulse rounded-lg bg-[#F7FAFF]" />
      </div>
    </div>
  )
}
