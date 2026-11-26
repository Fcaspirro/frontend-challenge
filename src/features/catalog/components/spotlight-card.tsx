import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Skeleton } from '@/components/ui/skeleton'
import { featuredQueryOptions } from '../api'

export function SpotlightCard() {
  const { data } = useQuery(featuredQueryOptions)
  const spotlight = data?.spotlight

  return (
    <section aria-labelledby="nft-destaque" className="mt-6 bg-linear-to-b from-card to-background pt-6">
      <h2 id="nft-destaque" className="px-5 text-2xl leading-8 font-bold text-highlight uppercase">
        NFT em destaque
      </h2>
      <p className="mt-2.5 mb-2.5 px-5 text-center text-[22px] leading-7 font-bold uppercase">Oferta limitada</p>
      {spotlight ? (
        <Link
          to="/nft/$nftId"
          params={{ nftId: spotlight.id }}
          className="block overflow-hidden rounded-[22px]"
          aria-label={`Ver ${spotlight.name}, oferta limitada`}
        >
          <img
            src={spotlight.image.src}
            alt=""
            width={310}
            height={368}
            loading="lazy"
            className="h-[368px] w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
          />
        </Link>
      ) : (
        <Skeleton className="h-[368px] w-full rounded-[22px]" />
      )}
    </section>
  )
}
