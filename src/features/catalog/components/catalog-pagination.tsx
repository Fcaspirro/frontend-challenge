import nextIcon from '@/assets/icons/next.svg'
import prevIcon from '@/assets/icons/prev.svg'
import { cn } from '@/lib/utils'

interface CatalogPaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}

const itemClass =
  'inline-flex size-[35px] items-center justify-center rounded-sm border border-border text-sm text-foreground transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-40 aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:font-bold aria-[current=page]:text-primary-foreground'

export function CatalogPagination({ page, totalPages, onPageChange }: CatalogPaginationProps) {
  if (totalPages <= 1) return null

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)

  return (
    <nav aria-label="Paginação do catálogo" className="flex justify-end">
      <ul className="flex items-center gap-2">
        <li>
          <button
            type="button"
            className={cn(itemClass, page === 1 && 'hidden')}
            onClick={() => onPageChange(page - 1)}
            aria-label="Página anterior"
          >
            <img src={prevIcon} alt="" width={7} height={12} />
          </button>
        </li>
        {pages.map((item) => (
          <li key={item}>
            <button
              type="button"
              className={itemClass}
              aria-current={item === page ? 'page' : undefined}
              aria-label={`Página ${item}`}
              onClick={() => onPageChange(item)}
            >
              {item}
            </button>
          </li>
        ))}
        <li>
          <button
            type="button"
            className={itemClass}
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            aria-label="Próxima página"
          >
            <img src={nextIcon} alt="" width={7} height={12} />
          </button>
        </li>
      </ul>
    </nav>
  )
}
