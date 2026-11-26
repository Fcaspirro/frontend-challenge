import { createFileRoute, Link } from '@tanstack/react-router'
import { ErrorState, StateMessage } from '@/components/shared/state-message'
import { Button } from '@/components/ui/button'
import { NftCard, NftCardSkeleton } from '@/features/catalog/components/nft-card'
import { useFavorites } from '@/features/favorites/hooks'

export const Route = createFileRoute('/_authenticated/account/favorites')({
  head: () => ({ meta: [{ title: 'Lista de interesse | Kurio' }] }),
  component: FavoritesPage,
})

function FavoritesPage() {
  const { data, isPending, isError, error, refetch } = useFavorites()

  return (
    <section aria-labelledby="favoritos-titulo" className="flex flex-col gap-6">
      <h1 id="favoritos-titulo" className="text-[15px] font-bold">
        Lista de interesse
      </h1>
      {isPending ? (
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-3" role="status" aria-label="Carregando favoritos">
          {Array.from({ length: 3 }, (_, index) => (
            <NftCardSkeleton key={index} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : data.items.length === 0 ? (
        <StateMessage
          title="Nenhum favorito ainda"
          description="Toque no coração de um NFT para guardá-lo aqui."
          action={
            <Button asChild>
              <Link to="/market">Explorar o mercado</Link>
            </Button>
          }
        />
      ) : (
        <ul className="grid grid-cols-2 gap-6 lg:grid-cols-3">
          {data.items.map((nft) => (
            <li key={nft.id}>
              <NftCard nft={nft} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
