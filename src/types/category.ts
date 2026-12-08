export type CategoryId =
  | 'animals-birds'
  | 'sea-bugs'
  | 'fruits-vegetables'
  | 'food-drinks'
  | 'nature-weather'
  | 'space-earth'
  | 'colors-shapes-numbers'
  | 'vehicles'
  | 'home'
  | 'clothes-body'
  | 'school-art-music'
  | 'actions-feelings'

export interface WordCategory {
  id: CategoryId
  name: string
  description: string
  emoji: string
  accentClassName: string
  pillClassName: string
}
