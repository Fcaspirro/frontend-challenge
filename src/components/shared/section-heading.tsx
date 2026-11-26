import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface SectionHeadingProps {
  id?: string
  children: ReactNode
  className?: string
}

export function SectionHeading({ id, children, className }: SectionHeadingProps) {
  return (
    <h2 id={id} className={cn('border-b border-border pb-2 text-sm font-bold text-primary', className)}>
      {children}
    </h2>
  )
}
