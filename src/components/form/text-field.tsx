import type { ComponentProps } from 'react'
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { FormField } from './form-field'
import { PasswordInput } from './password-input'

interface TextFieldProps<T extends FieldValues> extends Omit<ComponentProps<'input'>, 'name' | 'id'> {
  control: Control<T>
  name: Path<T>
  label: string
  required?: boolean
  hideLabel?: boolean
  fieldClassName?: string
}

export function TextField<T extends FieldValues>({
  control,
  name,
  label,
  required,
  hideLabel,
  fieldClassName,
  type = 'text',
  ...inputProps
}: TextFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormField
          label={label}
          required={required}
          hideLabel={hideLabel}
          error={fieldState.error?.message}
          className={fieldClassName}
        >
          {(controlProps) =>
            type === 'password' ? (
              <PasswordInput {...inputProps} {...field} value={field.value ?? ''} {...controlProps} />
            ) : (
              <Input {...inputProps} {...field} value={field.value ?? ''} type={type} {...controlProps} />
            )
          }
        </FormField>
      )}
    />
  )
}
