import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import type { CatalogSearch } from '@/features/catalog/search'

const PROMOS: Array<{ title: string; text: string; image: string; alt: string; search: CatalogSearch }> = [
  {
    title: 'Lançamentos gênesis de edição limitada',
    text: 'Colecione edições escassas diretamente dos criadores antes da revelação pública.',
    image: '/images/nfts/emerald-ape.webp',
    alt: 'Macaco ilustrado de óculos e jaqueta verde',
    search: { tab: 'new' },
  },
  {
    title: 'Arte digital selecionada e muito mais',
    text: 'Explore novos artistas, coleções verificadas e obras digitais que definem a sua identidade.',
    image: '/images/nfts/ivory-baron.webp',
    alt: 'Gorila ilustrado de terno marfim',
    search: { category: ['digital-art'] },
  },
]

export function PromoBanners() {
  return (
    <section aria-label="Coleções em destaque" className="grid gap-6 md:grid-cols-2 md:gap-7">
      {PROMOS.map((promo) => (
        <article key={promo.title} className="grid min-h-[250px] grid-cols-[minmax(0,250px)_1fr] overflow-hidden rounded-lg bg-card">
          <img src={promo.image} alt={promo.alt} width={290} height={250} loading="lazy" className="size-full object-cover" />
          <div className="flex flex-col items-end justify-center gap-4 p-5 text-right">
            <h2 className="text-base leading-6 font-bold">{promo.title}</h2>
            <p className="text-xs leading-5 text-tan">{promo.text}</p>
            <Link
              to="/market"
              search={promo.search}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-highlight"
            >
              Explorar
              <ArrowRight className="size-[16px]" aria-hidden="true" />
            </Link>
          </div>
        </article>
      ))}
    </section>
  )
}
