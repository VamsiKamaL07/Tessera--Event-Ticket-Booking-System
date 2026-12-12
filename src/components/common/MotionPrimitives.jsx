import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

export function PageTransition({ children, className = '' }) {
  const prefersReduced = useReducedMotion()

  if (prefersReduced) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function AnimatedNumber({ value }) {
  const prefersReduced = useReducedMotion()
  const target = Number(value) || 0
  const [display, setDisplay] = useState(target)

  useEffect(() => {
    if (prefersReduced) {
      return
    }
    const start = display
    const diff = target - start
    if (diff === 0) return

    const duration = 380
    const startTime = performance.now()
    let frameId = null

    const tick = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(start + diff * eased))
      if (progress < 1) {
        frameId = requestAnimationFrame(tick)
      }
    }

    frameId = requestAnimationFrame(tick)
    return () => {
      if (frameId) cancelAnimationFrame(frameId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, prefersReduced])

  const renderedValue = prefersReduced ? target : display
  return <span>{renderedValue.toLocaleString()}</span>
}

export function SuccessCheckmark({ size = 56 }) {
  const prefersReduced = useReducedMotion()

  return (
    <div
      className="inline-flex items-center justify-center rounded-full bg-[#16A34A]/10 text-[#16A34A]"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={Math.round(size * 0.54)}
        height={Math.round(size * 0.54)}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <motion.path
          d="M5 13l4 4L19 7"
          initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
        />
      </svg>
    </div>
  )
}
