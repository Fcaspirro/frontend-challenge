import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface QuantityStepperProps {
  value: number
  min?: number
  max: number
  label: string
  disabled?: boolean
  onChange: (value: number) => void
  size?: 'md' | 'lg'
  className?: string
}

const stepButton =
  'inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-highlight disabled:cursor-not-allowed disabled:bg-accent disabled:text-muted-foreground'

const sizes = {
  md: { button: 'h-7.5 w-5 border border-background shadow-[0_2px_6px_rgb(0_0_0/0.35)]', icon: 'size-3' },
  lg: { button: 'h-[46px] w-[33px]', icon: 'size-4' },
}

export function QuantityStepper({ value, min = 1, max, label, disabled = false, onChange, size = 'md', className }: QuantityStepperProps) {
  const styles = sizes[size]

  return (
    <div role="group" aria-label={`Quantidade de ${label}`} className={cn('inline-flex items-center gap-3', className)}>
      <button
        type="button"
        className={cn(stepButton, styles.button)}
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= min}
        aria-label={`Diminuir quantidade de ${label}`}
      >
        <Minus className={styles.icon} strokeWidth={3} aria-hidden="true" />
      </button>
      <output className="min-w-4 text-center text-base tabular-nums" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className={cn(stepButton, styles.button)}
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        aria-label={`Aumentar quantidade de ${label}`}
      >
        <Plus className={styles.icon} strokeWidth={3} aria-hidden="true" />
      </button>
    </div>
  )
}
