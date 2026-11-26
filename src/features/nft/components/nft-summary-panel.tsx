import type { NftDetail } from '@/api/contracts'
import { formatEth } from '@/lib/eth'
import { RatingStars } from './rating-stars'

export function NftSummaryPanel({ nft }: { nft: NftDetail }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="border-b border-border pb-3">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-xl leading-tight font-bold md:text-[28px] md:leading-[37px]">{nft.name}</h1>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border px-2 py-1 text-xs md:hidden">
            <span aria-hidden="true">★</span> {nft.rating.toFixed(1)} ({nft.reviews.length})
          </span>
        </div>
        <div className="mt-3 hidden items-center justify-between gap-3 md:flex">
          <p className="text-xl font-bold text-primary">{formatEth(nft.price)}</p>
          <p className="flex items-center gap-2 text-sm">
            <RatingStars rating={nft.rating} />
            {nft.reviews.length} avaliações de colecionadores
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <h2 className="hidden text-[15px] font-bold md:block">Sobre este NFT:</h2>
        <p className="text-sm leading-[22px] text-tan">{nft.summary}</p>
      </div>
    </div>
  )
}
