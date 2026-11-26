import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { FormField } from './form-field'

interface EnsFieldProps<T extends FieldValues> {
  control: Control<T>
  name: Path<T>
  label?: string
  required?: boolean
}

export function EnsField<T extends FieldValues>({ control, name, label = 'Nome ENS', required }: EnsFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormField label={label} required={required} error={fieldState.error?.message}>
          {(controlProps) => (
            <div className="flex gap-2.5">
              <select
                aria-label="Domínio ENS"
                className="h-10 w-20 shrink-0 rounded-sm border border-input bg-transparent px-2.5 text-sm text-foreground"
                defaultValue=".eth"
              >
                <option value=".eth">.eth</option>
              </select>
              <Input {...field} value={field.value ?? ''} autoComplete="off" {...controlProps} />
            </div>
          )}
        </FormField>
      )}
    />
  )
}
