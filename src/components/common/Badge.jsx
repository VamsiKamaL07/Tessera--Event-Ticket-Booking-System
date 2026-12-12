const TONE_CLASSES = {
  blue: 'bg-[#DBEAFE] text-[#1D4ED8] border-[#2563EB]/15',
  navy: 'bg-[#172554] text-white border-[#172554]',
  success: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/20',
  danger: 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/20',
  neutral: 'bg-[#F7FAFF] text-[#64748B] border-[#E8EEF7]',
}

export function Badge({ children, tone = 'blue', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-medium tracking-tight ${TONE_CLASSES[tone] || TONE_CLASSES.blue} ${className}`}
    >
      {children}
    </span>
  )
}
