import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, Mic2, Music, Theater, Trophy } from 'lucide-react'

const CATEGORY_META = {
  Concerts: {
    icon: Music,
    description: 'Live acoustic sets, orchestral evenings, and amphitheatre performances.',
  },
  Conferences: {
    icon: Mic2,
    description: 'Keynotes, engineering summits, and thoughtful industry gatherings.',
  },
  Sports: {
    icon: Trophy,
    description: 'Championship fixtures, evening matches, and stadium tournaments.',
  },
  Theatre: {
    icon: Theater,
    description: 'Contemporary plays, opening nights, and dramatic stage productions.',
  },
}

export function CategoryCard({ category, onSelect }) {
  const prefersReduced = useReducedMotion()
  const meta = CATEGORY_META[category] || CATEGORY_META.Concerts
  const Icon = meta.icon

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(category)}
      whileHover={prefersReduced ? undefined : { y: -3 }}
      whileTap={prefersReduced ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.18 }}
      className="group flex flex-col items-start rounded-2xl border border-[#E8EEF7] bg-white p-6 text-left shadow-[0_1px_2px_rgba(23,37,84,0.03)] transition-all hover:border-[#2563EB]/35 hover:bg-[#F7FAFF]/70 hover:shadow-[0_10px_24px_rgba(37,99,235,0.08)]"
    >
      <div className="flex w-full items-center justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DBEAFE] text-[#2563EB] transition-colors group-hover:bg-[#2563EB] group-hover:text-white">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <ArrowUpRight
          className="h-4 w-4 text-[#64748B] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2563EB]"
          aria-hidden="true"
        />
      </div>
      <h3 className="mt-5 text-base font-semibold text-[#172554]">{category}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">{meta.description}</p>
    </motion.button>
  )
}
