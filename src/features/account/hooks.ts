import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  profileSchema,
  walletSchema,
  walletsSchema,
  type ChangePasswordInput,
  type CreateWalletInput,
  type Profile,
  type SessionState,
  type UpdateProfileInput,
  type WalletInput,
} from '@/api/contracts'
import { request, send } from '@/api/http'
import { queryKeys } from '@/api/query-keys'
import { useCacheScope, useSession } from '@/features/auth/hooks'

export function useProfile() {
  const scope = useCacheScope()
  const { isAuthenticated } = useSession()

  return useQuery({
    queryKey: queryKeys.profile(scope),
    queryFn: ({ signal }) => request(profileSchema, { url: '/profile', signal }),
    enabled: isAuthenticated,
  })
}

function useSyncProfile() {
  const queryClient = useQueryClient()
  const scope = useCacheScope()

  return (profile: Profile) => {
    queryClient.setQueryData(queryKeys.profile(scope), profile)
    queryClient.setQueryData<SessionState | null>(queryKeys.session, (session) =>
      session
        ? {
            ...session,
            user: {
              id: profile.id,
              displayName: profile.displayName,
              username: profile.username,
              email: profile.email,
              avatarUrl: profile.avatarUrl,
            },
          }
        : session,
    )
  }
}

export function useUpdateProfile() {
  const sync = useSyncProfile()

  return useMutation({
    mutationFn: (input: UpdateProfileInput) =>
      request(profileSchema, { url: '/profile', method: 'PATCH', data: input }),
    onSuccess: sync,
  })
}

export function useUpdateAvatar() {
  const sync = useSyncProfile()

  return useMutation({
    mutationFn: (dataUrl: string | null) =>
      dataUrl
        ? request(profileSchema, { url: '/profile/avatar', method: 'PUT', data: { dataUrl } })
        : request(profileSchema, { url: '/profile/avatar', method: 'DELETE' }),
    onSuccess: sync,
  })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (input: ChangePasswordInput) => send({ url: '/profile/password', method: 'PUT', data: input }),
  })
}

export function useWallets() {
  const scope = useCacheScope()
  const { isAuthenticated } = useSession()

  return useQuery({
    queryKey: queryKeys.wallets(scope),
    queryFn: ({ signal }) => request(walletsSchema, { url: '/wallets', signal }),
    enabled: isAuthenticated,
  })
}

export function useSaveWallet() {
  const queryClient = useQueryClient()
  const scope = useCacheScope()

  return useMutation({
    mutationFn: ({ walletId, input }: { walletId: string | null; input: CreateWalletInput | WalletInput }) =>
      walletId
        ? request(walletSchema, { url: `/wallets/${encodeURIComponent(walletId)}`, method: 'PUT', data: input })
        : request(walletSchema, { url: '/wallets', method: 'POST', data: input }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.wallets(scope) }),
  })
}
