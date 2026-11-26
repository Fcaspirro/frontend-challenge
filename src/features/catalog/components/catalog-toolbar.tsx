import { CATALOG_SORTS, CATALOG_TABS, type CatalogSort } from '@/api/contracts'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { SORT_LABELS, TAB_LABELS } from '../labels'
import type { CatalogSearch } from '../search'
import type { CatalogPatch } from './catalog-filters'

interface CatalogToolbarProps {
  search: CatalogSearch
  onChange: (patch: CatalogPatch) => void
}

export function CatalogTabs({ search, onChange, className }: CatalogToolbarProps & { className?: string }) {
  const active = search.tab ?? 'all'

  return (
    <div role="group" aria-label="Destaques do catálogo" className={cn('flex items-center gap-4 md:gap-5', className)}>
      {CATALOG_TABS.map((tab) => (
        <button
          key={tab}
          type="button"
          aria-pressed={active === tab}
          onClick={() => onChange({ tab: tab === 'all' ? undefined : tab })}
          className="border-b-2 border-transparent pb-1 text-sm whitespace-nowrap text-foreground transition-colors hover:text-primary aria-pressed:border-highlight aria-pressed:font-bold aria-pressed:text-highlight md:text-[15px]"
        >
          {TAB_LABELS[tab]}
        </button>
      ))}
    </div>
  )
}

export function CatalogSortSelect({ search, onChange, className }: CatalogToolbarProps & { className?: string }) {
  return (
    <div className={cn('flex items-center gap-1 text-sm md:text-[15px]', className)}>
      <span id="ordenar-label">Ordenar por:</span>
      <Select
        value={search.sort ?? 'recent'}
        onValueChange={(value) => onChange({ sort: value === 'recent' ? undefined : (value as CatalogSort) })}
      >
        <SelectTrigger
          aria-labelledby="ordenar-label"
          className="h-auto border-none bg-transparent px-1 py-0 text-sm shadow-none md:text-[15px]"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end">
          {CATALOG_SORTS.map((sort) => (
            <SelectItem key={sort} value={sort}>
              {SORT_LABELS[sort]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
