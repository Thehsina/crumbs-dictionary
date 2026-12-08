/**
 * Minimalist Crumb's Dictionary brand mark.
 * To use a custom image logo instead, replace the SVG mark below with:
 *   <img src="/logo.png" alt="Crumb’s Dictionary" className="h-8 sm:h-10 w-auto object-contain" />
 * or use /logo-mark.png for the compact icon.
 */
type BrandLogoProps = {
  compact?: boolean
}

export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5 select-none">
      <span
        className="inline-flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-orange-400 text-[#2a2238] shadow-sm ring-1 ring-amber-500/30"
        aria-hidden
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 sm:h-5 sm:w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
          <circle cx="11.5" cy="9.5" r="1.1" fill="currentColor" stroke="none" />
          <circle cx="15" cy="7.5" r="0.8" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="12" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-base sm:text-xl font-bold tracking-tight text-[#2a2238]">
            Crumb’s <span className="hidden sm:inline text-[#6d56c1]">Dictionary</span>
          </span>
          <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8b7aa8] mt-0.5">
            Picture &amp; Phonics
          </span>
        </span>
      )}
    </span>
  )
}
