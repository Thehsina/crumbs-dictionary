import { useMemo } from 'react'
import { getWordBySlug, words } from '../data/words'
import type { WordEntry } from '../types'

export function useWords(): WordEntry[] {
  return words
}

export function useWord(slugOrId: string | undefined): WordEntry | undefined {
  return useMemo(() => {
    if (!slugOrId) return undefined
    return getWordBySlug(slugOrId)
  }, [slugOrId])
}
