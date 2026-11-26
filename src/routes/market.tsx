import { createFileRoute } from '@tanstack/react-router'
import { Breadcrumbs } from '@/components/layout/breadcrumbs'
import { MobileScreenHeader } from '@/components/layout/mobile-screen-header'
import { PageContainer } from '@/components/layout/page-container'
import { DesktopPageTitle } from '@/components/layout/page-title'
import { catalogQueryOptions } from '@/features/catalog/api'
import { CatalogSection } from '@/features/catalog/components/catalog-section'
import { catalogSearchSchema, toCatalogQuery } from '@/features/catalog/search'
import { useCatalogNavigation } from '@/features/catalog/use-catalog-navigation'

export const Route = createFileRoute('/market')({
  validateSearch: catalogSearchSchema,
  loaderDeps: ({ search }) => toCatalogQuery(search),
  loader: ({ context, deps }) => {
    void context.queryClient.prefetchQuery(catalogQueryOptions(deps))
  },
  head: () => ({
    meta: [
      { title: 'Mercado | Kurio' },
      { name: 'description', content: 'Busque, filtre e compare NFTs por coleção, preço e rede no mercado da Kurio.' },
    ],
  }),
  component: MarketPage,
})

function MarketPage() {
  const search = Route.useSearch()
  const onChange = useCatalogNavigation('/market')

  return (
    <PageContainer className="flex flex-col gap-6 pt-0 md:pt-8">
      <MobileScreenHeader title="Mercado" />
      <Breadcrumbs items={[{ label: 'Início', to: '/' }, { label: 'Mercado' }]} />
      <DesktopPageTitle>Mercado de NFTs</DesktopPageTitle>
      <CatalogSection search={search} onChange={onChange} />
    </PageContainer>
  )
}
