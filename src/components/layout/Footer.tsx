import { Link } from 'react-router-dom'
import { BrandLogo } from './BrandLogo'

export function Footer() {
  return (
    <footer className="shrink-0 border-t border-[#d9ceb8]/80 bg-[#fdf8f0]/85 py-2 sm:py-2.5">
      <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-1.5 sm:gap-3 text-center sm:text-left">
        <Link to="/" className="inline-flex items-center transition-transform hover:scale-[1.02]">
          <BrandLogo compact />
        </Link>

        <p className="text-[11px] sm:text-xs text-[#6e5d52]">
          &copy; {new Date().getFullYear()} Crumb’s Dictionary. Little bites of big words.
        </p>
      </div>
    </footer>
  )
}
