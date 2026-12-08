import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Shuffle,
  Volume2,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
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

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

const FIRST_WORD_BY_LETTER = (() => {
  const map = new Map<string, string>()
  for (const entry of words) {
    const ch = entry.word.trim().charAt(0).toUpperCase()
    if (ch && !map.has(ch)) {
      map.set(ch, entry.slug)
    }
  }
  return map
})()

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
  const [tocPage, setTocPage] = useState<0 | 1>(0)
  const navigate = useNavigate()
  const { speakWord, speakingMode } = useSpeech()
  const coverTouchStartX = useRef<number | null>(null)
  const coverTouchStartY = useRef<number | null>(null)
  const tocTouchStartX = useRef<number | null>(null)
  const tocTouchStartY = useRef<number | null>(null)
  const tocWheelAccumX = useRef(0)
  const tocWheelLocked = useRef(false)
  const tocWheelTimer = useRef<number | null>(null)

  const wordOfTheDay = getWordBySlug(wordOfTheDaySlug) ?? words[0]
  const wordOfTheDayCategory = categoryById[wordOfTheDay.category]

  useEffect(() => {
    void prefetchWordPronunciation(wordOfTheDay.word)
  }, [wordOfTheDay.word])

  const openBook = () => {
    playPaperRustle()
    setTocPage(0)
    setSearchParams({ view: 'toc' })
  }

  const closeToCover = () => {
    playPaperRustle()
    setTocPage(0)
    searchParams.delete('view')
    setSearchParams(searchParams)
  }

  const flipTocPage = (nextPage: 0 | 1) => {
    if (tocPage === nextPage) return
    playPaperRustle()
    setTocPage(nextPage)
  }

  const handleSurprisePage = () => {
    const randomWord = words[Math.floor(Math.random() * words.length)]
    playGentleChime()
    navigate(`/word/${randomWord.slug}`)
  }

  const jumpToLetter = (letter: string) => {
    const slug = FIRST_WORD_BY_LETTER.get(letter)
    if (!slug) return
    playPaperRustle()
    navigate(`/word/${slug}`)
  }

  const leftChapters = CHAPTERS.slice(0, 6)
  const rightChapters = CHAPTERS.slice(6, 12)

  return (
    <div className="my-auto w-full min-w-0 space-y-2.5 sm:space-y-3">
      {isTocView ? (
        /* Compact Search & Voice Bar above the open Table of Contents book */
        <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col items-center justify-between gap-2 sm:flex-row">
          <BookQuickSearch />
          <VoicePicker />
        </div>
      ) : null}

      <AnimatePresence mode="wait">
        {!isTocView ? (
          /* ======= STORYBOOK HARDCOVER BOOK COVER + DESK PANEL ======= */
          <motion.div
            key="book-cover-stage"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
            className="mx-auto grid w-full min-w-0 max-w-5xl items-center gap-3 lg:grid-cols-[auto_1fr] lg:gap-8"
          >
            {/* Book Cover (Bottom on mobile, Left Hero on desktop) */}
            <section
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
              className="order-2 lg:order-1 mx-auto w-full min-w-0 max-w-[345px] sm:max-w-[390px] lg:w-[420px] lg:max-w-none xl:w-[455px]"
            >
              {/* Physical Hardcover Book Shell */}
              <div className="relative flex h-[435px] sm:h-[490px] lg:h-[min(74dvh,580px)] xl:h-[min(76dvh,620px)] w-full min-w-0 overflow-hidden rounded-r-[1.5rem] rounded-l-[0.65rem] bg-[#e1eef1] text-[#2C221E] shadow-[0_26px_55px_-18px_rgba(44,34,30,0.45),6px_6px_0_#f7efe0,9px_9px_0_#cbbba0] ring-1 ring-[#9bb5bf]">
                {/* Left Slate-Blue Cloth Book Spine */}
                <div
                  aria-hidden
                  className="relative w-5 sm:w-8 lg:w-9 shrink-0 bg-gradient-to-r from-[#446778] via-[#598195] to-[#6b95aa] border-r border-[#365463]/40 shadow-inner flex flex-col justify-between py-8 items-center"
                >
                  <span className="h-1.5 w-3 sm:w-4 rounded-full bg-[#fff8eb]/55" />
                  <span className="h-1.5 w-3 sm:w-4 rounded-full bg-[#fff8eb]/55" />
                  <span className="h-1.5 w-3 sm:w-4 rounded-full bg-[#fff8eb]/55" />
                </div>

                {/* Vertical Cloth Hinge Groove */}
                <div
                  aria-hidden
                  className="w-1.5 shrink-0 bg-gradient-to-r from-[#2C221E]/18 via-transparent to-white/35"
                />

                {/* Front Cover Illustrated Board */}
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
                  className="group relative min-w-0 flex-1 overflow-hidden bg-[#dfecef] cursor-pointer"
                >
                  {/* Full-Bleed Bear Reading Illustration */}
                  <img
                    src={coverIllustration}
                    draggable={false}
                    alt="A warm brown bear reading a blue picture book"
                    className="absolute inset-0 h-full w-full object-cover object-bottom select-none transition-transform duration-500 group-hover:scale-[1.02]"
                  />

                  {/* Subtle Printed Cover Border */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-2.5 sm:inset-3 rounded-[1rem] border border-[#598195]/25"
                  />

                  {/* Top Sky Title & Logo */}
                  <div className="relative z-10 flex flex-col items-center px-4 pt-4 sm:pt-5 lg:pt-6 text-center">
                    <img
                      src="/logo.png"
                      draggable={false}
                      alt="Crumb’s Dictionary"
                      className="h-11 sm:h-13 lg:h-16 w-auto object-contain select-none drop-shadow-[0_1px_0_rgba(255,255,255,0.75)]"
                    />
                    <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-0.5 text-[10px] sm:text-xs font-bold tracking-wide text-[#455a64] ring-1 ring-[#9bb5bf]/60 backdrop-blur-xs">
                      <span>{homeHeroCopy.eyebrow}</span>
                      <span aria-hidden>·</span>
                      <span>Little bites of big words</span>
                    </p>
                  </div>

                  {/* Bottom Tactile Action Buttons */}
                  <div
                    className="absolute inset-x-0 bottom-3.5 sm:bottom-5 z-10 flex items-center justify-center gap-2.5 px-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={openBook}
                      className="inline-flex items-center gap-2 rounded-full bg-[#b55b3c] px-5 py-2 sm:px-6 sm:py-2.5 text-xs sm:text-sm font-extrabold text-[#FFF9F0] shadow-[0_8px_18px_-4px_rgba(44,34,30,0.45)] ring-2 ring-[#fff8eb]/80 transition-transform hover:scale-[1.04] hover:bg-[#9f4d30] active:scale-[0.98] cursor-pointer"
                    >
                      <BookOpen className="h-4 w-4" aria-hidden />
                      <span>Open Book</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </button>

                    <button
                      type="button"
                      onClick={handleSurprisePage}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#fffaf0]/95 px-4 py-2 sm:px-4.5 sm:py-2.5 text-xs sm:text-sm font-bold text-[#3d4f58] shadow-md ring-1 ring-[#9bb5bf] backdrop-blur-xs transition-transform hover:scale-[1.04] hover:bg-white cursor-pointer"
                    >
                      <Shuffle className="h-3.5 w-3.5 text-[#b55b3c]" aria-hidden />
                      <span>Surprise</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Search, Voice & Arranged Desk Controls (Top bar on mobile, Companion panel on desktop) */}
            <div className="order-1 lg:order-2 flex w-full min-w-0 flex-col items-center gap-2 lg:items-stretch lg:rounded-[1.75rem] lg:border lg:border-[#dfd3bc] lg:bg-[#fdf8f0]/90 lg:p-6 lg:shadow-[0_18px_42px_-22px_rgba(44,34,30,0.3)] lg:gap-4">
              <div className="hidden lg:block">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8a7566]">
                  Reader’s Desk
                </p>
                <h2 className="font-display text-2xl font-bold text-[#2C221E]">
                  Explore Crumb’s Dictionary
                </h2>
              </div>

              <div className="flex w-full min-w-0 flex-col items-center gap-2 sm:flex-row sm:justify-between lg:flex-col lg:items-stretch lg:gap-3">
                <BookQuickSearch className="max-w-md lg:max-w-none" />
                <div className="lg:flex lg:justify-start">
                  <VoicePicker />
                </div>
              </div>

              {/* Desktop-only organised desk widgets */}
              <div className="hidden lg:flex lg:flex-col lg:gap-4">
                {/* Word of the Day Mini Card */}
                <div className="rounded-2xl border border-amber-300/70 bg-gradient-to-br from-amber-50 to-[#fdf8f0] p-3.5 shadow-xs">
                  <div className="flex items-center gap-3">
                    <WordIllustration
                      word={wordOfTheDay}
                      size="card"
                      className="h-14 w-14 shrink-0 rounded-xl"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-800">
                          Word of the Day
                        </span>
                        <span
                          className={[
                            'truncate rounded-full px-2 py-0.5 text-[10px] font-semibold',
                            wordOfTheDayCategory.pillClassName,
                          ].join(' ')}
                        >
                          {wordOfTheDayCategory.name}
                        </span>
                      </div>
                      <p className="font-display text-lg font-bold text-[#2C221E] leading-tight">
                        {wordOfTheDay.word}{' '}
                        <span className="text-xs font-sans font-semibold text-[#6d56c1]">
                          ({wordOfTheDay.phonics})
                        </span>
                      </p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => speakWord(wordOfTheDay.word)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#2C221E] px-2.5 py-1 text-[11px] font-bold text-[#FDF8F0] hover:bg-[#42332d] cursor-pointer"
                        >
                          <Volume2 className="h-3 w-3" aria-hidden />
                          <span>
                            {speakingMode === 'word' ? 'Playing...' : 'Hear Word'}
                          </span>
                        </button>
                        <Link
                          to={`/word/${wordOfTheDay.slug}`}
                          onClick={() => playPaperRustle()}
                          className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#2C221E] ring-1 ring-[#dfd4c0] hover:bg-[#f6ede0]"
                        >
                          <span>Open Page</span>
                          <ArrowRight className="h-3 w-3" aria-hidden />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Jump A-Z */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8a7566]">
                    Jump to Letter A–Z
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {ALPHABET.map((letter) => {
                      const hasWord = FIRST_WORD_BY_LETTER.has(letter)
                      return (
                        <button
                          key={letter}
                          type="button"
                          disabled={!hasWord}
                          onClick={() => jumpToLetter(letter)}
                          className={[
                            'min-w-[27px] rounded-lg px-1.5 py-1 text-xs font-bold transition',
                            hasWord
                              ? 'bg-white text-[#2C221E] ring-1 ring-[#dfd4c0] hover:bg-[#b55b3c] hover:text-white hover:ring-[#b55b3c] cursor-pointer'
                              : 'bg-[#f3ead8]/60 text-[#b7a896] cursor-not-allowed',
                          ].join(' ')}
                        >
                          {letter}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Primary Desk Links */}
                <div className="flex flex-wrap items-center gap-2 border-t border-[#e6dac3] pt-3">
                  <button
                    type="button"
                    onClick={openBook}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2C221E] px-4 py-2 text-xs font-bold text-[#FDF8F0] hover:bg-[#41332d] cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden />
                    <span>Table of Contents</span>
                  </button>
                  <Link
                    to="/words"
                    onClick={() => playPaperRustle()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#2C221E] ring-1 ring-[#d8cbb4] hover:bg-[#f6ede0]"
                  >
                    <span>Browse All 500 Cards</span>
                  </Link>
                  <Link
                    to="/favourites"
                    onClick={() => playPaperRustle()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#2C221E] ring-1 ring-[#d8cbb4] hover:bg-[#f6ede0]"
                  >
                    <span>Favourites</span>
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* ======= INSIDE FRONT SPREAD: TWO-PAGE TABLE OF CONTENTS ======= */
          <motion.section
            key="book-toc"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
            onTouchStart={(e) => {
              if ((e.target as HTMLElement).closest('[data-no-page-flip]')) return
              tocTouchStartX.current = e.targetTouches[0].clientX
              tocTouchStartY.current = e.targetTouches[0].clientY
            }}
            onTouchEnd={(e) => {
              if (tocTouchStartX.current === null || tocTouchStartY.current === null) return
              if (window.matchMedia('(min-width: 768px)').matches) {
                tocTouchStartX.current = null
                tocTouchStartY.current = null
                return
              }
              const dx = tocTouchStartX.current - e.changedTouches[0].clientX
              const dy = tocTouchStartY.current - e.changedTouches[0].clientY
              if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy) * 1.1) {
                if (dx > 0 && tocPage === 0) {
                  flipTocPage(1)
                } else if (dx < 0 && tocPage === 1) {
                  flipTocPage(0)
                }
              }
              tocTouchStartX.current = null
              tocTouchStartY.current = null
            }}
            onMouseDown={(e) => {
              if (e.button !== 0) return
              if (
                (e.target as HTMLElement).closest(
                  '[data-no-page-flip], button, a, input, select',
                )
              ) {
                return
              }
              tocTouchStartX.current = e.clientX
              tocTouchStartY.current = e.clientY
            }}
            onMouseUp={(e) => {
              if (tocTouchStartX.current === null || tocTouchStartY.current === null) return
              if (window.matchMedia('(min-width: 768px)').matches) {
                tocTouchStartX.current = null
                tocTouchStartY.current = null
                return
              }
              const dx = tocTouchStartX.current - e.clientX
              const dy = tocTouchStartY.current - e.clientY
              if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy) * 1.1) {
                if (dx > 0 && tocPage === 0) {
                  flipTocPage(1)
                } else if (dx < 0 && tocPage === 1) {
                  flipTocPage(0)
                }
              }
              tocTouchStartX.current = null
              tocTouchStartY.current = null
            }}
            onWheel={(e) => {
              if ((e.target as HTMLElement).closest('[data-no-page-flip]')) return
              if (window.matchMedia('(min-width: 768px)').matches) return
              if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 4) return
              if (tocWheelTimer.current !== null) {
                window.clearTimeout(tocWheelTimer.current)
              }
              tocWheelTimer.current = window.setTimeout(() => {
                tocWheelAccumX.current = 0
                tocWheelLocked.current = false
                tocWheelTimer.current = null
              }, 180)
              if (tocWheelLocked.current) return
              tocWheelAccumX.current += e.deltaX
              if (Math.abs(tocWheelAccumX.current) >= 32) {
                tocWheelLocked.current = true
                if (tocWheelAccumX.current > 0 && tocPage === 0) {
                  flipTocPage(1)
                } else if (tocWheelAccumX.current < 0 && tocPage === 1) {
                  flipTocPage(0)
                }
                tocWheelAccumX.current = 0
              }
            }}
            className="w-full min-w-0 touch-pan-y select-none"
          >
            <BookFrame showAlphabetTabs showCenterCrease>
              <div className="grid w-full min-w-0 grid-cols-1 md:grid-cols-2">
                {/* LEFT PAGE (Mobile Page 1): Chapters 1-6 + Word of the Day Bookmark */}
                <div
                  className={[
                    'w-full min-w-0 flex-col justify-between gap-2.5 p-3 sm:p-4 md:px-6 md:py-4',
                    tocPage === 0 ? 'flex' : 'hidden md:flex',
                  ].join(' ')}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={closeToCover}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#f3ead8] px-3 py-1 text-xs font-bold text-[#5b4b42] hover:bg-[#e8dcc6] cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                        <span>Book Cover</span>
                      </button>

                      {/* Mobile 2-page TOC switcher pill */}
                      <div className="flex md:hidden items-center gap-1 rounded-full bg-[#f3ead8] p-0.5">
                        <button
                          type="button"
                          onClick={() => flipTocPage(0)}
                          className="rounded-full bg-[#2C221E] px-2.5 py-0.5 text-[10px] font-bold text-[#FDF8F0] cursor-pointer"
                        >
                          Ch. 1–6
                        </button>
                        <button
                          type="button"
                          onClick={() => flipTocPage(1)}
                          className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-[#5b4b42] hover:text-[#2C221E] cursor-pointer"
                        >
                          Ch. 7–12
                        </button>
                      </div>

                      <span className="hidden md:inline text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a7566]">
                        Table of Contents
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between gap-2">
                      <h1 className="font-display text-lg sm:text-xl font-bold text-[#2C221E]">
                        Picture Chapters
                      </h1>
                      <span className="text-[11px] font-medium text-[#8a7566]">
                        Chapters 1–6
                      </span>
                    </div>

                    <ul className="space-y-1">
                      {leftChapters.map((ch) => (
                        <li key={ch.category.id}>
                          <Link
                            to={`/word/${ch.firstSlug}`}
                            onClick={() => playPaperRustle()}
                            className="group flex w-full min-w-0 items-center justify-between gap-2 rounded-xl border border-[#e6dac3] bg-white/75 px-2.5 py-1 transition hover:border-[#c8b496] hover:bg-white shadow-xs"
                          >
                            <span className="flex flex-1 items-center gap-2 min-w-0">
                              <span
                                aria-hidden
                                className={[
                                  'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-sm shadow-xs',
                                  ch.category.accentClassName,
                                ].join(' ')}
                              >
                                {ch.category.emoji}
                              </span>
                              <span className="block flex-1 min-w-0">
                                <span className="block truncate font-display text-[13px] sm:text-sm font-bold text-[#2C221E] group-hover:text-[#c44536] leading-tight">
                                  <span className="mr-1 font-sans text-[10px] font-bold text-[#8a7566]">
                                    {ch.chapterNumber}.
                                  </span>
                                  {ch.category.name}
                                </span>
                              </span>
                            </span>

                            <span className="shrink-0 whitespace-nowrap rounded-full bg-[#fdf8f0] px-2 py-0.5 text-[10px] font-bold text-[#6e5d52] ring-1 ring-[#e6dac3]">
                              pp. {ch.startPage}–{ch.endPage}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Word of the Day Compact Cosy Bookmark */}
                  <div className="rounded-xl border border-amber-300/70 bg-gradient-to-br from-amber-50 to-[#fdf8f0] p-2 shadow-xs">
                    <div className="flex items-center gap-2.5">
                      <WordIllustration
                        word={wordOfTheDay}
                        size="card"
                        className="h-11 w-11 shrink-0 rounded-lg"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-amber-800">
                            Word of the Day
                          </span>
                          <span
                            className={[
                              'truncate rounded-full px-1.5 py-0.5 text-[9px] font-semibold',
                              wordOfTheDayCategory.pillClassName,
                            ].join(' ')}
                          >
                            {wordOfTheDayCategory.name}
                          </span>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center justify-between gap-1.5">
                          <p className="font-display text-sm font-bold text-[#2C221E] leading-tight">
                            {wordOfTheDay.word}{' '}
                            <span className="text-[10px] font-sans font-semibold text-[#6d56c1]">
                              ({wordOfTheDay.phonics})
                            </span>
                          </p>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => speakWord(wordOfTheDay.word)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#2C221E] px-2 py-0.5 text-[10px] font-bold text-[#FDF8F0] cursor-pointer"
                            >
                              <Volume2 className="h-2.5 w-2.5" aria-hidden />
                              <span>
                                {speakingMode === 'word' ? 'Playing...' : 'Hear'}
                              </span>
                            </button>
                            <Link
                              to={`/word/${wordOfTheDay.slug}`}
                              onClick={() => playPaperRustle()}
                              className="inline-flex items-center gap-0.5 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#2C221E] ring-1 ring-[#dfd4c0] hover:bg-[#f6ede0]"
                            >
                              <span>Open</span>
                              <ArrowRight className="h-2.5 w-2.5" aria-hidden />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT PAGE (Mobile Page 2): Chapters 7-12 + Actions */}
                <div
                  className={[
                    'w-full min-w-0 flex-col justify-between gap-2.5 p-3 sm:p-4 md:px-6 md:py-4',
                    tocPage === 1 ? 'flex' : 'hidden md:flex',
                  ].join(' ')}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={closeToCover}
                        className="inline-flex md:hidden items-center gap-1.5 rounded-full bg-[#f3ead8] px-3 py-1 text-xs font-bold text-[#5b4b42] hover:bg-[#e8dcc6] cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                        <span>Book Cover</span>
                      </button>

                      {/* Mobile 2-page TOC switcher pill */}
                      <div className="flex md:hidden items-center gap-1 rounded-full bg-[#f3ead8] p-0.5">
                        <button
                          type="button"
                          onClick={() => flipTocPage(0)}
                          className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-[#5b4b42] hover:text-[#2C221E] cursor-pointer"
                        >
                          Ch. 1–6
                        </button>
                        <button
                          type="button"
                          onClick={() => flipTocPage(1)}
                          className="rounded-full bg-[#2C221E] px-2.5 py-0.5 text-[10px] font-bold text-[#FDF8F0] cursor-pointer"
                        >
                          Ch. 7–12
                        </button>
                      </div>

                      <span className="hidden md:inline text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a7566]">
                        500 Illustrated Words
                      </span>

                      <button
                        type="button"
                        onClick={handleSurprisePage}
                        className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-amber-300/90 px-3 py-1 text-xs font-bold text-[#2C221E] hover:bg-amber-300 cursor-pointer"
                      >
                        <Shuffle className="h-3.5 w-3.5" aria-hidden />
                        <span>Surprise Page</span>
                      </button>
                    </div>

                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="font-display text-lg sm:text-xl font-bold text-[#2C221E]">
                        More Chapters
                      </h2>
                      <span className="text-[11px] font-medium text-[#8a7566]">
                        Chapters 7–12
                      </span>
                    </div>

                    <ul className="space-y-1">
                      {rightChapters.map((ch) => (
                        <li key={ch.category.id}>
                          <Link
                            to={`/word/${ch.firstSlug}`}
                            onClick={() => playPaperRustle()}
                            className="group flex w-full min-w-0 items-center justify-between gap-2 rounded-xl border border-[#e6dac3] bg-white/75 px-2.5 py-1 transition hover:border-[#c8b496] hover:bg-white shadow-xs"
                          >
                            <span className="flex flex-1 items-center gap-2 min-w-0">
                              <span
                                aria-hidden
                                className={[
                                  'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-sm shadow-xs',
                                  ch.category.accentClassName,
                                ].join(' ')}
                              >
                                {ch.category.emoji}
                              </span>
                              <span className="block flex-1 min-w-0">
                                <span className="block truncate font-display text-[13px] sm:text-sm font-bold text-[#2C221E] group-hover:text-[#c44536] leading-tight">
                                  <span className="mr-1 font-sans text-[10px] font-bold text-[#8a7566]">
                                    {ch.chapterNumber}.
                                  </span>
                                  {ch.category.name}
                                </span>
                              </span>
                            </span>

                            <span className="shrink-0 whitespace-nowrap rounded-full bg-[#fdf8f0] px-2 py-0.5 text-[10px] font-bold text-[#6e5d52] ring-1 ring-[#e6dac3]">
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
                      className="inline-flex items-center gap-2 rounded-full bg-[#2C221E] px-4 py-1.5 text-xs font-bold text-[#FDF8F0] hover:bg-[#42332d]"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden />
                      <span>Browse All 500 Cards</span>
                    </Link>

                    <button
                      type="button"
                      onClick={handleSurprisePage}
                      className="inline-flex md:hidden items-center gap-1 rounded-full bg-amber-300/90 px-3 py-1.5 text-xs font-bold text-[#2C221E] hover:bg-amber-300 cursor-pointer"
                    >
                      <Shuffle className="h-3.5 w-3.5" aria-hidden />
                      <span>Surprise</span>
                    </button>

                    <span className="hidden md:inline text-[11px] font-semibold text-[#8a7566]">
                      Tap an A–Z tab on the edge →
                    </span>
                  </div>
                </div>
              </div>

              {/* Mobile subtle 2-page TOC swipe footer */}
              <div className="flex md:hidden items-center justify-between gap-2 border-t border-[#e6dac3] bg-[#f7efe0]/75 px-3 py-1.5 text-[10px] font-bold text-[#7c6959] whitespace-nowrap">
                <span>{tocPage === 1 ? '← Ch. 1–6' : 'Contents'}</span>
                <span className="rounded-full bg-white/85 px-2.5 py-0.5 text-[#5b4b42] ring-1 ring-[#e2d4bc]">
                  Page {tocPage + 1} / 2 · Swipe
                </span>
                <span>{tocPage === 0 ? 'Ch. 7–12 →' : '500 Words'}</span>
              </div>
            </BookFrame>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
