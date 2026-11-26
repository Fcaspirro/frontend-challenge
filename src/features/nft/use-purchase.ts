import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { toast } from 'sonner'
import type { NftDetail } from '@/api/contracts'
import { errorMessage } from '@/api/errors'
import { useAddToCart } from '@/features/cart/hooks'

function initialEdition(nft: NftDetail) {
  return (nft.editions.find((edition) => edition.id === '1-50' && edition.available > 0) ??
    nft.editions.find((edition) => edition.available > 0) ??
    nft.editions[0])?.id ?? ''
}

export function usePurchaseState(nft: NftDetail) {
  const [editionId, setEditionId] = useState(() => initialEdition(nft))
  const [quantity, setQuantity] = useState(1)
  const edition = nft.editions.find((item) => item.id === editionId)
  const maxQuantity = edition ? Math.min(edition.available, edition.maxPerOrder) : 0
  const effectiveQuantity = Math.min(quantity, Math.max(maxQuantity, 1))

  return {
    edition,
    editionId,
    quantity: effectiveQuantity,
    maxQuantity,
    unavailable: maxQuantity === 0,
    selectEdition: (id: string) => {
      setEditionId(id)
      setQuantity(1)
    },
    setQuantity,
  }
}

export type PurchaseState = ReturnType<typeof usePurchaseState>

export function usePurchaseActions(nft: NftDetail, state: PurchaseState) {
  const addToCart = useAddToCart()
  const navigate = useNavigate()

  function add(goToCart: boolean) {
    if (!state.edition || state.unavailable) return

    addToCart.mutate(
      { nftId: nft.id, editionId: state.edition.id, quantity: state.quantity },
      {
        onSuccess: () => {
          toast.success(`${state.quantity}x ${nft.name} (edição ${state.edition?.label}) no carrinho.`)
          if (goToCart) void navigate({ to: '/cart' })
        },
        onError: (error) => toast.error(errorMessage(error)),
      },
    )
  }

  return { add, isPending: addToCart.isPending }
}
