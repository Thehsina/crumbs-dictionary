import { Search, Shuffle, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { categories } from '../../data/categories'
import type { CategoryId, WordEntry } from '../../types'
import { playGentleChime } from '../../utils/chime'

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

type DictionaryFiltersProps = {
  allWords: WordEntry[]
  filteredWords: WordEntry[]
  query: string
  onQueryChange: (value: string) => void
  selectedCategory: CategoryId | 'all'
  onCategoryChange: (category: CategoryId | 'all') => void
  selectedLetter: string | 'all'
  onLetterChange: (letter: string | 'all') => void
  onResetFilters: () => void
}

export function DictionaryFilters({
  allWords,
  filteredWords,
  query,
  onQueryChange,
  selectedCategory,
  onCategoryChange,
  selectedLetter,
  onLetterChange,
  onResetFilters,
}: DictionaryFiltersProps) {
  const navigate = useNavigate()

  const handleSurpriseWord = () => {
    const pool = filteredWords.length > 0 ? filteredWords : allWords
    if (pool.length === 0) return
    const randomWord = pool[Math.floor(Math.random() * pool.length)]
    playGentleChime()
    navigate(`/word/${randomWord.slug}`)
  }

  const hasActiveFilter =
    query.trim().length > 0 ||
    selectedCategory !== 'all' ||
    selectedLetter !== 'all'

  return (
    <div className="space-y-3 rounded-2xl bg-white/90 p-3 sm:p-4 ring-1 ring-[#eadcf8] shadow-sm">
      {/* Top Row: Search Bar + Surprise Word + Reset */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8b7aa8]"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search words or meanings..."
            aria-label="Search dictionary words or meanings"
            className="w-full rounded-full border border-[#eadcf8] bg-[#faf6f0] py-2.5 pl-10 pr-4 text-sm text-[#2a2238] placeholder:text-[#8b7aa8] focus:border-[#6d56c1] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSurpriseWord}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 px-4 py-2 text-xs sm:text-sm font-bold text-[#2a2238] shadow-sm transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <Shuffle className="h-4 w-4" aria-hidden />
            <span>Surprise Word</span>
          </button>

          {hasActiveFilter ? (
            <button
              type="button"
              onClick={() => {
                playGentleChime()
                onResetFilters()
              }}
              className="inline-flex items-center gap-1 rounded-full bg-[#faf6f0] px-3.5 py-2 text-xs font-semibold text-[#5c536c] ring-1 ring-[#eadcf8] hover:bg-[#f0e8ff] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
              <span>Clear</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* A-Z Alphabet Filter Bar (horizontally scrollable on mobile) */}
      <div className="space-y-1.5">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8b7aa8]">
          Filter A–Z
        </p>
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1.5 no-scrollbar"
          role="group"
          aria-label="Filter words by starting letter"
        >
          <button
            type="button"
            onClick={() => {
              playGentleChime()
              onLetterChange('all')
            }}
            className={[
              'shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer',
              selectedLetter === 'all'
                ? 'bg-[#2a2238] text-amber-200 shadow-sm'
                : 'bg-[#faf6f0] text-[#5c536c] hover:bg-[#f0e8ff]',
            ].join(' ')}
          >
            All
          </button>
          {ALPHABET.map((letter) => {
            const active = selectedLetter === letter
            return (
              <button
                key={letter}
                type="button"
                onClick={() => {
                  playGentleChime()
                  onLetterChange(active ? 'all' : letter)
                }}
                aria-pressed={active}
                className={[
                  'shrink-0 min-w-[34px] rounded-full px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                  active
                    ? 'bg-[#6d56c1] text-white shadow-sm'
                    : 'bg-[#faf6f0] text-[#5c536c] hover:bg-[#f0e8ff]',
                ].join(' ')}
              >
                {letter}
              </button>
            )
          })}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="space-y-1.5">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8b7aa8]">
          Categories
        </p>
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1.5 sm:flex-wrap sm:overflow-visible sm:pb-0"
          role="group"
          aria-label="Filter words by category"
        >
          <button
            type="button"
            onClick={() => {
              playGentleChime()
              onCategoryChange('all')
            }}
            className={[
              'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
              selectedCategory === 'all'
                ? 'bg-[#6d56c1] text-white shadow-sm'
                : 'bg-[#faf6f0] text-[#5c536c] hover:bg-[#f0e8ff]',
            ].join(' ')}
          >
            All ({allWords.length})
          </button>
          {categories.map((cat) => {
            const count = allWords.filter((w) => w.category === cat.id).length
            const active = selectedCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  playGentleChime()
                  onCategoryChange(active ? 'all' : cat.id)
                }}
                aria-pressed={active}
                className={[
                  'shrink-0 inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                  active
                    ? 'bg-[#6d56c1] text-white shadow-sm'
                    : 'bg-[#faf6f0] text-[#5c536c] hover:bg-[#f0e8ff]',
                ].join(' ')}
              >
                <span aria-hidden>{cat.emoji}</span>
                <span>{cat.name}</span>
                <span className="opacity-75">({count})</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
