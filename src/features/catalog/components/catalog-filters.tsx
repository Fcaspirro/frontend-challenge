import { useState } from 'react'
import type { CatalogPage, CategoryId, ChainId } from '@/api/contracts'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'
import { CATEGORY_LABELS, CHAIN_LABELS } from '../labels'
import type { CatalogSearch } from '../search'

export type CatalogPatch = Partial<CatalogSearch>

interface CatalogFiltersProps {
  search: CatalogSearch
  facets: CatalogPage['facets'] | undefined
  onChange: (patch: CatalogPatch) => void
  className?: string
}

const DEFAULT_RANGE = { min: '0.02', max: '12.30' }

function toggle<T>(list: T[] | undefined, value: T): T[] | undefined {
  const current = list ?? []
  const next = current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
  return next.length > 0 ? next : undefined
}

function formatBound(value: number) {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const optionClass =
  'flex h-10 w-full items-center justify-between rounded-sm pl-8 text-left text-[15px] leading-5 text-tan transition-colors hover:text-primary aria-pressed:font-bold aria-pressed:text-highlight'

const headingClass = 'mb-2 px-5 text-lg leading-6 font-bold'

function PriceRange({ search, bounds, onChange }: { search: CatalogSearch; bounds: { min: string; max: string }; onChange: CatalogFiltersProps['onChange'] }) {
  const min = Number(bounds.min)
  const max = Number(bounds.max)
  const [range, setRange] = useState<[number, number]>([
    search.minPrice ? Number(search.minPrice) : min,
    search.maxPrice ? Number(search.maxPrice) : max,
  ])

  function apply() {
    const [from, to] = range
    onChange({
      minPrice: from > min ? from.toFixed(2) : undefined,
      maxPrice: to < max ? to.toFixed(2) : undefined,
    })
  }

  return (
    <section aria-labelledby="filtro-preco">
      <h3 id="filtro-preco" className="mb-3 px-5 text-lg leading-6 font-bold">
        Faixa de preço
      </h3>
      <div className="pr-5 pl-[33px]">
        <Slider
          min={min}
          max={max}
          step={0.01}
          value={range}
          onValueChange={(value) => setRange([value[0] ?? min, value[1] ?? max])}
          minStepsBetweenThumbs={1}
          aria-label="Faixa de preço em ETH"
          thumbLabels={['Preço mínimo', 'Preço máximo']}
        />
      </div>
      <p className="mt-4 pl-8 text-[15px] leading-5" aria-live="polite">
        Preço: {formatBound(range[0])} - {formatBound(range[1])} ETH
      </p>
      <Button className="mt-3 ml-8 h-9 w-[92px] px-0 text-[15px]" onClick={apply}>
        Aplicar
      </Button>
    </section>
  )
}

export function CatalogFilters({ search, facets, onChange, className }: CatalogFiltersProps) {
  const categoryCounts = new Map(facets?.categories.map((item) => [item.id, item.count]))
  const chainCounts = new Map(facets?.chains.map((item) => [item.id, item.count]))
  const bounds = facets?.priceRange ?? DEFAULT_RANGE
  const hasFilters = Boolean(search.category?.length || search.chain?.length || search.minPrice || search.maxPrice)

  return (
    <div className={cn('flex flex-col gap-[35px] bg-card pt-4 pb-5', className)}>
      <section aria-labelledby="filtro-colecoes">
        <h3 id="filtro-colecoes" className={headingClass}>
          Coleções
        </h3>
        <ul>
          {(Object.keys(CATEGORY_LABELS) as CategoryId[]).map((category) => (
            <li key={category}>
              <button
                type="button"
                className={cn(optionClass, 'pr-[34px]')}
                aria-pressed={search.category?.includes(category) ?? false}
                onClick={() => onChange({ category: toggle(search.category, category) })}
              >
                <span>{CATEGORY_LABELS[category]}</span>
                <span className="font-bold">({categoryCounts.get(category) ?? 0})</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <PriceRange
        key={`${search.minPrice ?? ''}-${search.maxPrice ?? ''}-${bounds.min}-${bounds.max}`}
        search={search}
        bounds={bounds}
        onChange={onChange}
      />

      <section aria-labelledby="filtro-rede">
        <h3 id="filtro-rede" className={headingClass}>
          Rede
        </h3>
        <ul>
          {(Object.keys(CHAIN_LABELS) as ChainId[]).map((chain) => (
            <li key={chain}>
              <button
                type="button"
                className={cn(optionClass, 'pr-[22px]')}
                aria-pressed={search.chain?.includes(chain) ?? false}
                onClick={() => onChange({ chain: toggle(search.chain, chain) })}
              >
                <span>{CHAIN_LABELS[chain]}</span>
                <span>({chainCounts.get(chain) ?? 0})</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {hasFilters ? (
        <div className="pl-8">
          <Button
            variant="link"
            className="text-sm"
            onClick={() => onChange({ category: undefined, chain: undefined, minPrice: undefined, maxPrice: undefined })}
          >
            Limpar filtros
          </Button>
        </div>
      ) : null}
    </div>
  )
}
