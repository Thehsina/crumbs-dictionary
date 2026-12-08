import type { CategoryId } from '../types'

export const homeHeroCopy = {
  eyebrow: '500 Illustrated Words',
  headline: 'Little bites of big words.',
  subtitle:
    'Open the picture book to explore 12 illustrated chapters, sound out phonics syllables, and hear gentle pronunciation.',
  ctaLabel: 'Open Book',
} as const

export const wordOfTheDaySlug = 'lion'

export const categoryHighlightIds: readonly CategoryId[] = [
  'animals-birds',
  'sea-bugs',
  'fruits-vegetables',
  'food-drinks',
  'nature-weather',
  'space-earth',
  'colors-shapes-numbers',
  'vehicles',
  'home',
  'clothes-body',
  'school-art-music',
  'actions-feelings',
]
