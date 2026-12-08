import { Heart } from 'lucide-react'
import { EmptyState } from '../components/common/EmptyState'
import { Button } from '../components/ui/Button'
import { WordCard } from '../components/word/WordCard'
import { words } from '../data/words'
import { useFavorites } from '../hooks/useFavorites'

export function FavoritesPage() {
  const { favoriteIds } = useFavorites()
  const favoriteWords = words.filter((word) => favoriteIds.includes(word.id))

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2C221E]">
          Bookmarked Words
        </h1>
        <p className="text-sm text-[#5b4b42]">
          Favourite pages you save stay right here on this device—ready for daily phonics practice.
        </p>
      </header>

      {favoriteWords.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-7 w-7" aria-hidden />}
          title="No favourite words yet"
          description="Tap the heart on any book page or word card to save it here for quick practice."
          action={
            <Button to="/?view=toc" variant="secondary">
              Open Table of Contents
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {favoriteWords.map((word) => (
            <WordCard key={word.id} word={word} />
          ))}
        </div>
      )}
    </div>
  )
}
