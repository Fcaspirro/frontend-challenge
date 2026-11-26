import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { catalogPageSchema, featuredSchema, type CatalogQuery } from '@/api/contracts'
import { request } from '@/api/http'
import { queryKeys } from '@/api/query-keys'

function toParams(query: CatalogQuery) {
  return {
    q: query.q,
    category: query.categories,
    chain: query.chains,
    minPrice: query.minPrice,
    maxPrice: query.maxPrice,
    sort: query.sort,
    tab: query.tab,
    page: query.page,
  }
}

export function catalogQueryOptions(query: CatalogQuery) {
  return queryOptions({
    queryKey: queryKeys.catalog(query),
    queryFn: ({ signal }) =>
      request(catalogPageSchema, {
        url: '/nfts',
        params: toParams(query),
        paramsSerializer: { indexes: null },
        signal,
      }),
    placeholderData: keepPreviousData,
  })
}

export const featuredQueryOptions = queryOptions({
  queryKey: queryKeys.featured,
  queryFn: ({ signal }) => request(featuredSchema, { url: '/nfts/featured', signal }),
  staleTime: 5 * 60_000,
})
