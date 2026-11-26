import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import type { Coupon } from '@/api/contracts'
import { errorMessage } from '@/api/errors'
import { useApplyCoupon, useRemoveCoupon } from '../hooks'

export function CouponForm({ coupon }: { coupon: Coupon | null }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const apply = useApplyCoupon()
  const remove = useRemoveCoupon()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!code.trim()) {
      setError('Digite um código promocional.')
      return
    }

    apply.mutate(code, {
      onSuccess: () => {
        setError(null)
        setCode('')
        toast.success('Código promocional aplicado.')
      },
      onError: (mutationError) => setError(errorMessage(mutationError)),
    })
  }

  if (coupon) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-sm border border-primary px-3 py-2 text-sm">
        <p>
          <span className="font-bold text-primary">{coupon.code}</span> aplicado ({coupon.percentOff}% de desconto)
        </p>
        <button
          type="button"
          className="text-xs text-primary underline-offset-4 hover:underline"
          disabled={remove.isPending}
          onClick={() => remove.mutate(undefined, { onSuccess: () => toast.success('Código promocional removido.') })}
        >
          Remover
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
      <label htmlFor="codigo-promocional" className="text-sm font-bold">
        Código promocional
      </label>
      <div className="flex h-12 overflow-hidden rounded-full border border-input md:h-8 md:rounded-xs md:border-primary">
        <input
          id="codigo-promocional"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="Digite o código promocional..."
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'codigo-promocional-erro' : undefined}
          className="min-w-0 flex-1 bg-transparent px-4 text-xs text-foreground uppercase placeholder:text-muted-foreground placeholder:normal-case md:px-2"
        />
        <button
          type="submit"
          disabled={apply.isPending}
          className="rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground hover:bg-highlight disabled:opacity-60 md:rounded-none"
        >
          Aplicar
        </button>
      </div>
      {error ? (
        <p id="codigo-promocional-erro" role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </form>
  )
}
