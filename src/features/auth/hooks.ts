import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { CacheScope } from '@/api/query-keys'
import { login, logout, register, sessionQueryOptions } from './api'
import { getGuestId } from './credentials'
import { endSession, startSession } from './session'

export function useSession() {
  const { data, isPending } = useQuery(sessionQueryOptions)
  const user = data?.user ?? null

  return { user, isAuthenticated: user !== null, isPending }
}

export function useCacheScope(): CacheScope {
  const { user } = useSession()
  return user ? `user:${user.id}` : `guest:${getGuestId()}`
}

export function useLogin() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: login,
    onSuccess: (session) => {
      startSession(queryClient, session)
    },
  })
}

export function useRegister() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: register,
    onSuccess: (session) => {
      startSession(queryClient, session)
    },
  })
}

export function useLogout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => logout().catch(() => undefined),
    onSettled: () => {
      endSession(queryClient)
    },
  })
}
