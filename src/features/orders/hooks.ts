import { useQuery } from '@tanstack/react-query'
import { orderSchema } from '@/api/contracts'
import { request } from '@/api/http'
import { queryKeys } from '@/api/query-keys'
import { useCacheScope } from '@/features/auth/hooks'
import { useRealtimeStatus } from '@/features/realtime/use-realtime-status'
import { keepNewestVersion } from '@/lib/versioned'

const DISCONNECTED_POLLING_MS = 4000
const SAFETY_POLLING_MS = 8000

export function useOrder(orderId: string) {
  const scope = useCacheScope()
  const { status } = useRealtimeStatus()

  return useQuery({
    queryKey: queryKeys.order(scope, orderId),
    queryFn: ({ signal }) => request(orderSchema, { url: `/orders/${encodeURIComponent(orderId)}`, signal }),
    structuralSharing: keepNewestVersion,
    refetchInterval: (query) => {
      if (query.state.data?.status !== 'pending') return false
      return status === 'connected' ? SAFETY_POLLING_MS : DISCONNECTED_POLLING_MS
    },
  })
}
