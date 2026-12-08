import { motion, useReducedMotion } from 'framer-motion'
import type { WordEntry } from '../../types'

type WordIllustrationProps = {
  word: WordEntry
  size?: 'card' | 'detail'
  className?: string
}

export function WordIllustration({
  word,
  size = 'card',
  className = '',
}: WordIllustrationProps) {
  const shouldReduceMotion = useReducedMotion()
  const isDetail = size === 'detail'

  return (
    <div
      className={[
        'relative flex items-center justify-center overflow-hidden bg-gradient-to-br',
        word.accentClassName,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Soft decorative background shapes */}
      <svg
        viewBox="0 0 320 220"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-60"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <circle cx="48" cy="44" r="36" fill="white" fillOpacity="0.45" />
        <circle cx="275" cy="176" r="52" fill="white" fillOpacity="0.4" />
        <circle cx="268" cy="46" r="14" fill="white" fillOpacity="0.55" />
        <path
          d="M0 178 Q85 150 170 176 T320 165 L320 220 L0 220 Z"
          fill="white"
          fillOpacity="0.35"
        />
      </svg>

      {/* Subtle spark accents */}
      <span
        aria-hidden
        className="pointer-events-none absolute left-6 bottom-5 text-amber-500/50 text-lg select-none"
      >
        ✦
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute right-7 top-6 text-indigo-400/50 text-sm select-none"
      >
        ✦
      </span>

      {/* Central Illustrated Emoji Badge */}
      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : {
                y: [0, -5, 0],
              }
        }
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className={[
          'relative z-10 flex items-center justify-center rounded-full bg-white/85 shadow-[0_14px_30px_-10px_rgba(42,34,56,0.2)] ring-4 ring-white/70 backdrop-blur-sm',
          isDetail
            ? 'h-36 w-36 sm:h-44 sm:w-44'
            : 'h-24 w-24 sm:h-28 sm:w-28',
        ].join(' ')}
      >
        <span
          role="img"
          aria-label={word.word}
          className={
            isDetail
              ? 'text-7xl sm:text-8xl leading-none select-none'
              : 'text-5xl sm:text-6xl leading-none select-none'
          }
        >
          {word.icon}
        </span>
      </motion.div>
    </div>
  )
}
