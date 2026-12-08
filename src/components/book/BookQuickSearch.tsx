import { Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { categoryById } from '../../data/categories'
import { words } from '../../data/words'
import { playPaperRustle } from '../../utils/chime'

type BookQuickSearchProps = {
  className?: string
}

export function BookQuickSearch({ className = 'max-w-md' }: BookQuickSearchProps) {
  const [query, setQuery] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const navigate = useNavigate()

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return words
      .filter(
        (entry) =>
          entry.word.toLowerCase().includes(q) ||
          entry.phonics.toLowerCase().includes(q) ||
          entry.meaning.toLowerCase().includes(q),
      )
      .slice(0, 8)
  }, [query])

  const openWord = (slug: string) => {
    playPaperRustle()
    setQuery('')
    setIsFocused(false)
    navigate(`/word/${slug}`)
  }

  return (
    <div className={['relative w-full min-w-0 shrink-0', className].filter(Boolean).join(' ')}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (matches[0]) {
            openWord(matches[0].slug)
          }
        }}
        className="relative"
      >
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7a675a]"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            window.setTimeout(() => setIsFocused(false), 160)
          }}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Look up any word (e.g. elephant, moon)..."
          aria-label="Quick word lookup"
          className="w-full rounded-full border border-[#d6cbb7] bg-[#fdf8f0] py-1.5 pl-10 pr-9 text-xs text-[#2C221E] placeholder:text-[#8c7a6b] shadow-sm focus:border-[#8a6a4f] focus:bg-white focus:outline-none sm:py-2 sm:text-sm"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8c7a6b] hover:text-[#2C221E] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        ) : null}
      </form>

      {isFocused && query.trim().length > 0 ? (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-[#dfd4c0] bg-[#fdf8f0] shadow-xl">
          {matches.length === 0 ? (
            <p className="px-4 py-3 text-xs text-[#6e5d52]">
              No matching word found. Try another spelling!
            </p>
          ) : (
            <ul className="divide-y divide-[#efe6d6]">
              {matches.map((entry) => {
                const cat = categoryById[entry.category]
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault()
                        openWord(entry.slug)
                      }}
                      className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[#f6ede0] transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="text-xl" aria-hidden>
                          {entry.icon}
                        </span>
                        <span className="min-w-0">
                          <span className="block font-display text-sm font-bold text-[#2C221E]">
                            {entry.word}
                          </span>
                          <span className="block truncate text-xs text-[#6e5d52]">
                            {entry.phonics}
                          </span>
                        </span>
                      </span>
                      <span
                        className={[
                          'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                          cat.pillClassName,
                        ].join(' ')}
                      >
                        {cat.name}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  )
}
