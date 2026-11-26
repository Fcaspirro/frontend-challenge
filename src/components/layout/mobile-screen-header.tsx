import { useCanGoBack, useRouter } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import prevIcon from '@/assets/icons/prev.svg'
import { cn } from '@/lib/utils'

interface MobileScreenHeaderProps {
  title: string
  action?: ReactNode
  className?: string
}

export function BackButton({ className }: { className?: string }) {
  const router = useRouter()
  const canGoBack = useCanGoBack()

  return (
    <button
      type="button"
      onClick={() => (canGoBack ? router.history.back() : router.navigate({ to: '/' }))}
      className={cn(
        'inline-flex size-9 items-center justify-center rounded-full bg-card text-tan ring-1 ring-border',
        className,
      )}
      aria-label="Voltar"
    >
      <img src={prevIcon} alt="" width={7} height={12} />
    </button>
  )
}

export function MobileScreenHeader({ title, action, className }: MobileScreenHeaderProps) {
  return (
    <div className={cn('flex items-center gap-4 pt-8 pb-3 md:hidden', className)}>
      <BackButton />
      <h1 className="flex-1 text-lg font-bold">{title}</h1>
      {action}
    </div>
  )
}
