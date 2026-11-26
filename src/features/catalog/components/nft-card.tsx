import { Link } from '@tanstack/react-router'
import { Eye, ShoppingCart } from 'lucide-react'
import { toast } from 'sonner'
import type { NftSummary } from '@/api/contracts'
import { errorMessage } from '@/api/errors'
import { NftImage } from '@/components/shared/nft-image'
import { Skeleton } from '@/components/ui/skeleton'
import { useAddToCart } from '@/features/cart/hooks'
import { FavoriteButton } from '@/features/favorites/components/favorite-button'
import { formatEth } from '@/lib/eth'
import { cn } from '@/lib/utils'

const QUICK_ADD_EDITION = 'open'

interface NftCardProps {
  nft: NftSummary
  priority?: boolean
  className?: string
}

const actionClass =
  'inline-flex size-8 items-center justify-center rounded-sm bg-background/90 text-primary transition-colors hover:bg-background'

export function NftCard({ nft, priority = false, className }: NftCardProps) {
  const addToCart = useAddToCart()

  function handleQuickAdd() {
    addToCart.mutate(
      { nftId: nft.id, editionId: QUICK_ADD_EDITION, quantity: 1 },
      {
        onSuccess: () => toast.success(`${nft.name} (edição aberta) foi adicionado ao carrinho.`),
        onError: (error) => toast.error(errorMessage(error)),
      },
    )
  }

  return (
    <article
      className={cn('group relative flex flex-col rounded-2xl bg-card pb-3 md:rounded-none md:bg-transparent md:pb-0', className)}
      aria-labelledby={`nft-${nft.id}`}
    >
      <div className="relative rounded-2xl p-2 md:rounded-none md:bg-card md:px-1 md:pt-[31px] md:pb-[19px]">
        <NftImage image={nft.image} size={250} priority={priority} className="rounded-xl md:rounded-[15px]" />
        {nft.badge === 'rare' ? (
          <span className="absolute top-3 left-0 bg-primary px-3 py-1 text-xs font-bold text-primary-foreground md:top-4">RARO</span>
        ) : null}
        <div className="absolute top-3 right-3 z-10 flex gap-1.5 md:top-auto md:right-3 md:bottom-6 md:opacity-0 md:transition-opacity md:group-focus-within:opacity-100 md:group-hover:opacity-100">
          <button
            type="button"
            className={cn(actionClass, 'hidden md:inline-flex')}
            onClick={handleQuickAdd}
            disabled={addToCart.isPending || nft.available === 0}
            aria-label={`Adicionar ${nft.name} ao carrinho`}
          >
            <ShoppingCart className="size-[18px]" aria-hidden="true" />
          </button>
          <FavoriteButton nft={nft} />
          <Link
            to="/nft/$nftId"
            params={{ nftId: nft.id }}
            className={cn(actionClass, 'hidden md:inline-flex')}
            aria-label={`Ver detalhes de ${nft.name}`}
            tabIndex={-1}
          >
            <Eye className="size-[18px]" aria-hidden="true" />
          </Link>
        </div>
      </div>
      <h3 id={`nft-${nft.id}`} className="mt-3 px-2 text-sm leading-5 md:px-0 md:text-[15px]">
        <Link
          to="/nft/$nftId"
          params={{ nftId: nft.id }}
          className="rounded-sm after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ring"
        >
          {nft.name}
        </Link>
      </h3>
      <p className="mt-1 px-2 text-sm font-bold text-primary md:px-0 md:text-[15px]">
        {formatEth(nft.price)}
        {nft.previousPrice ? (
          <span className="ml-2 font-normal text-muted-foreground line-through">
            <span className="sr-only">preço anterior </span>
            {formatEth(nft.previousPrice)}
          </span>
        ) : null}
        {nft.available === 0 ? <span className="ml-2 text-xs font-normal text-destructive">Esgotado</span> : null}
      </p>
    </article>
  )
}

export function NftCardSkeleton() {
  return (
    <div className="flex flex-col" aria-hidden="true">
      <div className="rounded-2xl bg-card p-2 md:rounded-none md:px-1 md:pt-[31px] md:pb-[19px]">
        <Skeleton className="aspect-square w-full rounded-xl bg-[linear-gradient(90deg,var(--accent)_0%,var(--border)_50%,var(--accent)_100%)] md:rounded-[15px]" />
      </div>
      <Skeleton className="mt-3 h-5 w-2/3" />
      <Skeleton className="mt-1 h-5 w-1/3" />
    </div>
  )
}
