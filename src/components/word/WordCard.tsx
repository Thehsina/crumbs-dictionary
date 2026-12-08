import { motion } from 'framer-motion'
import { ArrowRight, Volume2 } from 'lucide-react'
import type { MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { categoryById } from '../../data/categories'
import { prefetchWordPronunciation, useSpeech } from '../../hooks/useSpeech'
import type { WordEntry } from '../../types'
import { playPaperRustle } from '../../utils/chime'
import { FavoriteButton } from './FavoriteButton'
import { WordIllustration } from './WordIllustration'

type WordCardProps = {
  word: WordEntry
  badge?: string
}

export function WordCard({ word, badge }: WordCardProps) {
  const category = categoryById[word.category]
  const { speakWord, speakingMode, activeWordKey } = useSpeech()
  const isPlayingThisWord =
    speakingMode === 'word' &&
    activeWordKey === word.word.trim().toLowerCase()

  const handleListen = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    e.stopPropagation()
    void speakWord(word.word)
  }

  return (
    <motion.article
      whileHover={{ y: -5 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      onMouseEnter={() => {
        void prefetchWordPronunciation(word.word)
      }}
      onTouchStart={() => {
        void prefetchWordPronunciation(word.word)
      }}
      className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-[#fdf8f0] shadow-[0_12px_36px_-20px_rgba(44,34,30,0.3)] ring-1 ring-[#dfd3bc]"
    >
      <div className="relative overflow-hidden">
        <Link
          to={`/word/${word.slug}`}
          onClick={() => playPaperRustle()}
          className="block"
        >
          <WordIllustration
            word={word}
            size="card"
            className="aspect-[5/4] w-full transition duration-500 group-hover:scale-[1.03]"
          />

          <div
            className={[
              'absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm backdrop-blur-sm',
              category.pillClassName,
            ].join(' ')}
          >
            <span aria-hidden>{category.emoji}</span>
            <span>{category.name}</span>
          </div>

          {badge ? (
            <div className="absolute left-3 top-3 rounded-full bg-[#2a2238] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-200">
              {badge}
            </div>
          ) : null}
        </Link>

        <Link
          to={`/word/${word.slug}`}
          onClick={() => playPaperRustle()}
          className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#2C221E] px-3 py-1.5 text-xs font-bold text-[#FDF8F0] shadow-sm transition-colors hover:bg-[#41332d]"
        >
          <span>Details</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>

      <Link
        to={`/word/${word.slug}`}
        onClick={() => playPaperRustle()}
        className="flex flex-1 flex-col"
      >
        <div className="flex flex-1 flex-col gap-2 px-5 pt-5 pb-3">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display text-2xl font-bold tracking-tight text-[#2a2238] group-hover:text-[#6d56c1] transition-colors">
              {word.word}
            </h3>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8b7aa8]">
              {word.partOfSpeech}
            </span>
          </div>

          <p className="inline-flex w-fit rounded-lg bg-[#faf6f0] px-2.5 py-1 text-xs font-semibold tracking-wide text-[#6d56c1] ring-1 ring-[#eadcf8]">
            {word.phonics}
          </p>

          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[#5c536c]">
            {word.meaning}
          </p>
        </div>
      </Link>

      {/* Separate footer row outside <Link> so Listen never nests inside <a> */}
      <div className="flex items-center justify-between gap-2 px-5 pb-5 pt-1">
        <button
          type="button"
          onClick={handleListen}
          aria-label={`Listen to ${word.word}`}
          className={[
            'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ring-1',
            isPlayingThisWord
              ? 'bg-amber-100 text-amber-900 ring-amber-300'
              : 'bg-[#faf6f0] text-[#4e3c6c] ring-[#eadcf8] hover:bg-[#f3ebff]',
          ].join(' ')}
        >
          <Volume2 className="h-3.5 w-3.5" aria-hidden />
          <span>{isPlayingThisWord ? 'Playing...' : 'Listen'}</span>
        </button>

        <FavoriteButton wordId={word.id} />
      </div>
    </motion.article>
  )
}
