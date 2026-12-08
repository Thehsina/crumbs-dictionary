import { Link } from 'react-router-dom'
import { BrandLogo } from './BrandLogo'

export function Footer() {
  return (
    <footer className="shrink-0 md:border-t md:border-[#d9ceb8]/80 md:bg-[#fdf8f0]/85 md:py-2.5">
      <p className="py-1 text-center text-[10px] text-stone-500 md:hidden">
        &copy; {new Date().getFullYear()} Crumb&apos;s Dictionary · Developed by{' '}
        <a
          href="https://thehsina-portfolio.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[#6e5d52] transition-colors hover:text-[#8b5e3c] hover:underline"
        >
          Thehsina
        </a>
      </p>

      <div className="mx-auto hidden max-w-7xl items-center justify-between gap-1.5 px-4 text-center sm:flex-row sm:gap-3 sm:text-left md:flex">
        <Link to="/" className="inline-flex items-center transition-transform hover:scale-[1.02]">
          <BrandLogo compact />
        </Link>

        <p className="text-[11px] text-[#6e5d52] sm:text-xs">
          &copy; {new Date().getFullYear()} Crumb’s Dictionary. Little bites of big words.
        </p>

        <p className="text-[11px] text-[#6e5d52] sm:text-xs">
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
