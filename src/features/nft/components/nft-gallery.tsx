import { useState } from 'react'
import { Search } from 'lucide-react'
import type { NftDetail } from '@/api/contracts'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export function NftGallery({ nft }: { nft: NftDetail }) {
  const [active, setActive] = useState(0)
  const image = nft.gallery[active] ?? nft.image

  return (
    <div className="grid gap-4 md:grid-cols-[100px_1fr] md:gap-7">
      <ul aria-label="Imagens do NFT" className="order-2 flex gap-3 md:order-1 md:flex-col md:gap-4">
        {nft.gallery.map((item, index) => (
          <li key={item.alt}>
            <button
              type="button"
              onClick={() => setActive(index)}
              aria-pressed={index === active}
              aria-label={`Mostrar ${item.alt}`}
              className={cn(
                'block size-16 overflow-hidden rounded-lg ring-2 ring-transparent transition md:size-[100px]',
                index === active && 'ring-primary',
              )}
            >
              <img src={item.src} alt="" width={100} height={100} loading="lazy" className="size-full object-cover" />
            </button>
          </li>
        ))}
      </ul>
      <div className="relative order-1 rounded-md bg-card p-3 md:order-2 md:p-5">
        <img
          src={image.src}
          alt={image.alt}
          width={404}
          height={404}
          fetchPriority="high"
          className="aspect-square w-full rounded-xl object-cover md:rounded-3xl"
        />
        <Dialog>
          <DialogTrigger asChild>
            <button
              type="button"
              className="absolute top-6 right-6 inline-flex size-[30px] items-center justify-center rounded-full bg-background/80 text-foreground md:top-4 md:right-3"
              aria-label="Ampliar imagem"
            >
              <Search className="size-[18px]" aria-hidden="true" />
            </button>
          </DialogTrigger>
          <DialogContent className="max-w-[min(92vw,720px)] border-border bg-card p-4 sm:max-w-[min(92vw,720px)]">
            <DialogTitle>{nft.name}</DialogTitle>
            <DialogDescription className="sr-only">Visualização ampliada da arte</DialogDescription>
            <img src={image.src} alt={image.alt} width={720} height={720} className="aspect-square w-full rounded-xl object-cover md:rounded-3xl" />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
