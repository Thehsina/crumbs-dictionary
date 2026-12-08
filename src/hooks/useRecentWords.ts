import { useMemo, useSyncExternalStore } from 'react'
import { getWordById } from '../data/words'
import type { RecentWordEntry, WordEntry } from '../types'

const STORAGE_KEY = 'crumbs-dictionary:recent-words'
const MAX_RECENT = 6

function readRecentWords(): RecentWordEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (entry): entry is RecentWordEntry =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof (entry as RecentWordEntry).wordId === 'string' &&
        typeof (entry as RecentWordEntry).viewedAt === 'string',
    )
  } catch {
    return []
  }
}

let recentEntries = readRecentWords()
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return recentEntries
}

function writeRecentWords(entries: RecentWordEntry[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch {
    // ignore storage quota errors
  }
}

function emitChange() {
  for (const listener of listeners) {
    listener()
  }
}

export function recordRecentWord(wordId: string) {
  const current = readRecentWords().filter((entry) => entry.wordId !== wordId)
  const next: RecentWordEntry[] = [
    { wordId, viewedAt: new Date().toISOString() },
    ...current,
  ].slice(0, MAX_RECENT)

  recentEntries = next
  writeRecentWords(next)
  emitChange()
}

export function useRecentWords() {
  const entries = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  const items = useMemo(() => {
    return entries
      .map((entry) => {
        const word = getWordById(entry.wordId)
        if (!word) return null
        return { entry, word }
      })
      .filter(
        (item): item is { entry: RecentWordEntry; word: WordEntry } =>
          item !== null,
      )
  }, [entries])

  return { items, recordRecentWord }
}
