import { useQuery } from '@tanstack/react-query'
import { DESKTOP_QUERY, useMediaQuery } from '@/lib/utils'
import { catalogQueryOptions } from '../api'
import { hasActiveFilters, toCatalogQuery, type CatalogSearch } from '../search'
import { CatalogFilters, type CatalogPatch } from './catalog-filters'
import { CatalogResults } from './catalog-results'
import { CatalogSortSelect, CatalogTabs } from './catalog-toolbar'
import { MobileCatalogControls } from './mobile-catalog-controls'
import { SpotlightCard } from './spotlight-card'

export type CatalogChange = (patch: CatalogPatch, options?: { replace?: boolean }) => void

interface CatalogSectionProps {
  search: CatalogSearch
  onChange: CatalogChange
  showMobileControls?: boolean
}

export function CatalogSection({ search, onChange, showMobileControls = true }: CatalogSectionProps) {
  const query = useQuery(catalogQueryOptions(toCatalogQuery(search)))
  const facets = query.data?.facets
  const isDesktop = useMediaQuery(DESKTOP_QUERY)

  function changeFilters(patch: CatalogPatch, options?: { replace?: boolean }) {
    onChange({ ...patch, page: undefined }, options)
  }

  return (
    <section aria-labelledby="catalogo-titulo" className="grid gap-8 lg:grid-cols-[310px_1fr] lg:gap-12">
      <h2 id="catalogo-titulo" className="sr-only">
        Catálogo de NFTs
      </h2>
      {isDesktop ? (
        <aside aria-label="Filtros do catálogo">
          <CatalogFilters search={search} facets={facets} onChange={changeFilters} />
          <SpotlightCard />
        </aside>
      ) : null}

      <div className="flex min-w-0 flex-col gap-6 lg:gap-8">
        {showMobileControls && !isDesktop ? <MobileCatalogControls search={search} onChange={onChange} /> : null}
        {search.q ? (
          <p className="text-sm text-muted-foreground">
            Resultados para <strong className="text-foreground">“{search.q}”</strong>
            <button type="button" className="ml-3 text-primary underline-offset-4 hover:underline" onClick={() => changeFilters({ q: undefined })}>
              Limpar busca
            </button>
          </p>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-4 overflow-x-auto">
          <CatalogTabs search={search} onChange={changeFilters} />
          {isDesktop ? <CatalogSortSelect search={search} onChange={changeFilters} /> : null}
        </div>
        <CatalogResults
          query={query}
          hasFilters={hasActiveFilters(search)}
          onClearFilters={() =>
            changeFilters({ q: undefined, category: undefined, chain: undefined, minPrice: undefined, maxPrice: undefined, tab: undefined })
          }
          onPageChange={(page) => {
            onChange({ page })
            document.getElementById('catalogo-titulo')?.parentElement?.scrollIntoView({ block: 'start' })
          }}
        />
      </div>
    </section>
  )
}
