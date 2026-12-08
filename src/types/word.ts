import type { CategoryId } from './category'

export interface WordEntry {
  id: string
  slug: string
  word: string
  phonics: string
  partOfSpeech: string
  category: CategoryId
  meaning: string
  example: string
  image: string
  icon: string
  accentClassName: string
  funFact?: string
}
