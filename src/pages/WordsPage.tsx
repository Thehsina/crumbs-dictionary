import { BookOpen } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { EmptyState } from '../components/common/EmptyState'
import { VoicePicker } from '../components/common/VoicePicker'
import { Button } from '../components/ui/Button'
import { DictionaryFilters } from '../components/word/DictionaryFilters'
import { WordCard } from '../components/word/WordCard'
import { categories } from '../data/categories'
import { words } from '../data/words'
import type { CategoryId } from '../types'
import { playPaperRustle } from '../utils/chime'

const PAGE_SIZE = 24

function isCategoryId(value: string | null): value is CategoryId {
  return categories.some((category) => category.id === value)
}

export function WordsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialParam = searchParams.get('category')
  const activeCategory: CategoryId | 'all' = isCategoryId(initialParam)
    ? initialParam
    : 'all'

  const [selectedLetter, setSelectedLetter] = useState<string | 'all'>('all')
  const [query, setQuery] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const handleSelectCategory = (category: CategoryId | 'all') => {
    setVisibleCount(PAGE_SIZE)
    if (category === 'all') {
      searchParams.delete('category')
      setSearchParams(searchParams)
    } else {
      setSearchParams({ category })
    }
  }

  const handleLetterChange = (letter: string | 'all') => {
    setSelectedLetter(letter)
    setVisibleCount(PAGE_SIZE)
  }

  const handleQueryChange = (value: string) => {
    setQuery(value)
    setVisibleCount(PAGE_SIZE)
  }

  const handleResetFilters = () => {
    setQuery('')
    setSelectedLetter('all')
    handleSelectCategory('all')
  }

  const filteredWords = useMemo(() => {
    const q = query.trim().toLowerCase()
    return words.filter((entry) => {
      const matchesCategory =
        activeCategory === 'all' || entry.category === activeCategory
      const matchesLetter =
        selectedLetter === 'all' ||
        entry.word.trim().toUpperCase().startsWith(selectedLetter)
      const matchesQuery =
        !q ||
        entry.word.toLowerCase().includes(q) ||
        entry.phonics.toLowerCase().includes(q) ||
        entry.meaning.toLowerCase().includes(q)
      return matchesCategory && matchesLetter && matchesQuery
    })
  }, [activeCategory, selectedLetter, query])

  const visibleWords = useMemo(
    () => filteredWords.slice(0, visibleCount),
    [filteredWords, visibleCount],
  )

  const remainingCount = Math.max(filteredWords.length - visibleWords.length, 0)

  return (
    <div className="space-y-4">
      <header className="flex flex-col items-center justify-between gap-2 sm:flex-row">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2C221E]">
            Picture Word Index
          </h1>
          <p className="text-[#5b4b42] text-xs sm:text-sm">
            Browse all {words.length} illustrated words by A–Z letter, chapter category, or search.
          </p>
        </div>
        <VoicePicker />
      </header>

      <DictionaryFilters
        allWords={words}
        filteredWords={filteredWords}
        query={query}
        onQueryChange={handleQueryChange}
        selectedCategory={activeCategory}
        onCategoryChange={handleSelectCategory}
        selectedLetter={selectedLetter}
        onLetterChange={handleLetterChange}
        onResetFilters={handleResetFilters}
      />

      <div className="flex items-center justify-between text-xs font-semibold text-[#6e5d52] px-1">
        <span>
          Showing {visibleWords.length} of {filteredWords.length}{' '}
          {filteredWords.length === 1 ? 'word' : 'words'}
        </span>
        {selectedLetter !== 'all' ? <span>Letter: {selectedLetter}</span> : null}
      </div>

      {filteredWords.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-7 w-7" aria-hidden />}
          title="No words match your search"
          description="Try clearing your search, choosing another letter, or picking another category."
          action={
            <Button
              onClick={handleResetFilters}
              variant="secondary"
              className="cursor-pointer"
            >
              Show all words
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleWords.map((word) => (
              <WordCard key={word.id} word={word} />
            ))}
          </div>

          {remainingCount > 0 ? (
            <div className="pt-2 flex justify-center">
              <Button
                size="lg"
                variant="secondary"
                onClick={() => {
                  playPaperRustle()
                  setVisibleCount((prev) => prev + PAGE_SIZE)
                }}
                className="cursor-pointer shadow-sm"
              >
                <span>
                  Load More Words ({Math.min(PAGE_SIZE, remainingCount)} of{' '}
                  {remainingCount} remaining)
                </span>
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}
