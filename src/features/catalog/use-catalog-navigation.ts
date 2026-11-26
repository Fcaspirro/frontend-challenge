import { useNavigate } from '@tanstack/react-router'
import { useCallback } from 'react'
import type { CatalogChange } from './components/catalog-section'

export function useCatalogNavigation(to: '/' | '/market'): CatalogChange {
  const navigate = useNavigate()

  return useCallback(
    (patch, options) => {
      void navigate({
        to,
        search: (previous) => ({ ...previous, ...patch }),
        replace: options?.replace,
        resetScroll: false,
      })
    },
    [navigate, to],
  )
}
