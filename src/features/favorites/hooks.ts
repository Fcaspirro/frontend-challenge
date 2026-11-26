import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { nftListSchema, type NftList, type NftSummary } from '@/api/contracts'
import { errorMessage } from '@/api/errors'
import { request } from '@/api/http'
import { queryKeys } from '@/api/query-keys'
import { useCacheScope, useSession } from '@/features/auth/hooks'

export function useFavorites() {
  const { isAuthenticated } = useSession()
  const scope = useCacheScope()

  return useQuery({
    queryKey: queryKeys.favorites(scope),
    queryFn: ({ signal }) => request(nftListSchema, { url: '/favorites', signal }),
    enabled: isAuthenticated,
  })
}

export function useIsFavorite(nftId: string) {
  const { data } = useFavorites()
  return data?.items.some((item) => item.id === nftId) ?? false
}

interface ToggleFavoriteInput {
  nft: NftSummary
  favorite: boolean
}

export function useToggleFavorite() {
  const queryClient = useQueryClient()
  const scope = useCacheScope()
  const key = queryKeys.favorites(scope)

  return useMutation({
    mutationFn: ({ nft, favorite }: ToggleFavoriteInput) =>
      request(nftListSchema, {
        url: `/favorites/${encodeURIComponent(nft.id)}`,
        method: favorite ? 'PUT' : 'DELETE',
      }),
    onMutate: async ({ nft, favorite }) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<NftList>(key)

      queryClient.setQueryData<NftList>(key, (current) => {
        const items = (current?.items ?? []).filter((item) => item.id !== nft.id)
        return { items: favorite ? [nft, ...items] : items }
      })

      return { previous }
    },
    onError: (error, { favorite }, context) => {
      queryClient.setQueryData(key, context?.previous)
      toast.error(
        favorite
          ? `Não foi possível favoritar. ${errorMessage(error)}`
          : `Não foi possível remover dos favoritos. ${errorMessage(error)}`,
      )
    },
    onSuccess: (_data, { nft, favorite }) => {
      toast.success(favorite ? `${nft.name} foi adicionado aos favoritos.` : `${nft.name} saiu dos favoritos.`)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  })
}
