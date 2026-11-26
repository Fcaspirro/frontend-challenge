import { z } from 'zod'
import {
  catalogSortSchema,
  catalogTabSchema,
  categoryIdSchema,
  chainIdSchema,
  ethAmountSchema,
  type CatalogQuery,
} from '@/api/contracts'

export const catalogSearchSchema = z.object({
  q: z.string().trim().max(80).optional().catch(undefined),
  category: z.array(categoryIdSchema).optional().catch(undefined),
  chain: z.array(chainIdSchema).optional().catch(undefined),
  minPrice: ethAmountSchema.optional().catch(undefined),
  maxPrice: ethAmountSchema.optional().catch(undefined),
  sort: catalogSortSchema.optional().catch(undefined),
  tab: catalogTabSchema.optional().catch(undefined),
  page: z.number().int().positive().optional().catch(undefined),
})

export type CatalogSearch = z.infer<typeof catalogSearchSchema>

export function toCatalogQuery(search: CatalogSearch): CatalogQuery {
  return {
    q: search.q || undefined,
    categories: search.category?.length ? [...search.category].sort() : undefined,
    chains: search.chain?.length ? [...search.chain].sort() : undefined,
    minPrice: search.minPrice,
    maxPrice: search.maxPrice,
    sort: search.sort,
    tab: search.tab,
    page: search.page,
  }
}

export function hasActiveFilters(search: CatalogSearch) {
  return Boolean(
    search.q || search.category?.length || search.chain?.length || search.minPrice || search.maxPrice || search.tab,
  )
}
