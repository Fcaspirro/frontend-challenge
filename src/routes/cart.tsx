import { createFileRoute } from '@tanstack/react-router'
import { Breadcrumbs } from '@/components/layout/breadcrumbs'
import { MobileScreenHeader } from '@/components/layout/mobile-screen-header'
import { PageContainer } from '@/components/layout/page-container'
import { DesktopPageTitle } from '@/components/layout/page-title'
import { CartView } from '@/features/cart/components/cart-view'
import { useCart } from '@/features/cart/hooks'
import { RelatedCarousel } from '@/features/nft/components/related-carousel'

const FALLBACK_RELATED_ID = 'emerald-ape-042'

export const Route = createFileRoute('/cart')({
  head: () => ({ meta: [{ title: 'Carrinho de NFTs | Kurio' }] }),
  component: CartPage,
})

function CartPage() {
  const { data } = useCart()
  const relatedTo = data?.items[0]?.nftId ?? FALLBACK_RELATED_ID

  return (
    <PageContainer className="flex flex-col gap-6 md:gap-24 md:pt-8">
      <div className="flex flex-col gap-3">
        <MobileScreenHeader title="Carrinho de NFTs" />
        <Breadcrumbs items={[{ label: 'Início', to: '/' }, { label: 'Mercado', to: '/market' }, { label: 'Carrinho' }]} />
        <DesktopPageTitle>Carrinho de NFTs</DesktopPageTitle>
        <CartView />
      </div>
      <div className="hidden md:block">
        <RelatedCarousel nftId={relatedTo} title="Colecionadores também viram" />
      </div>
    </PageContainer>
  )
}
