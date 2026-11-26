import type { PriceSummary } from '@/api/contracts'
import { Skeleton } from '@/components/ui/skeleton'
import { compareEth, formatEth } from '@/lib/eth'

export function PriceSummaryList({ summary }: { summary: PriceSummary }) {
  const hasDiscount = compareEth(summary.discount, '0') > 0

  return (
    <dl className="flex flex-col gap-3 text-sm">
      <div className="flex justify-between">
        <dt>Subtotal</dt>
        <dd className="text-base">{formatEth(summary.subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt>Desconto do lançamento</dt>
        <dd>{hasDiscount ? `(-) ${formatEth(summary.discount)}` : '(-) 00.00'}</dd>
      </div>
      <div className="flex flex-col items-end">
        <div className="flex w-full justify-between">
          <dt>Taxa de rede</dt>
          <dd className="text-base">{formatEth(summary.networkFee)}</dd>
        </div>
        <span className="text-[10px] text-highlight">Taxa estimada</span>
      </div>
      <div className="flex justify-between border-t border-border pt-4 text-base font-bold">
        <dt>Total</dt>
        <dd className="text-primary">{formatEth(summary.total)}</dd>
      </div>
    </dl>
  )
}

export function PriceSummarySkeleton() {
  return (
    <div className="flex flex-col gap-4" role="status" aria-label="Carregando resumo de valores">
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-6 w-full" />
    </div>
  )
}
