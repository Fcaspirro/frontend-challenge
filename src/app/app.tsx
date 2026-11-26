import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Toaster } from '@/components/ui/sonner'
import { RealtimeProvider } from '@/features/realtime/realtime-provider'
import { env } from '@/lib/env'
import { hideSplash } from '@/lib/splash'
import { createQueryClient } from './query-client'
import { createAppRouter } from './router'
import { installSessionGuard } from './session-guard'

const ScenarioPanel = lazy(() => import('@/features/dev-tools/scenario-panel'))

function createApp() {
  const queryClient = createQueryClient()
  const router = createAppRouter(queryClient)
  installSessionGuard(router, queryClient)
  return { queryClient, router }
}

function useIdle() {
  const [idle, setIdle] = useState(false)

  useEffect(() => {
    const id = window.setTimeout(() => setIdle(true), 2500)
    return () => window.clearTimeout(id)
  }, [])

  return idle
}

export function App() {
  const [{ queryClient, router }] = useState(createApp)
  const idle = useIdle()

  useEffect(hideSplash, [])

  return (
    <QueryClientProvider client={queryClient}>
      <RealtimeProvider>
        <RouterProvider router={router} />
        <Toaster position="top-center" closeButton duration={6000} toastOptions={{ className: 'font-sans' }} />
        {env.enableMocks && idle ? (
          <Suspense fallback={null}>
            <ScenarioPanel />
          </Suspense>
        ) : null}
      </RealtimeProvider>
    </QueryClientProvider>
  )
}
