import type { QueryClient } from '@tanstack/react-query'
import type { Session } from '@/api/contracts'
import { queryKeys } from '@/api/query-keys'
import { setSessionToken } from './credentials'

export function startSession(queryClient: QueryClient, session: Session) {
  setSessionToken(session.token)
  queryClient.removeQueries({ queryKey: queryKeys.private })
  queryClient.setQueryData(queryKeys.session, { user: session.user, expiresAt: session.expiresAt })
}

export function endSession(queryClient: QueryClient) {
  setSessionToken(null)
  queryClient.setQueryData(queryKeys.session, null)
  queryClient.removeQueries({ queryKey: queryKeys.private })
}
