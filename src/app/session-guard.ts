import type { QueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { setSessionInvalidHandler } from '@/api/http'
import { getSessionToken } from '@/features/auth/credentials'
import { endSession } from '@/features/auth/session'
import type { AppRouter } from './router'

const PRIVATE_ROUTE_PREFIX = '/_authenticated'

export function installSessionGuard(router: AppRouter, queryClient: QueryClient) {
  setSessionInvalidHandler((error) => {
    if (!getSessionToken()) return

    endSession(queryClient)

    const { location, matches } = router.state
    const onPrivateRoute = matches.some((match) => match.routeId.startsWith(PRIVATE_ROUTE_PREFIX))

    toast.warning(
      error.code === 'SESSION_EXPIRED'
        ? 'Sua sessão expirou. Entre novamente para continuar de onde parou.'
        : 'Sua sessão não é mais válida. Entre novamente.',
    )

    if (onPrivateRoute) {
      void router.navigate({ to: '/login', search: { redirect: location.href, reason: 'expired' } })
    }
  })
}
