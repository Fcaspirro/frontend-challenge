import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cartSchema, type AddCartItemInput, type Cart } from '@/api/contracts'
import { request } from '@/api/http'
import { queryKeys } from '@/api/query-keys'
import { useCacheScope } from '@/features/auth/hooks'

export function useCart() {
  const scope = useCacheScope()

  return useQuery({
    queryKey: queryKeys.cart(scope),
    queryFn: ({ signal }) => request(cartSchema, { url: '/cart', signal }),
    staleTime: 0,
  })
}

function useCartMutation<TVariables>(mutationFn: (variables: TVariables) => Promise<Cart>) {
  const queryClient = useQueryClient()
  const scope = useCacheScope()

  return useMutation({
    mutationFn,
    onSuccess: (cart) => queryClient.setQueryData(queryKeys.cart(scope), cart),
    onError: () => queryClient.invalidateQueries({ queryKey: queryKeys.cart(scope) }),
  })
}

export function useAddToCart() {
  return useCartMutation((input: AddCartItemInput) =>
    request(cartSchema, { url: '/cart/items', method: 'POST', data: input }),
  )
}

export function useUpdateCartLine() {
  return useCartMutation(({ lineId, quantity }: { lineId: string; quantity: number }) =>
    request(cartSchema, { url: `/cart/items/${lineId}`, method: 'PATCH', data: { quantity } }),
  )
}

export function useRemoveCartLine() {
  return useCartMutation((lineId: string) =>
    request(cartSchema, { url: `/cart/items/${lineId}`, method: 'DELETE' }),
  )
}

export function useApplyCoupon() {
  return useCartMutation((code: string) =>
    request(cartSchema, { url: '/cart/coupon', method: 'PUT', data: { code } }),
  )
}

export function useRemoveCoupon() {
  return useCartMutation(() => request(cartSchema, { url: '/cart/coupon', method: 'DELETE' }))
}
