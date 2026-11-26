import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { useEffect } from 'react'
import { ErrorState } from '@/components/shared/state-message'
import { PageContainer } from './page-container'

export function RouteErrorPage({ error, reset }: ErrorComponentProps) {
  const router = useRouter()
  const { reset: resetQueries } = useQueryErrorResetBoundary()

  useEffect(() => {
    resetQueries()
  }, [resetQueries])

  return (
    <PageContainer className="py-24">
      <ErrorState
        error={error}
        title="Algo deu errado nesta página"
        onRetry={() => {
          reset()
          void router.invalidate()
        }}
      />
    </PageContainer>
  )
}
