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
        isDetail
          ? 'flex-1 min-h-[140px] w-full rounded-2xl border border-[#E6D8C3]'
          : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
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

      <span
        aria-hidden
        className="pointer-events-none absolute bottom-5 left-6 select-none text-lg text-amber-500/50"
      >
        ✦
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute right-7 top-6 select-none text-sm text-indigo-400/50"
      >
        ✦
      </span>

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
            ? 'h-40 w-40 sm:h-48 sm:w-48'
            : 'h-28 w-28 sm:h-32 sm:w-32',
        ].join(' ')}
      >
        <span
          role="img"
          aria-label={word.word}
          className={
            isDetail
              ? 'select-none text-8xl leading-none sm:text-9xl'
              : 'select-none text-7xl leading-none sm:text-8xl'
          }
        >
          {word.icon}
        </span>
      </motion.div>
    </div>
  )
}
