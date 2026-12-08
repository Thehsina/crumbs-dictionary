import type { ReactNode } from 'react'

type PageContainerProps = {
  children: ReactNode
  className?: string
}

export function PageContainer({ children, className = '' }: PageContainerProps) {
  return (
    <main
      className={[
        'mx-auto w-full max-w-6xl px-4 py-4 sm:px-6 sm:py-6',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </main>
  )
}
