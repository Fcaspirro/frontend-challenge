import { useEffect, useEffectEvent, useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { catalogQueryOptions } from '../api'
import { toCatalogQuery, type CatalogSearch } from '../search'
import { CatalogFilters, type CatalogPatch } from './catalog-filters'
import { CatalogSortSelect } from './catalog-toolbar'

const SEARCH_DEBOUNCE_MS = 350

interface MobileCatalogControlsProps {
  search: CatalogSearch
  onChange: (patch: CatalogPatch, options?: { replace?: boolean }) => void
}

export function SearchField({ search, onChange, id }: Pick<MobileCatalogControlsProps, 'search' | 'onChange'> & { id: string }) {
  const [term, setTerm] = useState(search.q ?? '')
  const commit = useEffectEvent((value: string) => onChange({ q: value || undefined }, { replace: true }))

  useEffect(() => {
    const value = term.trim()
    if (value === (search.q ?? '')) return
    const timeout = setTimeout(() => commit(value), SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timeout)
  }, [term, search.q])

  return (
    <div role="search" className="flex h-11 flex-1 items-center gap-2 rounded-xl bg-card px-3 text-tan focus-within:ring-2 focus-within:ring-ring">
      <Search className="size-[20px]" aria-hidden="true" />
      <label htmlFor={id} className="sr-only">
        Buscar NFTs
      </label>
      <input
        id={id}
        type="search"
        value={term}
        onChange={(event) => setTerm(event.target.value)}
        placeholder="Explorar coleções"
        className="h-full min-w-0 flex-1 bg-transparent text-sm font-bold text-foreground outline-none placeholder:text-muted-foreground"
      />
    </div>
  )
}

export function MobileCatalogControls({ search, onChange }: MobileCatalogControlsProps) {
  const [open, setOpen] = useState(false)
  const { data } = useQuery(catalogQueryOptions(toCatalogQuery(search)))
  const changeFilters: MobileCatalogControlsProps['onChange'] = (patch, options) =>
    onChange({ ...patch, page: undefined }, options)

  return (
    <div className="flex items-center gap-2">
      <SearchField id="busca-mobile" search={search} onChange={changeFilters} />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground"
            aria-label="Abrir filtros e ordenação"
          >
            <SlidersHorizontal className="size-[22px]" aria-hidden="true" />
          </button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[88vw] max-w-sm overflow-y-auto border-border bg-background p-0">
          <SheetHeader className="px-4 pt-6">
            <SheetTitle>Filtros</SheetTitle>
            <SheetDescription>Combine coleções, preço e rede. A lista é atualizada na hora.</SheetDescription>
          </SheetHeader>
          <div className="px-4">
            <CatalogSortSelect search={search} onChange={changeFilters} className="mb-4" />
          </div>
          <CatalogFilters search={search} facets={data?.facets} onChange={changeFilters} className="rounded-none" />
        </SheetContent>
      </Sheet>
    </div>
  )
}
