import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  orderSchema,
  quoteSchema,
  walletConnectionSchema,
  type CreateOrderInput,
  type PaymentNetwork,
} from '@/api/contracts'
import { toApiError } from '@/api/errors'
import { request } from '@/api/http'
import { queryKeys } from '@/api/query-keys'
import { useCacheScope } from '@/features/auth/hooks'

const MAX_ORDER_RETRIES = 3

export function useCreateQuote() {
  return useMutation({
    mutationFn: (network: PaymentNetwork) =>
      request(quoteSchema, { url: '/quotes', method: 'POST', data: { network } }),
  })
}

export function useConnectWallet() {
  return useMutation({
    mutationFn: ({ walletId, network }: { walletId: string; network: PaymentNetwork }) =>
      request(walletConnectionSchema, {
        url: `/wallets/${encodeURIComponent(walletId)}/connection`,
        method: 'POST',
        data: { network },
      }),
  })
}

export function useDisconnectWallet() {
  return useMutation({
    mutationFn: (walletId: string) =>
      request(walletConnectionSchema, {
        url: `/wallets/${encodeURIComponent(walletId)}/connection`,
        method: 'DELETE',
      }),
  })
}

export function useCreateOrder() {
  const queryClient = useQueryClient()
  const scope = useCacheScope()

  return useMutation({
    mutationFn: ({ input, idempotencyKey }: { input: CreateOrderInput; idempotencyKey: string }) =>
      request(orderSchema, {
        url: '/orders',
        method: 'POST',
        data: input,
        headers: { 'Idempotency-Key': idempotencyKey },
      }),
    retry: (failureCount, error) => failureCount < MAX_ORDER_RETRIES && toApiError(error).isTransient,
    retryDelay: 1000,
    onSuccess: (order) => queryClient.setQueryData(queryKeys.order(scope, order.id), order),
  })
}
