import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { WordCategory } from '../../types'
import { playGentleChime } from '../../utils/chime'

type CategoryCardProps = {
  category: WordCategory
  wordCount: number
}

export function CategoryCard({ category, wordCount }: CategoryCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
    >
      <Link
        to={`/words?category=${category.id}`}
        onClick={() => playGentleChime()}
        className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-white p-5 shadow-md ring-1 ring-[#eadcf8] transition-shadow hover:shadow-lg"
      >
        <div
          className={[
            'relative mb-4 flex h-24 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br',
            category.accentClassName,
          ].join(' ')}
        >
          <span className="text-4xl select-none" aria-hidden>
            {category.emoji}
          </span>
          <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/85 text-[#5c536c] transition group-hover:bg-white">
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-[#2a2238] group-hover:text-[#6d56c1]">
            {category.name}
          </h3>
          <span className="shrink-0 rounded-full bg-[#faf6f0] px-2.5 py-0.5 text-[11px] font-bold text-[#6d56c1] ring-1 ring-[#eadcf8]">
            {wordCount} {wordCount === 1 ? 'word' : 'words'}
          </span>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-[#5c536c]">
          {category.description}
        </p>
      </Link>
    </motion.div>
  )
}
