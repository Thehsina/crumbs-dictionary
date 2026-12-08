import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Quote,
  Shuffle,
  Volume2,
  VolumeX,
} from 'lucide-react'
import type { TouchEvent, WheelEvent } from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BookFrame } from '../components/book/BookFrame'
import { BookQuickSearch } from '../components/book/BookQuickSearch'
import { EmptyState } from '../components/common/EmptyState'
import { VoicePicker } from '../components/common/VoicePicker'
import { Button } from '../components/ui/Button'
import { FavoriteButton } from '../components/word/FavoriteButton'
import { WordIllustration } from '../components/word/WordIllustration'
import { categories, categoryById } from '../data/categories'
import { words } from '../data/words'
import { recordRecentWord } from '../hooks/useRecentWords'
import { prefetchWordPronunciation, useSpeech } from '../hooks/useSpeech'
import { useWord } from '../hooks/useWord'
import { playGentleChime, playPaperRustle } from '../utils/chime'

const SYLLABLE_PILL_COLORS = [
  'bg-amber-100 text-amber-950 ring-amber-300/70',
  'bg-rose-100 text-rose-950 ring-rose-300/70',
  'bg-sky-100 text-sky-950 ring-sky-300/70',
  'bg-emerald-100 text-emerald-950 ring-emerald-300/70',
  'bg-violet-100 text-violet-950 ring-violet-300/70',
]

export function WordDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const word = useWord(slug)
  const navigate = useNavigate()
  const shouldReduceMotion = useReducedMotion()
  const [direction, setDirection] = useState(1)
  const [mobilePageState, setMobilePageState] = useState<{
    wordId: string | undefined
    page: 'picture' | 'details'
  }>({ wordId: word?.id, page: 'picture' })
  const mobilePage =
    mobilePageState.wordId === word?.id ? mobilePageState.page : 'picture'
  const flipMobilePage = useCallback(
    (page: 'picture' | 'details') => {
      setMobilePageState({ wordId: word?.id, page })
    },
    [word?.id],
  )

  const touchStartX = useRef<number | null>(null)
  const touchStartY = useRef<number | null>(null)
  const touchEndX = useRef<number | null>(null)
  const touchEndY = useRef<number | null>(null)
  const isHorizontalSwipe = useRef(false)
  const mouseDragging = useRef(false)
  const wheelAccumX = useRef(0)
  const wheelLocked = useRef(false)
  const wheelResetTimer = useRef<number | null>(null)
  const [swipeOffset, setSwipeOffset] = useState(0)

  const {
    isSupported,
    speakingMode,
    speakWord,
    speakDefinition,
    speakExample,
    stopSpeech,
  } = useSpeech()

  useEffect(() => {
    if (word) {
      recordRecentWord(word.id)
      void prefetchWordPronunciation(word.word)
    }
  }, [word])

  const currentIndex = useMemo(
    () => (word ? words.findIndex((entry) => entry.id === word.id) : -1),
    [word],
  )
  const prevWord = currentIndex > 0 ? words[currentIndex - 1] : null
  const nextWord =
    currentIndex >= 0 && currentIndex < words.length - 1
      ? words[currentIndex + 1]
      : null

  const goToPrev = useCallback(() => {
    if (!prevWord) return
    playPaperRustle()
    setDirection(-1)
    navigate(`/word/${prevWord.slug}`)
  }, [navigate, prevWord])

  const goToNext = useCallback(() => {
    if (!nextWord) return
    playPaperRustle()
    setDirection(1)
    navigate(`/word/${nextWord.slug}`)
  }, [navigate, nextWord])

  const handleSurpriseWord = () => {
    const randomWord = words[Math.floor(Math.random() * words.length)]
    playGentleChime()
    setDirection(1)
    navigate(`/word/${randomWord.slug}`)
  }

  // Keyboard ArrowLeft / ArrowRight page-turn support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(
          document.activeElement.tagName,
        )
      ) {
        return
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        goToPrev()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        goToNext()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [goToNext, goToPrev])

  // Touch & mouse-drag handlers for page flipping
  const startDrag = (clientX: number, clientY: number) => {
    touchStartX.current = clientX
    touchStartY.current = clientY
    touchEndX.current = clientX
    touchEndY.current = clientY
    isHorizontalSwipe.current = false
    setSwipeOffset(0)
  }

  const moveDrag = useCallback(
    (clientX: number, clientY: number) => {
      if (touchStartX.current === null || touchStartY.current === null) return
      const dx = clientX - touchStartX.current
      const dy = clientY - touchStartY.current
      touchEndX.current = clientX
      touchEndY.current = clientY

      if (
        !isHorizontalSwipe.current &&
        Math.abs(dx) > 8 &&
        Math.abs(dx) > Math.abs(dy)
      ) {
        isHorizontalSwipe.current = true
      }

      if (isHorizontalSwipe.current && !shouldReduceMotion) {
        const mobile = window.matchMedia('(max-width: 767px)').matches
        const canMove = mobile
          ? (dx < 0 && (mobilePage === 'picture' || Boolean(nextWord))) ||
            (dx > 0 && (mobilePage === 'details' || Boolean(prevWord)))
          : (dx < 0 && Boolean(nextWord)) || (dx > 0 && Boolean(prevWord))
        const damped = canMove ? dx * 0.42 : dx * 0.14
        setSwipeOffset(Math.max(-84, Math.min(84, damped)))
      }
    },
    [mobilePage, nextWord, prevWord, shouldReduceMotion],
  )

  const endDrag = useCallback(
    (endX?: number, endY?: number) => {
      const startX = touchStartX.current
      const startY = touchStartY.current
      const finalX = endX ?? touchEndX.current
      const finalY = endY ?? touchEndY.current

      if (startX !== null && startY !== null && finalX !== null && finalY !== null) {
        const deltaX = startX - finalX
        const deltaY = startY - finalY
        const horizontalIntent =
          isHorizontalSwipe.current || Math.abs(deltaX) > Math.abs(deltaY) * 1.1

        if (horizontalIntent && Math.abs(deltaX) > 32) {
          const mobile = window.matchMedia('(max-width: 767px)').matches
          if (mobile && deltaX > 0 && mobilePage === 'picture') {
            flipMobilePage('details')
          } else if (mobile && deltaX < 0 && mobilePage === 'details') {
            flipMobilePage('picture')
          } else if (deltaX > 0 && nextWord) {
            goToNext()
          } else if (deltaX < 0 && prevWord) {
            goToPrev()
          }
        }
      }

      touchStartX.current = null
      touchStartY.current = null
      touchEndX.current = null
      touchEndY.current = null
      isHorizontalSwipe.current = false
      mouseDragging.current = false
      setSwipeOffset(0)
    },
    [flipMobilePage, goToNext, goToPrev, mobilePage, nextWord, prevWord],
  )

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-no-page-flip]')) return
    startDrag(e.targetTouches[0].clientX, e.targetTouches[0].clientY)
  }

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-no-page-flip]')) return
    moveDrag(e.targetTouches[0].clientX, e.targetTouches[0].clientY)
  }

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-no-page-flip]')) return
    const touch = e.changedTouches[0]
    endDrag(touch?.clientX, touch?.clientY)
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    if (
      (e.target as HTMLElement).closest(
        '[data-no-page-flip], button, a, input, select, textarea',
      )
    ) {
      return
    }
    mouseDragging.current = true
    startDrag(e.clientX, e.clientY)
  }

  useEffect(() => {
    const onWindowMouseMove = (e: MouseEvent) => {
      if (!mouseDragging.current) return
      moveDrag(e.clientX, e.clientY)
    }
    const onWindowMouseUp = (e: MouseEvent) => {
      if (!mouseDragging.current) return
      endDrag(e.clientX, e.clientY)
    }
    window.addEventListener('mousemove', onWindowMouseMove)
    window.addEventListener('mouseup', onWindowMouseUp)
    return () => {
      window.removeEventListener('mousemove', onWindowMouseMove)
      window.removeEventListener('mouseup', onWindowMouseUp)
      if (wheelResetTimer.current !== null) {
        window.clearTimeout(wheelResetTimer.current)
      }
    }
  }, [endDrag, moveDrag])

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-no-page-flip]')) return
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 4) {
      return
    }
    if (wheelResetTimer.current !== null) {
      window.clearTimeout(wheelResetTimer.current)
    }
    wheelResetTimer.current = window.setTimeout(() => {
      wheelAccumX.current = 0
      wheelLocked.current = false
      wheelResetTimer.current = null
    }, 180)

    if (wheelLocked.current) return

    wheelAccumX.current += e.deltaX
    if (Math.abs(wheelAccumX.current) >= 36) {
      wheelLocked.current = true
      if (wheelAccumX.current > 0 && nextWord) {
        goToNext()
      } else if (wheelAccumX.current < 0 && prevWord) {
        goToPrev()
      }
      wheelAccumX.current = 0
    }
  }

  if (!word) {
    return (
      <EmptyState
        icon={<BookOpen className="h-7 w-7" aria-hidden />}
        title="Page not found"
        description="We couldn’t find that word in Crumb’s Dictionary. Let’s open the Table of Contents!"
        action={
          <Button to="/?view=toc" variant="primary">
            Table of Contents
          </Button>
        }
      />
    )
  }

  const category = categoryById[word.category]
  const chapterNumber =
    categories.findIndex((cat) => cat.id === word.category) + 1
  const activeLetter = word.word.trim().charAt(0).toUpperCase()
  const syllables = word.phonics
    .split('·')
    .map((part) => part.trim())
    .filter(Boolean)

  return (
    <div className="mx-auto flex h-full min-h-0 w-full min-w-0 flex-col gap-1.5 md:my-auto md:block md:h-auto md:min-h-0 md:space-y-3">
      {/* Compact Search + Contents + Voice Bar above Book */}
      <div className="mx-auto flex w-full min-w-0 shrink-0 max-w-6xl flex-col gap-1.5 md:gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-full min-w-0 flex-col gap-1 md:flex-row md:items-center md:gap-2">
          <div className="relative flex w-full shrink-0 flex-wrap items-center gap-1.5 md:w-auto md:gap-2">
            <Link
              to="/?view=toc"
              onClick={() => playPaperRustle()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#fdf8f0] px-3 py-1 text-[11px] font-bold text-[#2C221E] ring-1 ring-[#d6cbb7] shadow-xs hover:bg-white md:py-1.5 md:text-xs"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#785640]" aria-hidden />
              <span>Contents</span>
            </Link>

            <button
              type="button"
              onClick={handleSurpriseWord}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-300/90 px-3 py-1 text-[11px] font-bold text-[#2C221E] shadow-xs hover:bg-amber-300 cursor-pointer md:py-1.5 md:text-xs"
            >
              <Shuffle className="h-3.5 w-3.5" aria-hidden />
              <span>Surprise</span>
            </button>

            <div className="sm:hidden">
              <VoicePicker compact />
            </div>
          </div>

          <BookQuickSearch />
        </div>

        <div className="hidden sm:flex">
          <VoicePicker />
        </div>
      </div>

      {/* Interactive Two-Page Book Spread */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => endDrag()}
        onMouseDown={handleMouseDown}
        onWheel={handleWheel}
        className="flex min-h-0 min-w-0 flex-1 touch-pan-y select-none cursor-grab active:cursor-grabbing md:w-full md:flex-none"
        style={{ perspective: 1400 }}
      >
        <BookFrame activeLetter={activeLetter} showAlphabetTabs showCenterCrease fillHeight>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.article
              key={word.id}
              custom={direction}
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      x: direction >= 0 ? 48 : -48,
                      rotateY: direction >= 0 ? 14 : -14,
                      scale: 0.98,
                    }
              }
              animate={{
                opacity: 1,
                x: swipeOffset,
                rotateY: shouldReduceMotion ? 0 : swipeOffset * -0.16,
                scale: 1,
              }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      x: direction >= 0 ? -48 : 48,
                      rotateY: direction >= 0 ? -16 : 16,
                      scale: 0.98,
                    }
              }
              transition={
                swipeOffset !== 0
                  ? { duration: 0.05 }
                  : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
              }
              className="flex min-h-0 flex-1 flex-col origin-center md:flex-none"
            >
              {/* Two-Page Spread Grid (Desktop/Tablet side-by-side, Mobile stacked) */}
              <div className="grid min-h-0 w-full min-w-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)] md:grid-cols-2 md:grid-rows-1 md:flex-none">
                {/* LEFT PAGE: Category Ribbon, Framed Illustration, Speaker Bubble */}
                <div className={`flex min-h-0 w-full min-w-0 flex-col items-center justify-between gap-1.5 overflow-hidden p-2 md:gap-3 md:p-5 md:pr-7 ${mobilePage === 'picture' ? 'flex' : 'hidden'} md:flex`}>
                  <div className="flex w-full items-center justify-between gap-2">
                    <Link
                      to={`/words?category=${category.id}`}
                      className={[
                        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shadow-xs',
                        category.pillClassName,
                      ].join(' ')}
                    >
                      <span aria-hidden>{category.emoji}</span>
                      <span>
                        Ch. {chapterNumber} · {category.name}
                      </span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        playPaperRustle()
                        flipMobilePage('details')
                      }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#2C221E] px-3 py-1.5 text-xs font-bold text-[#FDF8F0] shadow-sm md:hidden"
                    >
                      Details
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  </div>

                  {/* Framed Picture-Book Illustration */}
                  <WordIllustration
                    word={word}
                    size="detail"
                    className="max-h-full max-w-sm md:h-52 md:min-h-0 md:flex-none lg:h-56"
                  />

                  <h1 className="shrink-0 font-display text-2xl font-bold tracking-tight text-[#2C221E] md:hidden">
                    {word.word}
                  </h1>

                  <div className="relative flex w-full shrink-0 items-center justify-center">
                    <button
                      type="button"
                      onClick={() =>
                        speakingMode === 'word'
                          ? stopSpeech()
                          : void speakWord(word.word)
                      }
                      disabled={!isSupported}
                      className={[
                        'inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-1.5 text-xs font-extrabold shadow-md transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer md:px-6 md:py-2.5 md:text-sm',
                        speakingMode === 'word'
                          ? 'bg-amber-300 text-[#2C221E] ring-2 ring-amber-400'
                          : 'bg-[#2C221E] text-[#FDF8F0] hover:bg-[#41332d]',
                      ].join(' ')}
                    >
                      {speakingMode === 'word' ? (
                        <>
                          <VolumeX className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden />
                          <span>Stop Word</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-4 w-4 sm:h-5 sm:w-5 text-amber-300" aria-hidden />
                          <span>Tap to Hear Word</span>
                        </>
                      )}
                    </button>
                    <FavoriteButton
                      wordId={word.id}
                      className="absolute right-0 h-9 w-9"
                    />
                  </div>
                </div>

                {/* RIGHT PAGE: Word, Colour-Coded Syllables, Meaning, Read Aloud, Example */}
                <div className={`flex min-h-0 w-full min-w-0 flex-col justify-between gap-1.5 overflow-hidden border-t border-[#e6dac3] p-2 md:gap-3 md:border-t-0 md:p-5 md:pl-7 ${mobilePage === 'details' ? 'flex' : 'hidden'} md:flex`}>
                  <div className="space-y-1.5 md:space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex rounded-full bg-[#f4ecdc] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#6e5d52] ring-1 ring-[#e2d4bc]">
                        {word.partOfSpeech}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          playPaperRustle()
                          flipMobilePage('picture')
                        }}
                        className="rounded-full bg-[#2C221E] px-3 py-1.5 text-xs font-bold text-[#FDF8F0] md:hidden"
                      >
                        ← Picture
                      </button>

                      <span className="hidden text-xs font-bold tracking-wide text-[#8a7566] md:inline">
                        Page {currentIndex + 1} of {words.length}
                      </span>
                    </div>

                    {/* Large Espresso-Ink Word + Colour-Coded Phonics Syllables */}
                    <div className="space-y-2 text-center md:text-left">
                      <h1 className="font-display text-2xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#2C221E] leading-tight">
                        {word.word}
                      </h1>

                      <div
                        className="flex flex-wrap items-center justify-center md:justify-start gap-1.5"
                        aria-label={`Phonics syllables: ${word.phonics}`}
                      >
                        {syllables.map((syllable, idx) => (
                          <span
                            key={`${syllable}-${idx}`}
                            className="inline-flex items-center gap-1.5"
                          >
                            <span
                              className={[
                                'rounded-xl px-2.5 py-0.5 text-xs sm:text-sm font-extrabold tracking-wide ring-1',
                                SYLLABLE_PILL_COLORS[
                                  idx % SYLLABLE_PILL_COLORS.length
                                ],
                              ].join(' ')}
                            >
                              {syllable}
                            </span>
                            {idx < syllables.length - 1 ? (
                              <span
                                aria-hidden
                                className="text-sm font-bold text-[#a4907d]"
                              >
                                ·
                              </span>
                            ) : null}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Kid-Friendly Meaning + Read Aloud */}
                    <div className="space-y-1.5 rounded-2xl border border-[#e6dac3] bg-white/80 p-2.5 md:space-y-2 md:p-4 shadow-xs">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a7566]">
                          Meaning
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            speakingMode === 'definition'
                              ? stopSpeech()
                              : speakDefinition(word.word, word.meaning)
                          }
                          disabled={!isSupported}
                          className={[
                            'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ring-1',
                            speakingMode === 'definition'
                              ? 'bg-amber-200 text-[#2C221E] ring-amber-400'
                              : 'bg-[#f4ecdc] text-[#2C221E] ring-[#dfd1b8] hover:bg-[#eadcc5]',
                          ].join(' ')}
                        >
                          {speakingMode === 'definition' ? (
                            <>
                              <VolumeX className="h-3.5 w-3.5" aria-hidden />
                              <span>Stop</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-3.5 w-3.5" aria-hidden />
                              <span>Read Aloud</span>
                            </>
                          )}
                        </button>
                      </div>

                      <p className="text-[13px] sm:text-lg font-medium leading-snug sm:leading-relaxed text-[#2C221E]">
                        {word.meaning}
                      </p>
                    </div>

                    {/* Playful Example Sentence */}
                    <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-2.5 md:p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-900">
                          <Quote className="h-3.5 w-3.5" aria-hidden />
                          <span>Example Sentence</span>
                        </p>

                        {isSupported ? (
                          <button
                            type="button"
                            onClick={() =>
                              speakingMode === 'example'
                                ? stopSpeech()
                                : speakExample(word.example)
                            }
                            className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#2C221E] ring-1 ring-amber-200 hover:bg-amber-100 cursor-pointer"
                          >
                            <Volume2 className="h-3 w-3" aria-hidden />
                            <span>
                              {speakingMode === 'example' ? 'Stop' : 'Hear'}
                            </span>
                          </button>
                        ) : null}
                      </div>

                      <p className="mt-1 text-xs sm:mt-1.5 sm:text-base leading-snug sm:leading-relaxed text-[#46362d]">
                        &ldquo;{word.example}&rdquo;
                      </p>
                    </div>
                  </div>

                  {/* Subtle swipe/keyboard tip on desktop */}
                  <p className="hidden md:block text-right text-[11px] font-medium text-[#968373]">
                    Tip: Use ← / → arrow keys or swipe to turn pages
                  </p>
                </div>
              </div>

              {/* Mobile subtle swipe footer (no Next/Prev buttons on mobile) */}
              <div className="flex shrink-0 justify-center border-t border-[#e6dac3] bg-[#f7efe0]/75 px-2.5 py-1 text-[10px] font-bold text-[#7c6959] md:hidden">
                <span>
                  Word {currentIndex + 1} of {words.length} · Swipe to flip
                </span>
              </div>

              {/* Desktop & Tablet Tactile Page-Turning Controls */}
              <div className="hidden md:flex items-center justify-between gap-2 border-t border-[#e6dac3] bg-[#f7efe0]/80 px-4 py-2.5 sm:px-6">
                <button
                  type="button"
                  onClick={goToPrev}
                  disabled={!prevWord}
                  className={[
                    'inline-flex min-w-0 max-w-[46%] items-center gap-1.5 rounded-full px-3 py-2 sm:px-4 text-xs sm:text-sm font-extrabold transition',
                    prevWord
                      ? 'bg-white text-[#2C221E] ring-1 ring-[#d8cbb4] shadow-xs hover:bg-[#fdf8f0] cursor-pointer'
                      : 'cursor-not-allowed bg-[#efe6d6] text-[#ad9d8c] opacity-60',
                  ].join(' ')}
                >
                  <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" aria-hidden />
                  <span className="truncate">
                    <span className="sm:hidden">Prev{prevWord ? ` · ${prevWord.word}` : ''}</span>
                    <span className="hidden sm:inline">Previous Page{prevWord ? ` · ${prevWord.word}` : ''}</span>
                  </span>
                </button>

                <span className="hidden sm:inline-block shrink-0 text-xs font-bold text-[#8a7566]">
                  {currentIndex + 1} / {words.length}
                </span>

                <button
                  type="button"
                  onClick={goToNext}
                  disabled={!nextWord}
                  className={[
                    'inline-flex min-w-0 max-w-[46%] items-center gap-1.5 rounded-full px-3 py-2 sm:px-4 text-xs sm:text-sm font-extrabold transition',
                    nextWord
                      ? 'bg-[#2C221E] text-[#FDF8F0] shadow-sm hover:bg-[#41332d] cursor-pointer'
                      : 'cursor-not-allowed bg-[#efe6d6] text-[#ad9d8c] opacity-60',
                  ].join(' ')}
                >
                  <span className="truncate">
                    <span className="sm:hidden">{nextWord ? `${nextWord.word} · ` : ''}Next</span>
                    <span className="hidden sm:inline">{nextWord ? `${nextWord.word} · ` : ''}Next Page</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" aria-hidden />
                </button>
              </div>
            </motion.article>
          </AnimatePresence>
        </BookFrame>
      </div>
    </div>
  )
}
