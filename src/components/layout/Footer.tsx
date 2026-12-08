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

        <p className="text-[11px] sm:text-xs text-[#6e5d52]">
          Developed by{' '}
          <a
            href="https://thehsina-portfolio.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium transition-colors hover:text-[#8b5e3c] hover:underline"
          >
            Thehsina
          </a>
        </p>
      </div>
    </footer>
  )
}
