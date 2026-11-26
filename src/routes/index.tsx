import { createFileRoute } from '@tanstack/react-router'
import { catalogQueryOptions, featuredQueryOptions } from '@/features/catalog/api'
import { catalogSearchSchema, toCatalogQuery } from '@/features/catalog/search'
import { useCatalogNavigation } from '@/features/catalog/use-catalog-navigation'
import { HomeView } from '@/features/home/components/home-view'

export const Route = createFileRoute('/')({
  codeSplitGroupings: [],
  validateSearch: catalogSearchSchema,
  loaderDeps: ({ search }) => toCatalogQuery(search),
  loader: ({ context, deps }) => {
    void context.queryClient.prefetchQuery(featuredQueryOptions)
    void context.queryClient.prefetchQuery(catalogQueryOptions(deps))
  },
  head: () => ({
    meta: [
      { title: 'Kurio | Seja dono do futuro da arte digital' },
      { name: 'description', content: 'Descubra, colecione e compre NFTs selecionados de criadores emergentes e consagrados na Kurio.' },
    ],
  }),
  component: HomePage,
})

function HomePage() {
  const search = Route.useSearch()
  const onChange = useCatalogNavigation('/')

  return <HomeView search={search} onChange={onChange} />
}
