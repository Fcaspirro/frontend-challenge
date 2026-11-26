import { ShoppingCart } from 'lucide-react'
import type { NftDetail } from '@/api/contracts'
import { QuantityStepper } from '@/components/shared/quantity-stepper'
import { Button } from '@/components/ui/button'
import { FavoriteButton } from '@/features/favorites/components/favorite-button'
import { formatEth, multiplyEth } from '@/lib/eth'
import { usePurchaseActions, type PurchaseState } from '../use-purchase'
import { EditionPicker } from './edition-picker'

export function PurchasePanel({ nft, state }: { nft: NftDetail; state: PurchaseState }) {
  const { add, isPending } = usePurchaseActions(nft, state)

  return (
    <div className="flex flex-col gap-5">
      <EditionPicker editions={nft.editions} value={state.editionId} onChange={state.selectEdition} />
      {state.unavailable ? (
        <p role="status" className="text-sm text-destructive">
          A edição {state.edition?.label} está esgotada. Escolha outra edição.
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">
          {state.maxQuantity} disponível(is) nesta edição. Total {formatEth(multiplyEth(nft.price, state.quantity))}.
        </p>
      )}
      <div className="hidden flex-wrap items-center justify-between gap-4 md:flex">
        <QuantityStepper
          label={nft.name}
          value={state.quantity}
          max={state.maxQuantity}
          disabled={state.unavailable}
          onChange={state.setQuantity}
          size="lg"
        />
        <div className="flex gap-2">
          <Button className="w-[130px]" disabled={state.unavailable || isPending} onClick={() => add(true)}>
            COMPRAR
          </Button>
          <FavoriteButton nft={nft} variant="labeled" className="w-[130px]" />
        </div>
      </div>
    </div>
  )
}

export function MobileBuyBar({ nft, state }: { nft: NftDetail; state: PurchaseState }) {
  const { add, isPending } = usePurchaseActions(nft, state)

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 rounded-t-[32px] bg-card px-6 pt-5 pb-6 shadow-[0_-8px_24px_rgb(0_0_0/0.4)] md:hidden">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm">Qtd.</span>
          <QuantityStepper
            label={nft.name}
            value={state.quantity}
            max={state.maxQuantity}
            disabled={state.unavailable}
            onChange={state.setQuantity}
          />
        </div>
        <p className="text-lg font-bold text-primary">{formatEth(nft.price)}</p>
      </div>
      <div className="mt-5 flex gap-3">
        <Button size="pill" className="flex-1 bg-[linear-gradient(90deg,#d28a4c,#b97a45)]" disabled={state.unavailable || isPending} onClick={() => add(true)}>
          Comprar NFT
        </Button>
        <button
          type="button"
          onClick={() => add(false)}
          disabled={state.unavailable || isPending}
          className="inline-flex size-14 items-center justify-center rounded-full bg-accent text-primary disabled:opacity-50"
          aria-label="Adicionar ao carrinho sem sair da página"
        >
          <ShoppingCart className="size-[22px]" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
