import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { FavoritesPage } from '../pages/FavoritesPage'
import { HomePage } from '../pages/HomePage'
import { WordDetailPage } from '../pages/WordDetailPage'
import { WordsPage } from '../pages/WordsPage'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="words" element={<WordsPage />} />
          <Route path="word/:slug" element={<WordDetailPage />} />
          <Route path="favourites" element={<FavoritesPage />} />
          <Route path="favorites" element={<Navigate to="/favourites" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
