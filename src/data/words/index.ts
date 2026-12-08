import type { CategoryId, WordEntry } from '../../types'
import { actionsFeelingsWords } from './actions-feelings'
import { animalsBirdsWords } from './animals-birds'
import { clothesBodyWords } from './clothes-body'
import { colorsShapesNumbersWords } from './colors-shapes-numbers'
import { foodDrinksWords } from './food-drinks'
import { fruitsVegetablesWords } from './fruits-vegetables'
import { homeWords } from './home'
import { natureWeatherWords } from './nature-weather'
import { schoolArtMusicWords } from './school-art-music'
import { seaBugsWords } from './sea-bugs'
import { spaceEarthWords } from './space-earth'
import { vehiclesWords } from './vehicles'

export const words: WordEntry[] = [
  ...animalsBirdsWords,
  ...seaBugsWords,
  ...fruitsVegetablesWords,
  ...foodDrinksWords,
  ...natureWeatherWords,
  ...spaceEarthWords,
  ...colorsShapesNumbersWords,
  ...vehiclesWords,
  ...homeWords,
  ...clothesBodyWords,
  ...schoolArtMusicWords,
  ...actionsFeelingsWords,
]

export function getWordBySlug(slug: string): WordEntry | undefined {
  const normalized = slug.trim().toLowerCase()
  return words.find(
    (entry) =>
      entry.slug.toLowerCase() === normalized ||
      entry.id.toLowerCase() === normalized,
  )
}

export function getWordById(wordId: string): WordEntry | undefined {
  return words.find((entry) => entry.id === wordId)
}

export function getWordsByCategory(categoryId: CategoryId): WordEntry[] {
  return words.filter((entry) => entry.category === categoryId)
}
