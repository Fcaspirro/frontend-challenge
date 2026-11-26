import { queryOptions } from '@tanstack/react-query'
import { nftDetailSchema, nftListSchema } from '@/api/contracts'
import { request } from '@/api/http'
import { queryKeys } from '@/api/query-keys'
import { keepNewestVersion } from '@/lib/versioned'

export function nftQueryOptions(nftId: string) {
  return queryOptions({
    queryKey: queryKeys.nft(nftId),
    queryFn: ({ signal }) => request(nftDetailSchema, { url: `/nfts/${encodeURIComponent(nftId)}`, signal }),
    structuralSharing: keepNewestVersion,
  })
}

export function relatedQueryOptions(nftId: string) {
  return queryOptions({
    queryKey: queryKeys.related(nftId),
    queryFn: ({ signal }) => request(nftListSchema, { url: `/nfts/${encodeURIComponent(nftId)}/related`, signal }),
    staleTime: 60_000,
  })
}
