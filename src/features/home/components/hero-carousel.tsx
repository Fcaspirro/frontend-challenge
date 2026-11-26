import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useState, type MouseEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { featuredQueryOptions } from '@/features/catalog/api'
import { cn } from '@/lib/utils'

function SlideDots({ count, active, onSelect, className }: { count: number; active: number; onSelect: (index: number) => void; className?: string }) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    const dot = (event.target as HTMLElement).closest<HTMLElement>('[data-index]')
    onSelect(dot ? Number(dot.dataset.index) : (active + 1) % count)
  }

  return (
    <button
      type="button"
      aria-label="Mostrar o próximo destaque"
      onClick={handleClick}
      className={cn('flex h-6 items-center gap-[7px] rounded-sm px-2 md:gap-2', className)}
    >
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          data-index={index}
          aria-hidden="true"
          className={cn('block size-1.5 rounded-full bg-primary/40 transition-colors md:size-2', index === active && 'bg-primary')}
        />
      ))}
    </button>
  )
}

export function HeroCarousel() {
  const { data } = useQuery(featuredQueryOptions)
  const [active, setActive] = useState(0)
  const slides = data?.slides ?? []
  const slide = slides[active]

  return (
    <section aria-labelledby="hero-titulo" aria-roledescription="carrossel" className="relative">
      <div className="relative overflow-hidden rounded-3xl bg-[radial-gradient(circle_at_20%_80%,#5a3a21_0%,#2d1d14_55%,#241612_100%)] px-4 pt-2.5 pb-1 md:rounded-none md:bg-none md:p-0">
        <div className="grid grid-cols-[1fr_auto] items-start gap-1 md:grid-cols-[1fr_minmax(0,450px)] md:items-center md:gap-10 md:pl-10">
          <div className="flex flex-col">
            <p className="text-xs font-bold md:text-sm">Bem-vindo à Kurio</p>
            <h1
              id="hero-titulo"
              className="mt-2 text-lg leading-7 font-bold uppercase md:mt-2 md:text-[40px] md:leading-[70px]"
            >
              <span className="md:hidden">Seja dono da cultura digital</span>
              <span className="hidden md:inline">
                Seja dono do futuro <br />
                da arte digital
              </span>
            </h1>
            <p className="mt-2 max-w-[557px] text-xs leading-5 text-tan md:mt-1 md:text-sm md:leading-6">
              <span className="md:hidden">Descubra NFTs selecionados de criadores do mundo todo.</span>
              <span className="hidden md:inline">
                Descubra NFTs selecionados de criadores emergentes e consagrados. Colecione arte digital rara, apoie
                artistas e tenha uma parte da cultura da internet.
              </span>
            </p>
            <div className="mt-3 flex items-center md:mt-8">
              <Button asChild className="h-auto bg-transparent p-0 text-xs text-primary hover:bg-transparent md:h-10 md:w-[140px] md:bg-primary md:text-sm md:text-primary-foreground md:hover:bg-highlight">
                <Link to="/market">
                  EXPLORAR
                  <span className="md:hidden">
                    <ArrowRight className="size-[16px]" aria-hidden="true" />
                  </span>
                </Link>
              </Button>
            </div>
            {slides.length > 1 ? (
              <div className="mt-[37px] hidden max-w-[600px] justify-end md:flex">
                <SlideDots count={slides.length} active={active} onSelect={setActive} className="-mr-2" />
              </div>
            ) : null}
          </div>
          <div className="relative w-[138px] md:w-auto">
            {slide ? (
              <Link to="/nft/$nftId" params={{ nftId: slide.id }} className="block rounded-xl md:rounded-3xl" aria-label={`Ver ${slide.name}`}>
                <img
                  src={slide.image.src}
                  alt={slide.image.alt}
                  width={450}
                  height={450}
                  fetchPriority="high"
                  className="aspect-square w-full rounded-xl object-cover md:rounded-3xl"
                />
              </Link>
            ) : (
              <Skeleton className="aspect-square w-full rounded-xl md:rounded-3xl" />
            )}
            {slides[(active + 1) % slides.length] && slides.length > 1 ? (
              <img
                src={slides[(active + 1) % slides.length]?.image.src}
                alt=""
                width={58}
                height={58}
                className="absolute -bottom-2 left-3 size-[58px] rounded-lg object-cover shadow-lg md:hidden"
              />
            ) : null}
          </div>
        </div>
        {slides.length > 1 ? (
          <div className="mt-1 flex justify-center md:hidden">
            <SlideDots count={slides.length} active={active} onSelect={setActive} />
          </div>
        ) : null}
      </div>
      <p className="sr-only" aria-live="polite">
        {slide ? `Destaque ${active + 1} de ${slides.length}: ${slide.name}` : ''}
      </p>
    </section>
  )
}
