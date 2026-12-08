import type { ReactNode } from 'react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { words } from '../../data/words'
import { playPaperRustle } from '../../utils/chime'

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

const TAB_COLORS = [
  'bg-rose-200 text-rose-950 border-rose-300',
  'bg-amber-200 text-amber-950 border-amber-300',
  'bg-emerald-200 text-emerald-950 border-emerald-300',
  'bg-sky-200 text-sky-950 border-sky-300',
  'bg-violet-200 text-violet-950 border-violet-300',
]

type BookFrameProps = {
  children: ReactNode
  activeLetter?: string
  showAlphabetTabs?: boolean
  showCenterCrease?: boolean
  fillHeight?: boolean
}

export function BookFrame({
  children,
  activeLetter,
  showAlphabetTabs = true,
  showCenterCrease = true,
  fillHeight = false,
}: BookFrameProps) {
  const navigate = useNavigate()

  // Map each letter A-Z to the first word starting with that letter
  const firstWordByLetter = useMemo(() => {
    const map = new Map<string, string>()
    for (const entry of words) {
      const ch = entry.word.trim().charAt(0).toUpperCase()
      if (ch && !map.has(ch)) {
        map.set(ch, entry.slug)
      }
    }
    return map
  }, [])

  const jumpToLetter = (letter: string) => {
    const slug = firstWordByLetter.get(letter)
    if (!slug) return
    playPaperRustle()
    navigate(`/word/${slug}`)
  }

  return (
    <div
      className={[
        'relative mx-auto w-full min-w-0 max-w-6xl',
        fillHeight ? 'flex h-full min-h-0 flex-col md:block md:h-auto md:min-h-0' : '',
      ].join(' ')}
    >
      {/* Mobile A-Z Horizontal Dictionary Ribbon */}
      {showAlphabetTabs ? (
        <div
          data-no-page-flip="true"
          onTouchStart={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onWheel={(e) => e.stopPropagation()}
          className="mb-1 flex w-full min-w-0 shrink-0 items-center gap-1 overflow-x-auto pb-0.5 md:mb-2 md:gap-1.5 md:hidden no-scrollbar"
          role="navigation"
          aria-label="Alphabet index tabs"
        >
          {ALPHABET.map((letter, idx) => {
            const hasWord = firstWordByLetter.has(letter)
            const isActive = activeLetter === letter
            const colorClass = TAB_COLORS[idx % TAB_COLORS.length]
            return (
              <button
                key={letter}
                type="button"
                disabled={!hasWord}
                onClick={() => jumpToLetter(letter)}
                aria-label={`Jump to letter ${letter}`}
                className={[
                  'shrink-0 min-w-[32px] rounded-t-xl rounded-b-md border px-2.5 py-1.5 text-xs font-extrabold transition-transform',
                  !hasWord
                    ? 'cursor-not-allowed border-[#dcd2be] bg-[#eee6d6] text-[#a59684] opacity-55'
                    : isActive
                      ? 'scale-105 bg-[#2C221E] text-[#FDF8F0] border-[#2C221E] shadow-sm cursor-pointer'
                      : `${colorClass} hover:scale-105 cursor-pointer`,
                ].join(' ')}
              >
                {letter}
              </button>
            )
          })}
        </div>
      ) : null}

      <div
        className={[
          'relative flex min-w-0 items-stretch',
          fillHeight ? 'min-h-0 flex-1 md:min-h-0 md:flex-none' : '',
        ].join(' ')}
      >
        {/* Hardcover Book Binding Shell */}
        <div
          className={[
            'relative min-w-0 flex-1 rounded-[1.75rem] bg-[#785640] p-1.5 sm:p-2.5 shadow-[0_24px_55px_-20px_rgba(44,34,30,0.5)] ring-1 ring-[#573c2b]',
            fillHeight ? 'flex min-h-0 flex-col md:min-h-0 md:flex-none' : '',
          ].join(' ')}
        >
          {/* Subtle page stack edge effect */}
          <div
            className={[
              'relative w-full min-w-0 rounded-[1.45rem] bg-[#efe5d3] p-1 shadow-inner',
              fillHeight ? 'flex min-h-0 flex-1 flex-col md:min-h-0 md:flex-none' : '',
            ].join(' ')}
          >
            <div
              className={[
                'book-paper relative w-full min-w-0 overflow-hidden rounded-[1.25rem] border border-[#e3d7c1] shadow-[inset_0_0_24px_rgba(120,86,64,0.08)]',
                fillHeight ? 'flex min-h-0 flex-1 flex-col md:min-h-0 md:flex-none' : '',
              ].join(' ')}
            >
              {/* Vertical center spine crease shadow (Desktop/Tablet spread) */}
              {showCenterCrease ? (
                <div
                  aria-hidden
                  className="pointer-events-none hidden md:block absolute inset-y-0 left-1/2 z-10 w-10 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#2C221E]/[0.09] to-transparent"
                />
              ) : null}
              {showCenterCrease ? (
                <div
                  aria-hidden
                  className="pointer-events-none hidden md:block absolute inset-y-0 left-1/2 z-10 w-px bg-[#cbbba0]/70"
                />
              ) : null}

              <div
                className={[
                  'relative z-20 w-full min-w-0',
                  fillHeight ? 'flex min-h-0 flex-1 flex-col md:min-h-0 md:flex-none' : '',
                ].join(' ')}
              >
                {children}
              </div>
            </div>
          </div>
        </div>

        {/* Desktop & Tablet Right-Edge A-Z Coloured Index Tabs */}
        {showAlphabetTabs ? (
          <nav
            aria-label="A to Z dictionary edge tabs"
            className="hidden md:flex flex-col justify-center gap-[2px] py-3 -ml-1.5 z-10 select-none"
          >
            {ALPHABET.map((letter, idx) => {
              const hasWord = firstWordByLetter.has(letter)
              const isActive = activeLetter === letter
              const colorClass = TAB_COLORS[idx % TAB_COLORS.length]
              return (
                <button
                  key={letter}
                  type="button"
                  disabled={!hasWord}
                  onClick={() => jumpToLetter(letter)}
                  title={
                    hasWord
                      ? `Jump to ${letter} words`
                      : `No ${letter} words yet`
                  }
                  aria-label={`Jump to letter ${letter}`}
                  className={[
                    'flex h-[16px] lg:h-[18px] items-center justify-center rounded-r-lg border border-l-0 text-[9.5px] font-extrabold tracking-tight shadow-sm transition-all',
                    !hasWord
                      ? 'w-7 cursor-not-allowed border-[#d6cbb7] bg-[#e9e1d2] text-[#a59684] opacity-55'
                      : isActive
                        ? 'w-10 translate-x-1 bg-[#2C221E] text-[#FDF8F0] border-[#2C221E] shadow-md cursor-pointer'
                        : `w-8 ${colorClass} hover:w-10 cursor-pointer`,
                  ].join(' ')}
                >
                  {letter}
                </button>
              )
            })}
          </nav>
        ) : null}
      </div>
    </div>
  )
}
