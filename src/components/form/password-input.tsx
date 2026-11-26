import { useState, type ComponentProps } from 'react'
import eyeIcon from '@/assets/icons/eye.svg'
import hideEyeIcon from '@/assets/icons/hide-eye.svg'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

export function PasswordInput({ className, ...props }: Omit<ComponentProps<'input'>, 'type'>) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <Input {...props} type={visible ? 'text' : 'password'} className={cn('pr-11', className)} />
      <button
        type="button"
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-sm"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
        aria-pressed={visible}
      >
        <img src={visible ? eyeIcon : hideEyeIcon} alt="" width={22} height={19} />
      </button>
    </div>
  )
}
