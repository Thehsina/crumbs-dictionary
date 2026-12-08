import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Shuffle,
  Volume2,
} from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import coverIllustration from '../assets/cover-illustration.jpg'
import { BookFrame } from '../components/book/BookFrame'
import { BookQuickSearch } from '../components/book/BookQuickSearch'
import { VoicePicker } from '../components/common/VoicePicker'
import { WordIllustration } from '../components/word/WordIllustration'
import { categories, categoryById } from '../data/categories'
import { homeHeroCopy, wordOfTheDaySlug } from '../data/home'
import { getWordBySlug, words } from '../data/words'
import { prefetchWordPronunciation, useSpeech } from '../hooks/useSpeech'
import { playGentleChime, playPaperRustle } from '../utils/chime'

const CHAPTERS = (() => {
  let runningPage = 1
  return categories.map((category, idx) => {
    const catWords = words.filter((w) => w.category === category.id)
    const startPage = runningPage
    const endPage = runningPage + Math.max(catWords.length - 1, 0)
    runningPage += catWords.length
    return {
      chapterNumber: idx + 1,
      category,
      count: catWords.length,
      startPage,
      endPage,
      firstSlug: catWords[0]?.slug ?? words[0].slug,
    }
  })
})()

export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const isTocView = searchParams.get('view') === 'toc'
  const navigate = useNavigate()
  const { speakWord, speakingMode } = useSpeech()
  const coverTouchStartX = useRef<number | null>(null)
  const coverTouchStartY = useRef<number | null>(null)

  const wordOfTheDay = getWordBySlug(wordOfTheDaySlug) ?? words[0]
  const wordOfTheDayCategory = categoryById[wordOfTheDay.category]

  useEffect(() => {
    void prefetchWordPronunciation(wordOfTheDay.word)
  }, [wordOfTheDay.word])

  const openBook = () => {
    playPaperRustle()
    setSearchParams({ view: 'toc' })
  }

  const closeToCover = () => {
    playPaperRustle()
    searchParams.delete('view')
    setSearchParams(searchParams)
  }

  const handleSurprisePage = () => {
    const randomWord = words[Math.floor(Math.random() * words.length)]
    playGentleChime()
    navigate(`/word/${randomWord.slug}`)
  }

  const leftChapters = CHAPTERS.slice(0, 6)
  const rightChapters = CHAPTERS.slice(6, 12)

  return (
    <div className="my-auto w-full min-w-0 space-y-2.5 sm:space-y-3">
      {/* Compact Search & Voice Bar above the book */}
      <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col items-center justify-between gap-2 sm:flex-row">
        <BookQuickSearch />
        <VoicePicker />
      </div>

      <AnimatePresence mode="wait">
        {!isTocView ? (
          /* ======= STORYBOOK HARDCOVER BOOK COVER ======= */
          <motion.section
            key="book-cover"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
            onTouchStart={(e) => {
              coverTouchStartX.current = e.targetTouches[0].clientX
              coverTouchStartY.current = e.targetTouches[0].clientY
            }}
            onTouchEnd={(e) => {
              if (coverTouchStartX.current === null || coverTouchStartY.current === null) return
              const endX = e.changedTouches[0].clientX
              const endY = e.changedTouches[0].clientY
              const dx = coverTouchStartX.current - endX
              const dy = coverTouchStartY.current - endY
              if (dx > 36 && Math.abs(dx) > Math.abs(dy) * 1.1) {
                openBook()
              }
              coverTouchStartX.current = null
              coverTouchStartY.current = null
            }}
            onMouseDown={(e) => {
              if (e.button !== 0) return
              if ((e.target as HTMLElement).closest('button, a')) return
              coverTouchStartX.current = e.clientX
              coverTouchStartY.current = e.clientY
            }}
            onMouseUp={(e) => {
              if (coverTouchStartX.current === null || coverTouchStartY.current === null) return
              const dx = coverTouchStartX.current - e.clientX
              const dy = coverTouchStartY.current - e.clientY
              if (dx > 36 && Math.abs(dx) > Math.abs(dy) * 1.1) {
                openBook()
              }
              coverTouchStartX.current = null
              coverTouchStartY.current = null
            }}
            onWheel={(e) => {
              if (e.deltaX > 28 && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
                openBook()
              }
            }}
            className="mx-auto w-full min-w-0 max-w-xl"
          >
            {/* Physical Hardcover Book Shell */}
            <div className="relative flex w-full min-w-0 overflow-hidden rounded-r-[1.75rem] rounded-l-[0.75rem] bg-gradient-to-b from-[#fffaf0] via-[#fdf3dc] to-[#fae8c6] text-[#2C221E] shadow-[0_24px_52px_-18px_rgba(44,34,30,0.42),6px_6px_0_#e4d3b3] ring-2 ring-[#d8c198]">
              {/* Left Red Cloth Book Spine */}
              <div
                aria-hidden
                className="relative w-5 sm:w-9 shrink-0 bg-gradient-to-r from-[#9e3124] via-[#c44536] to-[#d65a49] border-r-2 border-[#8c2a1e]/30 shadow-inner flex flex-col justify-between py-7 items-center"
              >
                <span className="h-1.5 w-3 sm:w-5 rounded-full bg-[#fff5dc]/55" />
                <span className="h-1.5 w-3 sm:w-5 rounded-full bg-[#fff5dc]/55" />
                <span className="h-1.5 w-3 sm:w-5 rounded-full bg-[#fff5dc]/55" />
              </div>

              {/* Vertical Cloth Hinge Groove */}
              <div
                aria-hidden
                className="w-1.5 sm:w-2 shrink-0 bg-gradient-to-r from-[#2C221E]/12 via-transparent to-white/40"
              />

              {/* Front Cover Paperboard */}
              <div className="relative min-w-0 flex-1 p-2.5 sm:p-4">
                {/* Printed Storybook Frame */}
                <div className="relative flex w-full min-w-0 flex-col items-center text-center rounded-[1.25rem] border-2 border-[#c44536]/30 bg-[#fffaf0]/75 px-3.5 py-3.5 sm:px-6 sm:py-5">
                  {/* Corner Book Ornaments */}
                  <span aria-hidden className="pointer-events-none absolute left-2.5 top-2.5 h-2.5 w-2.5 border-l-2 border-t-2 border-[#c44536]/40 rounded-tl-xs" />
                  <span aria-hidden className="pointer-events-none absolute right-2.5 top-2.5 h-2.5 w-2.5 border-r-2 border-t-2 border-[#c44536]/40 rounded-tr-xs" />
                  <span aria-hidden className="pointer-events-none absolute left-2.5 bottom-2.5 h-2.5 w-2.5 border-l-2 border-b-2 border-[#c44536]/40 rounded-bl-xs" />
                  <span aria-hidden className="pointer-events-none absolute right-2.5 bottom-2.5 h-2.5 w-2.5 border-r-2 border-b-2 border-[#c44536]/40 rounded-br-xs" />

                  {/* Stitched Bookplate Ribbon */}
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#c7933e] bg-[#fff3cf] px-3 py-0.5 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#8a5514]">
                    <span>{homeHeroCopy.eyebrow}</span>
                    <span aria-hidden>·</span>
                    <span>A–Z</span>
                  </div>

                  {/* Classic Storybook Title */}
                  <h1 className="font-display mt-2 text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-[#2C221E] leading-tight">
                    Crumb’s{' '}
                    <span className="text-[#c44536]">Dictionary</span>
                  </h1>

                  <p className="mt-0.5 font-display text-sm sm:text-lg italic text-[#6d5444]">
                    {homeHeroCopy.headline}
                  </p>

                  {/* Hand-Painted Watercolour Picture-Book Vignette */}
                  <div
                    onClick={openBook}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        openBook()
                      }
                    }}
                    aria-label="Open Crumb’s Dictionary"
                    className="group relative mt-3 h-44 w-44 sm:h-52 sm:w-52 overflow-hidden rounded-2xl border-2 border-[#dfcaa2] bg-[#f7f1dd] shadow-[0_10px_24px_-12px_rgba(44,34,30,0.35)] cursor-pointer transition-transform hover:scale-[1.02]"
                  >
                    <img
                      src={coverIllustration}
                      draggable={false}
                      alt="A cheerful bear wearing a red scarf reading a picture book under an apple tree with a bluebird, butterfly, ladybird, and rainbow"
                      className="h-full w-full object-cover scale-[1.32] select-none transition-transform duration-500 group-hover:scale-[1.36]"
                    />
                  </div>

                  <p className="mt-2.5 max-w-sm text-[11px] sm:text-xs leading-snug text-[#6e5d52]">
                    12 illustrated chapters with phonics syllables &amp; spoken British English.
                  </p>

                  {/* Warm Tactile Book Actions */}
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={openBook}
                      className="inline-flex items-center gap-2 rounded-full bg-[#c44536] px-5 py-2 sm:px-6 sm:py-2.5 text-xs sm:text-sm font-extrabold text-[#FFF9F0] shadow-[0_8px_18px_-6px_rgba(196,69,54,0.55)] transition-transform hover:scale-[1.03] hover:bg-[#b03a2c] active:scale-[0.98] cursor-pointer"
                    >
                      <BookOpen className="h-4 w-4" aria-hidden />
                      <span>Open Book</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </button>

                    <button
                      type="button"
                      onClick={handleSurprisePage}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#d6be93] bg-[#fff4d4] px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-[#4a3525] transition hover:bg-[#ffebc0] cursor-pointer"
                    >
                      <Shuffle className="h-3.5 w-3.5 text-[#c44536]" aria-hidden />
                      <span>Surprise Page</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>
        ) : (
          /* ======= INSIDE FRONT SPREAD: TABLE OF CONTENTS ======= */
          <motion.section
            key="book-toc"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35 }}
          >
            <BookFrame showAlphabetTabs showCenterCrease>
              <div className="grid md:grid-cols-2">
                {/* LEFT PAGE: Chapters 1-6 + Word of the Day Bookmark */}
                <div className="flex flex-col justify-between gap-3 p-3.5 sm:p-5 md:pr-7">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={closeToCover}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#f3ead8] px-3 py-1 text-xs font-bold text-[#5b4b42] hover:bg-[#e8dcc6] cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                        <span>Book Cover</span>
                      </button>

                      <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a7566]">
                        Table of Contents
                      </span>
                    </div>

                    <div>
                      <h1 className="font-display text-xl sm:text-2xl font-bold text-[#2C221E]">
                        Picture Chapters
                      </h1>
                      <p className="text-xs text-[#6e5d52]">
                        Tap any bookmark to open that chapter in the dictionary.
                      </p>
                    </div>

                    <ul className="space-y-1.5">
                      {leftChapters.map((ch) => (
                        <li key={ch.category.id}>
                          <Link
                            to={`/word/${ch.firstSlug}`}
                            onClick={() => playPaperRustle()}
                            className="group flex items-center justify-between gap-2.5 rounded-xl border border-[#e6dac3] bg-white/75 px-3 py-1.5 transition hover:border-[#c8b496] hover:bg-white shadow-xs"
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <span
                                aria-hidden
                                className={[
                                  'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-base shadow-xs',
                                  ch.category.accentClassName,
                                ].join(' ')}
                              >
                                {ch.category.emoji}
                              </span>
                              <span className="min-w-0">
                                <span className="block text-[9px] font-bold uppercase tracking-[0.14em] text-[#8a7566] leading-tight">
                                  Chapter {ch.chapterNumber}
                                </span>
                                <span className="block truncate font-display text-sm font-bold text-[#2C221E] group-hover:text-[#6d56c1] leading-snug">
                                  {ch.category.name}
                                </span>
                              </span>
                            </span>

                            <span className="shrink-0 rounded-full bg-[#fdf8f0] px-2 py-0.5 text-[10px] font-bold text-[#6e5d52] ring-1 ring-[#e6dac3]">
                              pp. {ch.startPage}–{ch.endPage}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Word of the Day Cosy Bookmark */}
                  <div className="rounded-xl border border-amber-300/70 bg-gradient-to-br from-amber-50 to-[#fdf8f0] p-2.5 shadow-xs">
                    <div className="flex items-center gap-2.5">
                      <WordIllustration
                        word={wordOfTheDay}
                        size="card"
                        className="h-12 w-12 shrink-0 rounded-lg"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-amber-800">
                            Word of the Day
                          </span>
                          <span
                            className={[
                              'rounded-full px-2 py-0.5 text-[9px] font-semibold',
                              wordOfTheDayCategory.pillClassName,
                            ].join(' ')}
                          >
                            {wordOfTheDayCategory.name}
                          </span>
                        </div>
                        <p className="font-display text-base font-bold text-[#2C221E] leading-tight">
                          {wordOfTheDay.word}{' '}
                          <span className="text-[11px] font-sans font-semibold text-[#6d56c1]">
                            ({wordOfTheDay.phonics})
                          </span>
                        </p>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => speakWord(wordOfTheDay.word)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#2C221E] px-2.5 py-0.5 text-[10px] font-bold text-[#FDF8F0] cursor-pointer"
                          >
                            <Volume2 className="h-3 w-3" aria-hidden />
                            <span>
                              {speakingMode === 'word' ? 'Playing...' : 'Hear Word'}
                            </span>
                          </button>
                          <Link
                            to={`/word/${wordOfTheDay.slug}`}
                            onClick={() => playPaperRustle()}
                            className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#2C221E] ring-1 ring-[#dfd4c0] hover:bg-[#f6ede0]"
                          >
                            <span>Open Page</span>
                            <ArrowRight className="h-3 w-3" aria-hidden />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT PAGE: Chapters 7-12 + Actions */}
                <div className="flex flex-col justify-between gap-3 border-t border-[#e6dac3] md:border-t-0 p-3.5 sm:p-5 md:pl-7">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a7566]">
                        500 Illustrated Words
                      </span>
                      <button
                        type="button"
                        onClick={handleSurprisePage}
                        className="inline-flex items-center gap-1.5 rounded-full bg-amber-300/90 px-3 py-1 text-xs font-bold text-[#2C221E] hover:bg-amber-300 cursor-pointer"
                      >
                        <Shuffle className="h-3.5 w-3.5" aria-hidden />
                        <span>Surprise Page</span>
                      </button>
                    </div>

                    <ul className="space-y-1.5">
                      {rightChapters.map((ch) => (
                        <li key={ch.category.id}>
                          <Link
                            to={`/word/${ch.firstSlug}`}
                            onClick={() => playPaperRustle()}
                            className="group flex items-center justify-between gap-2.5 rounded-xl border border-[#e6dac3] bg-white/75 px-3 py-1.5 transition hover:border-[#c8b496] hover:bg-white shadow-xs"
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <span
                                aria-hidden
                                className={[
                                  'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-base shadow-xs',
                                  ch.category.accentClassName,
                                ].join(' ')}
                              >
                                {ch.category.emoji}
                              </span>
                              <span className="min-w-0">
                                <span className="block text-[9px] font-bold uppercase tracking-[0.14em] text-[#8a7566] leading-tight">
                                  Chapter {ch.chapterNumber}
                                </span>
                                <span className="block truncate font-display text-sm font-bold text-[#2C221E] group-hover:text-[#6d56c1] leading-snug">
                                  {ch.category.name}
                                </span>
                              </span>
                            </span>

                            <span className="shrink-0 rounded-full bg-[#fdf8f0] px-2 py-0.5 text-[10px] font-bold text-[#6e5d52] ring-1 ring-[#e6dac3]">
                              pp. {ch.startPage}–{ch.endPage}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e6dac3] pt-2.5">
                    <Link
                      to="/words"
                      onClick={() => playPaperRustle()}
                      className="inline-flex items-center gap-2 rounded-full bg-[#2C221E] px-4 py-2 text-xs font-bold text-[#FDF8F0] hover:bg-[#42332d]"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden />
                      <span>Browse All 500 Cards</span>
                    </Link>

                    <span className="text-[11px] font-semibold text-[#8a7566]">
                      Tap an A–Z tab on the edge →
                    </span>
                  </div>
                </div>
              </div>
            </BookFrame>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
