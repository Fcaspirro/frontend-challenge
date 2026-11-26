import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/api/errors'
import { cn } from '@/lib/utils'

interface StateMessageProps {
  title: string
  description?: ReactNode
  action?: ReactNode
  className?: string
  tone?: 'neutral' | 'error'
}

export function StateMessage({ title, description, action, className, tone = 'neutral' }: StateMessageProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-sm bg-card px-6 py-12 text-center',
        className,
      )}
    >
      <p className={cn('text-base font-bold', tone === 'error' ? 'text-destructive' : 'text-foreground')}>{title}</p>
      {description ? <div className="max-w-md text-sm text-muted-foreground">{description}</div> : null}
      {action}
    </div>
  )
}

interface ErrorStateProps {
  error: unknown
  title?: string
  onRetry?: () => void
  className?: string
}

export function ErrorState({ error, title = 'Não foi possível carregar', onRetry, className }: ErrorStateProps) {
  return (
    <StateMessage
      tone="error"
      title={title}
      description={errorMessage(error)}
      className={className}
      action={
        onRetry ? (
          <Button variant="outline" onClick={onRetry}>
            Tentar novamente
          </Button>
        ) : null
      }
    />
  )
}
