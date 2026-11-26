import { Link } from '@tanstack/react-router'
import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import type { CartLine } from '@/api/contracts'
import { errorMessage } from '@/api/errors'
import { NftImage } from '@/components/shared/nft-image'
import { QuantityStepper } from '@/components/shared/quantity-stepper'
import { formatEth } from '@/lib/eth'
import { useRemoveCartLine, useUpdateCartLine } from '../hooks'
import { CartNoticeMessage } from './cart-notice'

function useLineActions(line: CartLine) {
  const update = useUpdateCartLine()
  const remove = useRemoveCartLine()

  return {
    busy: update.isPending || remove.isPending,
    changeQuantity: (quantity: number) =>
      update.mutate({ lineId: line.id, quantity }, { onError: (error) => toast.error(errorMessage(error)) }),
    remove: () =>
      remove.mutate(line.id, {
        onSuccess: () => toast.success(`${line.name} foi removido do carrinho.`),
        onError: (error) => toast.error(errorMessage(error)),
      }),
  }
}

function RemoveButton({ line, onRemove, disabled }: { line: CartLine; onRemove: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      disabled={disabled}
      className="inline-flex size-9 items-center justify-center rounded-sm text-tan hover:text-primary disabled:opacity-50"
      aria-label={`Remover ${line.name} (edição ${line.editionLabel}) do carrinho`}
    >
      <Trash2 className="size-[20px]" aria-hidden="true" />
    </button>
  )
}

export function CartTableRow({ line }: { line: CartLine }) {
  const actions = useLineActions(line)
  const unavailable = line.maxQuantity === 0

  return (
    <tr className="bg-card" aria-busy={actions.busy}>
      <td className="py-0 pl-0">
        <div className="flex items-center gap-3">
          <NftImage image={line.image} size={56} decorative className="size-14 rounded-sm" />
          <div>
            <Link to="/nft/$nftId" params={{ nftId: line.nftId }} className="text-sm font-bold hover:text-primary">
              {line.name}
            </Link>
            <p className="text-xs text-tan">
              ID do token: {line.tokenId} <span className="text-muted-foreground">• Edição {line.editionLabel}</span>
            </p>
            {line.notice ? <CartNoticeMessage notice={line.notice} price={line.unitPrice} /> : null}
          </div>
        </div>
      </td>
      <td className="text-sm font-bold whitespace-nowrap text-tan">{formatEth(line.unitPrice)}</td>
      <td>
        {unavailable ? (
          <span className="text-xs text-destructive">Esgotado</span>
        ) : (
          <QuantityStepper
            label={line.name}
            value={line.quantity}
            max={line.maxQuantity}
            disabled={actions.busy}
            onChange={actions.changeQuantity}
          />
        )}
      </td>
      <td className="text-sm font-bold whitespace-nowrap text-primary">{formatEth(line.lineTotal)}</td>
      <td className="pr-4 text-right">
        <RemoveButton line={line} onRemove={actions.remove} disabled={actions.busy} />
      </td>
    </tr>
  )
}

export function CartItemCard({ line }: { line: CartLine }) {
  const actions = useLineActions(line)
  const unavailable = line.maxQuantity === 0

  return (
    <article className="flex min-h-[100px] overflow-hidden rounded-2xl bg-card" aria-busy={actions.busy}>
      <NftImage image={line.image} size={100} decorative className="size-[100px] shrink-0 rounded-xl" />
      <div className="flex min-w-0 flex-1 items-center justify-between gap-2 p-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold">{line.name}</h3>
          <p className="text-xs text-tan">Edição: {line.editionLabel}</p>
          <p className="mt-2 text-base font-bold text-primary">{formatEth(line.unitPrice)}</p>
          {line.notice ? <CartNoticeMessage notice={line.notice} price={line.unitPrice} /> : null}
        </div>
        <div className="flex flex-col items-end gap-1">
          {unavailable ? (
            <span className="text-xs text-destructive">Esgotado</span>
          ) : (
            <QuantityStepper
              label={line.name}
              value={line.quantity}
              max={line.maxQuantity}
              disabled={actions.busy}
              onChange={actions.changeQuantity}
            />
          )}
          <RemoveButton line={line} onRemove={actions.remove} disabled={actions.busy} />
        </div>
      </div>
    </article>
  )
}
