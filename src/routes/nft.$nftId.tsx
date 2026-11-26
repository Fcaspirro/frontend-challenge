import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useEffect } from 'react'
import { isApiError } from '@/api/errors'
import { Breadcrumbs } from '@/components/layout/breadcrumbs'
import { BackButton } from '@/components/layout/mobile-screen-header'
import { NotFoundPage } from '@/components/layout/not-found-page'
import { PageContainer } from '@/components/layout/page-container'
import { ErrorState } from '@/components/shared/state-message'
import { FavoriteButton } from '@/features/favorites/components/favorite-button'
import { nftQueryOptions, relatedQueryOptions } from '@/features/nft/api'
import { NftDetailSkeleton } from '@/features/nft/components/nft-detail-skeleton'
import { NftGallery } from '@/features/nft/components/nft-gallery'
import { NftInfoTabs } from '@/features/nft/components/nft-info-tabs'
import { NftSummaryPanel } from '@/features/nft/components/nft-summary-panel'
import { MobileBuyBar, PurchasePanel } from '@/features/nft/components/purchase-panel'
import { usePurchaseState } from '@/features/nft/use-purchase'
import { RelatedCarousel } from '@/features/nft/components/related-carousel'
import { ShareLinks } from '@/features/nft/components/share-links'
import type { NftDetail } from '@/api/contracts'

export const Route = createFileRoute('/nft/$nftId')({
  codeSplitGroupings: [],
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(nftQueryOptions(params.nftId))
    void context.queryClient.prefetchQuery(relatedQueryOptions(params.nftId))
  },
  head: () => ({
    meta: [
      { title: 'Detalhes do NFT | Kurio' },
      { name: 'description', content: 'Veja galeria, edições, atributos e avaliações deste NFT e compre com sua carteira na Kurio.' },
    ],
  }),
  component: NftPage,
})

function NftPage() {
  const { nftId } = Route.useParams()
  const { data: nft, isPending, isError, error, refetch } = useQuery(nftQueryOptions(nftId))

  if (isPending) return <NftDetailSkeleton />

  if (isError) {
    if (isApiError(error, 'NOT_FOUND')) {
      return (
        <NotFoundPage
          title="NFT não encontrado"
          description="Este NFT não existe ou foi removido do mercado. Que tal explorar outras obras?"
        />
      )
    }
    return (
      <PageContainer className="py-16">
        <ErrorState error={error} title="Não foi possível carregar este NFT" onRetry={() => void refetch()} />
      </PageContainer>
    )
  }

  return <NftContent key={nft.id} nft={nft} />
}

function NftContent({ nft }: { nft: NftDetail }) {
  const purchase = usePurchaseState(nft)

  useEffect(() => {
    document.title = `${nft.name} | Kurio`
  }, [nft.name])

  return (
    <PageContainer className="flex flex-col gap-12 pb-56 md:gap-24 md:pt-8 md:pb-0">
      <div className="flex flex-col gap-3">
        <Breadcrumbs items={[{ label: 'Início', to: '/' }, { label: 'Mercado', to: '/market' }]} />
        <div className="flex items-center justify-between pt-6 md:hidden">
          <BackButton />
          <FavoriteButton nft={nft} className="size-9 rounded-full bg-card" />
        </div>
        <div className="grid items-start gap-8 lg:grid-cols-[573px_1fr] lg:gap-8">
          <NftGallery nft={nft} />
          <div className="flex flex-col gap-5">
            <NftSummaryPanel nft={nft} />
            <PurchasePanel nft={nft} state={purchase} />
            <dl className="flex flex-col gap-3 text-[15px] text-muted-foreground">
              <div className="flex gap-2.5">
                <dt>ID do token:</dt>
                <dd>{nft.tokenId}</dd>
              </div>
              <div className="flex gap-2.5">
                <dt>Coleção:</dt>
                <dd>{nft.collectionName}</dd>
              </div>
              <div className="flex gap-2.5">
                <dt>Atributos:</dt>
                <dd>{nft.attributes.join(', ')}</dd>
              </div>
            </dl>
            <div className="hidden md:block">
              <ShareLinks name={nft.name} />
            </div>
          </div>
        </div>
      </div>
      <NftInfoTabs nft={nft} />
      <RelatedCarousel nftId={nft.id} title="Mais desta coleção" />
      <MobileBuyBar nft={nft} state={purchase} />
    </PageContainer>
  )
}
