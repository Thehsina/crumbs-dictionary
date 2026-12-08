import { useCallback, useSyncExternalStore } from 'react'

const STORAGE_KEY = 'crumbs-dictionary:favorites'

function readFavoriteIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : []
  } catch {
    return []
  }
}

function writeFavoriteIds(ids: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // ignore storage quota errors
  }
}

let favoriteIds = readFavoriteIds()
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return favoriteIds
}

function emitChange() {
  for (const listener of listeners) {
    listener()
  }
}

function toggleFavoriteId(wordId: string) {
  const next = favoriteIds.includes(wordId)
    ? favoriteIds.filter((id) => id !== wordId)
    : [...favoriteIds, wordId]
  favoriteIds = next
  writeFavoriteIds(next)
  emitChange()
}

export function useFavorites() {
  const ids = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  const isFavorite = useCallback(
    (wordId: string) => ids.includes(wordId),
    [ids],
  )

  const toggleFavorite = useCallback((wordId: string) => {
    toggleFavoriteId(wordId)
  }, [])

  return { favoriteIds: ids, isFavorite, toggleFavorite }
}
