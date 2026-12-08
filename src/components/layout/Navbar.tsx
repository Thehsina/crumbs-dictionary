import { BookOpen, Heart, Home } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { BrandLogo } from './BrandLogo'

export function Navbar() {
  return (
    <header className="z-40 shrink-0 md:border-b md:border-[#d9ceb8]/80 md:bg-[#fdf8f0]/90 md:backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 py-1 md:px-6 md:py-2.5 lg:px-8">
        <NavLink
          to="/"
          aria-label="Crumb’s Dictionary home"
          className="group inline-flex items-center shrink-0 transition-transform hover:scale-[1.02]"
        >
          <BrandLogo />
        </NavLink>

        <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-2 shrink-0">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `inline-flex items-center gap-1 sm:gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] sm:px-4 sm:py-2 sm:text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-[#2C221E] text-[#FDF8F0] shadow-sm'
                  : 'text-[#5b4b42] hover:bg-[#f3ead8] hover:text-[#2C221E]'
              }`
            }
          >
            <Home className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden />
            <span className="sm:hidden">Cover</span>
            <span className="hidden sm:inline">Book Cover</span>
          </NavLink>

          <NavLink
            to="/words"
            className={({ isActive }) =>
              `inline-flex items-center gap-1 sm:gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] sm:px-4 sm:py-2 sm:text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-[#2C221E] text-[#FDF8F0] shadow-sm'
                  : 'text-[#5b4b42] hover:bg-[#f3ead8] hover:text-[#2C221E]'
              }`
            }
          >
            <BookOpen className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden />
            <span>Index</span>
          </NavLink>

          <NavLink
            to="/favourites"
            className={({ isActive }) =>
              `inline-flex items-center gap-1 sm:gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] sm:px-4 sm:py-2 sm:text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-[#2C221E] text-[#FDF8F0] shadow-sm'
                  : 'text-[#5b4b42] hover:bg-[#f3ead8] hover:text-[#2C221E]'
              }`
            }
          >
            <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden />
            <span>Favourites</span>
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
