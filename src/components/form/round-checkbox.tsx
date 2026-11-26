import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function RoundCheckbox({ className, ...props }: Omit<ComponentProps<'input'>, 'type'>) {
  return (
    <input
      type="checkbox"
      className={cn(
        'size-4 shrink-0 cursor-pointer appearance-none rounded-full border border-primary transition-colors checked:bg-primary checked:shadow-[inset_0_0_0_3px_var(--color-background)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}
