import type { UseQueryResult } from '@tanstack/react-query'
import type { CatalogPage } from '@/api/contracts'
import { ErrorState, StateMessage } from '@/components/shared/state-message'
import { Button } from '@/components/ui/button'
import { CatalogPagination } from './catalog-pagination'
import { NftCard, NftCardSkeleton } from './nft-card'

interface CatalogResultsProps {
  query: UseQueryResult<CatalogPage>
  hasFilters: boolean
  onClearFilters: () => void
  onPageChange: (page: number) => void
}

const gridClass =
  'grid grid-cols-2 gap-x-4 gap-y-6 max-lg:[&>*:nth-child(even)]:translate-y-8 max-lg:pb-8 lg:grid-cols-3 lg:gap-x-[34px] lg:gap-y-[50px]'

export function CatalogResults({ query, hasFilters, onClearFilters, onPageChange }: CatalogResultsProps) {
  const { data, isPending, isError, error, refetch, isPlaceholderData, isFetching } = query

  if (isPending) {
    return (
      <div role="status" aria-label="Carregando NFTs" className={gridClass}>
        {Array.from({ length: 9 }, (_, index) => (
          <NftCardSkeleton key={index} />
        ))}
      </div>
    )
  }

  if (isError && !data) {
    return <ErrorState error={error} title="Não foi possível carregar o catálogo" onRetry={() => void refetch()} />
  }

  if (data.items.length === 0) {
    return (
      <StateMessage
        title="Nenhum NFT encontrado"
        description="Tente outra busca ou remova alguns filtros para ver mais resultados."
        action={
          hasFilters ? (
            <Button variant="outline" onClick={onClearFilters}>
              Limpar busca e filtros
            </Button>
          ) : null
        }
      />
    )
  }

  const updating = isFetching && isPlaceholderData

  return (
    <div className="flex flex-col gap-10">
      <p className="sr-only" aria-live="polite">
        {updating ? 'Atualizando resultados' : `${data.total} NFTs encontrados. Página ${data.page} de ${data.totalPages}.`}
      </p>
      {isError ? (
        <p role="alert" className="rounded-sm bg-card px-4 py-3 text-sm text-destructive">
          Não conseguimos atualizar os resultados. Mostrando a última versão carregada.
        </p>
      ) : null}
      <ul aria-busy={updating} className={`${gridClass} transition-opacity ${updating ? 'opacity-60' : ''}`}>
        {data.items.map((nft, index) => (
          <li key={nft.id}>
            <NftCard nft={nft} priority={index < 3} />
          </li>
        ))}
      </ul>
      <CatalogPagination page={data.page} totalPages={data.totalPages} onPageChange={onPageChange} />
    </div>
  )
}
