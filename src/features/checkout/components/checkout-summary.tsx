import type { Cart } from '@/api/contracts'
import { NftImage } from '@/components/shared/nft-image'
import { CouponForm } from '@/features/cart/components/coupon-form'
import { CartNoticeMessage } from '@/features/cart/components/cart-notice'
import { PriceSummaryList, PriceSummarySkeleton } from '@/features/cart/components/price-summary'
import { Skeleton } from '@/components/ui/skeleton'
import { formatEth } from '@/lib/eth'

export function CheckoutSummary({ cart }: { cart: Cart | undefined }) {
  return (
    <section aria-labelledby="seus-nfts" className="flex flex-col gap-4">
      <h2 id="seus-nfts" className="text-[15px] font-bold">
        Seus NFTs
      </h2>
      <div className="flex justify-between border-b border-border pb-2 text-sm">
        <span>NFTs</span>
        <span>Subtotal</span>
      </div>
      {cart ? (
        <ul className="flex flex-col gap-2">
          {cart.items.map((line) => (
            <li key={line.id} className="flex items-center gap-3 bg-card p-1 pr-3">
              <NftImage image={line.image} size={52} decorative className="size-[52px] rounded-sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{line.name}</p>
                <p className="text-xs text-tan">
                  ID do token: {line.tokenId} • {line.editionLabel}
                </p>
                {line.notice ? <CartNoticeMessage notice={line.notice} price={line.unitPrice} /> : null}
              </div>
              <span className="text-xs text-tan">(x {line.quantity})</span>
              <span className="text-sm font-bold whitespace-nowrap text-primary">{formatEth(line.lineTotal)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col gap-2" role="status" aria-label="Carregando itens">
          <Skeleton className="h-[60px]" />
          <Skeleton className="h-[60px]" />
        </div>
      )}
      {cart ? <CouponForm coupon={cart.coupon} /> : null}
      <div aria-live="polite">{cart ? <PriceSummaryList summary={cart.summary} /> : <PriceSummarySkeleton />}</div>
    </section>
  )
}
