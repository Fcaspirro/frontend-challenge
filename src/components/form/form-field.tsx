import { useId, type ReactNode } from 'react'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { cn } from '@/lib/utils'
import { RequiredMark } from './required-mark'

export interface FieldControlProps {
  id: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
  'aria-required': boolean | undefined
}

interface FormFieldProps {
  label: string
  error?: string
  required?: boolean
  hideLabel?: boolean
  className?: string
  children: (control: FieldControlProps) => ReactNode
}

export function FormField({ label, error, required, hideLabel, className, children }: FormFieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <Field data-invalid={Boolean(error)} className={cn('gap-2.5', className)}>
      <FieldLabel htmlFor={id} className={cn('gap-0.5 text-[15px] font-normal text-foreground', hideLabel && 'sr-only')}>
        {label}
        {required ? <RequiredMark /> : null}
      </FieldLabel>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? errorId : undefined,
        'aria-required': required || undefined,
      })}
      {error ? (
        <FieldError id={errorId} className="text-xs">
          {error}
        </FieldError>
      ) : null}
    </Field>
  )
}
