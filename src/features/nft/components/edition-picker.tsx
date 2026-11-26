import type { Edition } from '@/api/contracts'
import { cn } from '@/lib/utils'

interface EditionPickerProps {
  editions: Edition[]
  value: string
  onChange: (editionId: string) => void
}

export function EditionPicker({ editions, value, onChange }: EditionPickerProps) {
  return (
    <fieldset>
      <legend className="mb-3 text-[15px] font-bold">Edição:</legend>
      <div className="flex flex-wrap gap-2">
        {editions.map((edition) => {
          const soldOut = edition.available === 0
          return (
            <label key={edition.id} className="relative">
              <input
                type="radio"
                name="edicao"
                value={edition.id}
                checked={value === edition.id}
                onChange={() => onChange(edition.id)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  'inline-flex h-7 cursor-pointer items-center rounded-full border border-border px-2 text-xs text-tan uppercase transition-colors peer-checked:border-primary peer-checked:text-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring hover:border-primary',
                  soldOut && 'line-through opacity-60',
                )}
              >
                {edition.label}
                {soldOut ? <span className="sr-only"> (esgotada)</span> : null}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
