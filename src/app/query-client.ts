import { QueryClient } from '@tanstack/react-query'
import { toApiError } from '@/api/errors'

const MAX_QUERY_RETRIES = 2

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: true,
        retry: (failureCount, error) => failureCount < MAX_QUERY_RETRIES && toApiError(error).isTransient,
      },
      mutations: {
        retry: false,
      },
    },
  })
}
