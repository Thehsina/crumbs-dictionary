/**
 * Crumb's Dictionary brand logo.
 */
type BrandLogoProps = {
  compact?: boolean
}

export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <span className="inline-flex items-center select-none">
      <img
        src={compact ? '/logo-mark.png' : '/logo.png'}
        alt="Crumb’s Dictionary"
        className={
          compact
            ? 'h-6 w-6 sm:h-7 sm:w-7 object-contain'
            : 'h-8 sm:h-10 w-auto object-contain'
        }
      />
    </span>
  )
}
