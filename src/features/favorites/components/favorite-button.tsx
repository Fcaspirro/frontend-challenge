import { useNavigate, useRouterState } from '@tanstack/react-router'
import { Heart } from 'lucide-react'
import type { NftSummary } from '@/api/contracts'
import { useSession } from '@/features/auth/hooks'
import { cn } from '@/lib/utils'
import { useIsFavorite, useToggleFavorite } from '../hooks'

interface FavoriteButtonProps {
  nft: NftSummary
  className?: string
  variant?: 'icon' | 'labeled'
}

export function FavoriteButton({ nft, className, variant = 'icon' }: FavoriteButtonProps) {
  const { isAuthenticated } = useSession()
  const isFavorite = useIsFavorite(nft.id)
  const toggle = useToggleFavorite()
  const navigate = useNavigate()
  const href = useRouterState({ select: (state) => state.location.href })

  function handleClick() {
    if (!isAuthenticated) {
      void navigate({ to: '/login', search: { redirect: href } })
      return
    }
    toggle.mutate({ nft, favorite: !isFavorite })
  }

  const label = isFavorite ? `Remover ${nft.name} dos favoritos` : `Adicionar ${nft.name} aos favoritos`

  if (variant === 'labeled') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={isFavorite}
        aria-label={label}
        className={cn(
          'inline-flex h-10 items-center justify-center gap-2 rounded-sm border border-primary px-3 text-sm text-primary transition-colors hover:bg-primary/10',
          className,
        )}
      >
        <Heart className="size-[18px]" fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
        {isFavorite ? 'Favoritado' : 'Favoritar'}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isFavorite}
      aria-label={label}
      className={cn(
        'inline-flex size-8 items-center justify-center rounded-sm bg-background/90 text-primary transition-colors hover:bg-background',
        className,
      )}
    >
      <Heart className="size-[18px]" fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  )
}
