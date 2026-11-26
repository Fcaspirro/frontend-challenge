import { useQuery } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { SectionHeading } from '@/components/shared/section-heading'
import { NftCard, NftCardSkeleton } from '@/features/catalog/components/nft-card'
import { cn } from '@/lib/utils'
import { relatedQueryOptions } from '../api'

interface RelatedCarouselProps {
  nftId: string
  title: string
}

export function RelatedCarousel({ nftId, title }: RelatedCarouselProps) {
  const { data, isPending, isError } = useQuery(relatedQueryOptions(nftId))
  const scroller = useRef<HTMLUListElement>(null)
  const [page, setPage] = useState(0)
  const pages = 3

  if (isError) return null

  function goTo(index: number) {
    const element = scroller.current
    if (!element) return
    const maxScroll = element.scrollWidth - element.clientWidth
    element.scrollTo({ left: (maxScroll / (pages - 1)) * index, behavior: 'smooth' })
    setPage(index)
  }

  function handleScroll() {
    const element = scroller.current
    if (!element) return
    const maxScroll = element.scrollWidth - element.clientWidth
    if (maxScroll <= 0) return
    setPage(Math.round((element.scrollLeft / maxScroll) * (pages - 1)))
  }

  const headingId = `relacionados-${nftId}`

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-6">
      <SectionHeading id={headingId}>{title}</SectionHeading>
      <ul
        ref={scroller}
        onScroll={handleScroll}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {isPending
          ? Array.from({ length: 5 }, (_, index) => (
              <li key={index} className="w-[42%] shrink-0 snap-start sm:w-[30%] lg:w-[calc((100%-80px)/5)]">
                <NftCardSkeleton />
              </li>
            ))
          : data.items.map((nft) => (
              <li key={nft.id} className="w-[42%] shrink-0 snap-start sm:w-[30%] lg:w-[calc((100%-80px)/5)]">
                <NftCard nft={nft} />
              </li>
            ))}
      </ul>
      <div role="group" aria-label="Navegar pelos itens relacionados" className="flex justify-center gap-1">
        {Array.from({ length: pages }, (_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => goTo(index)}
            aria-label={`Ir para o grupo ${index + 1} de ${pages}`}
            aria-pressed={page === index}
            className="flex size-6 items-center justify-center"
          >
            <span className={cn('block size-2.5 rounded-full border border-primary', page === index && 'bg-primary')} />
          </button>
        ))}
      </div>
    </section>
  )
}
