import type { ReactNode } from 'react'

type EmptyStateProps = {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl bg-[#fdf8f0] px-6 py-12 text-center shadow-md ring-1 ring-[#dfd3bc]">
      <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f3ead8] text-[#785640]">
        {icon}
      </div>
      <h2 className="font-display text-xl font-bold text-[#2C221E]">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#5b4b42]">
        {description}
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  )
}
