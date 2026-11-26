import { http, HttpResponse } from 'msw'
import { catalogQuerySchema } from '@/api/contracts'
import { getScenario } from '../config'
import { db } from '../db/database'
import { HERO_SLIDE_IDS, SPOTLIGHT_ID } from '../fixtures/nfts'
import { apiError, apiPath, fail, withNetwork } from '../http'
import { queryCatalog } from '../services/catalog'
import { requireNft, toSummary } from '../services/nfts'

function unavailable() {
  return apiError(503, 'SERVICE_UNAVAILABLE', 'O catálogo está temporariamente indisponível.')
}

function readQuery(url: URL) {
  const params = url.searchParams
  const result = catalogQuerySchema.safeParse({
    q: params.get('q') ?? undefined,
    categories: params.getAll('category'),
    chains: params.getAll('chain'),
    minPrice: params.get('minPrice') ?? undefined,
    maxPrice: params.get('maxPrice') ?? undefined,
    sort: params.get('sort') ?? undefined,
    tab: params.get('tab') ?? undefined,
    page: params.has('page') ? Number(params.get('page')) : undefined,
  })

  if (!result.success) fail(422, 'VALIDATION_ERROR', 'Os filtros enviados são inválidos.')
  return result.data
}

export const catalogHandlers = [
  http.get(
    apiPath('/nfts'),
    withNetwork(({ request }) => {
      if (getScenario().catalogError) return unavailable()
      return HttpResponse.json(queryCatalog(readQuery(new URL(request.url)), Boolean(getScenario().emptyCatalog)))
    }),
  ),

  http.get(
    apiPath('/nfts/featured'),
    withNetwork(() => {
      if (getScenario().catalogError) return unavailable()

      return HttpResponse.json({
        slides: HERO_SLIDE_IDS.map((id) => toSummary(requireNft(id))),
        spotlight: toSummary(requireNft(SPOTLIGHT_ID)),
      })
    }),
  ),

  http.get(
    apiPath('/nfts/:id'),
    withNetwork(({ params }) => {
      if (getScenario().catalogError) return unavailable()
      return HttpResponse.json(requireNft(String(params.id)))
    }),
  ),

  http.get(
    apiPath('/nfts/:id/related'),
    withNetwork(({ params }) => {
      const nft = requireNft(String(params.id))
      const related = db()
        .nfts.filter((item) => item.id !== nft.id)
        .sort((a, b) => Number(b.collectionName === nft.collectionName) - Number(a.collectionName === nft.collectionName))
        .slice(0, 10)
        .map(toSummary)

      return HttpResponse.json({ items: related })
    }),
  ),
]
