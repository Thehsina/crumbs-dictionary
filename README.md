<p align="left">
  <img src="public/logo.png" alt="Crumb’s Dictionary — Picture &amp; Phonics" width="280" />
</p>

# Crumb’s Dictionary

> **Big words made cosy for little learners.**
> An interactive English picture, phonics &amp; word dictionary for toddlers and early learners.

**Crumb’s Dictionary** is a mobile-first React + TypeScript learning app featuring **500 kid-friendly words** across **12 categories**, complete with phonics syllables, child-friendly definitions, example sentences, A–Z browsing, and spoken pronunciation.

---

## Features

- **500 Kid-Friendly Words Across 12 Categories** — Cleanly organised across Animals &amp; Birds, Sea Creatures &amp; Bugs, Fruits &amp; Vegetables, Yummy Food &amp; Drinks, Nature &amp; Weather, Space &amp; Earth, Colours, Shapes &amp; Numbers, Vehicles &amp; Things That Go, Around the Home, Clothes &amp; Body, School, Art &amp; Music, and Actions &amp; Feelings.
- **A–Z Alphabet Filter Bar &amp; Instant Search** — Horizontally scrollable A–Z pills on mobile paired with category filters and instant search across words, syllables, and meanings.
- **Surprise Word Button** — One-tap random word discovery with gentle Web Audio chime feedback.
- **Smooth 24-Card Pagination** — Renders 24 word cards at a time with **Load More** pagination for fast performance on mobile and desktop browsers.
- **Human Pronunciation + Speech Fallback** — Single-word playback (`speakWord`) checks `api.dictionaryapi.dev` for free human-recorded MP3 pronunciation (cached in memory) and falls back cleanly to `window.speechSynthesis` with a parent-selectable Voice menu.
- **Local Favourites** — Bookmark favourite words in `localStorage` (`crumbs-dictionary:favorites`) for quick daily practice.

---

## Word Categories (500 Words)

| Category | Words | File |
| --- | --- | --- |
| **Animals &amp; Birds** | 42 | `src/data/words/animals-birds.ts` |
| **Sea Creatures &amp; Bugs** | 42 | `src/data/words/sea-bugs.ts` |
| **Fruits &amp; Vegetables** | 42 | `src/data/words/fruits-vegetables.ts` |
| **Yummy Food &amp; Drinks** | 42 | `src/data/words/food-drinks.ts` |
| **Nature &amp; Weather** | 42 | `src/data/words/nature-weather.ts` |
| **Space &amp; Earth** | 42 | `src/data/words/space-earth.ts` |
| **Colours, Shapes &amp; Numbers** | 42 | `src/data/words/colors-shapes-numbers.ts` |
| **Vehicles &amp; Things That Go** | 42 | `src/data/words/vehicles.ts` |
| **Around the Home** | 41 | `src/data/words/home.ts` |
| **Clothes &amp; Body** | 41 | `src/data/words/clothes-body.ts` |
| **School, Art &amp; Music** | 41 | `src/data/words/school-art-music.ts` |
| **Actions &amp; Feelings** | 41 | `src/data/words/actions-feelings.ts` |

---

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Animations:** Framer Motion
- **Routing:** React Router v7
- **Icons:** Lucide React
- **Audio &amp; Speech:** Dictionary API MP3 audio (`api.dictionaryapi.dev`), `window.speechSynthesis`, and Web Audio API (`AudioContext`)

---

## Getting Started

```bash
npm install
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Type-checks with `tsc -b` and builds for production |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs ESLint across the repository |
