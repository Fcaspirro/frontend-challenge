import { queryOptions } from '@tanstack/react-query'
import {
  sessionSchema,
  sessionStateSchema,
  type LoginInput,
  type RegisterInput,
  type SessionState,
} from '@/api/contracts'
import { isApiError } from '@/api/errors'
import { request, send } from '@/api/http'
import { queryKeys } from '@/api/query-keys'
import { getSessionToken, setSessionToken } from './credentials'

async function fetchSession(): Promise<SessionState | null> {
  if (!getSessionToken()) return null

  try {
    return await request(sessionStateSchema, { url: '/auth/session' })
  } catch (error) {
    if (isApiError(error, 'SESSION_EXPIRED', 'UNAUTHENTICATED')) {
      setSessionToken(null)
      return null
    }
    throw error
  }
}

export const sessionQueryOptions = queryOptions({
  queryKey: queryKeys.session,
  queryFn: fetchSession,
  staleTime: Number.POSITIVE_INFINITY,
  gcTime: Number.POSITIVE_INFINITY,
  refetchOnWindowFocus: false,
})

export function login(input: LoginInput) {
  return request(sessionSchema, { url: '/auth/login', method: 'POST', data: input })
}

export function register(input: RegisterInput) {
  return request(sessionSchema, { url: '/auth/register', method: 'POST', data: input })
}

export function logout() {
  return send({ url: '/auth/logout', method: 'POST' })
}
