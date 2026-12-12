import { motion, useReducedMotion } from 'motion/react'
import { Loader2 } from 'lucide-react'

const VARIANTS = {
  primary:
    'bg-[#2563EB] text-white border border-transparent hover:bg-[#1D4ED8] shadow-[0_1px_2px_rgba(37,99,235,0.2)]',
  secondary:
    'bg-[#DBEAFE] text-[#172554] border border-transparent hover:bg-[#BFDBFE]',
  outline:
    'bg-white text-[#172554] border border-[#E8EEF7] hover:border-[#2563EB]/40 hover:bg-[#F7FAFF]',
  ghost:
    'bg-transparent text-[#64748B] border border-transparent hover:bg-[#F7FAFF] hover:text-[#172554]',
  danger:
    'bg-[#DC2626] text-white border border-transparent hover:bg-[#B91C1C]',
  dangerOutline:
    'bg-white text-[#DC2626] border border-[#DC2626]/30 hover:bg-[#DC2626]/5',
}

const SIZES = {
  sm: 'h-9 px-3.5 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4.5 text-sm gap-2 rounded-lg',
  lg: 'h-11 px-6 text-sm gap-2 rounded-xl',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  type = 'button',
  className = '',
  ...props
}) {
  const prefersReduced = useReducedMotion()
  const isDisabled = disabled || isLoading

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      whileHover={!isDisabled && !prefersReduced ? { y: -1 } : undefined}
      whileTap={!isDisabled && !prefersReduced ? { scale: 0.985 } : undefined}
      transition={{ duration: 0.14 }}
      className={`inline-flex items-center justify-center font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:opacity-55 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </motion.button>
  )
}
