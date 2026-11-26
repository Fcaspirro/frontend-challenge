import type { CartNotice } from '@/api/contracts'
import { formatEth } from '@/lib/eth'

export function CartNoticeMessage({ notice, price }: { notice: CartNotice; price: string }) {
  const text =
    notice.type === 'price_changed'
      ? `Preço atualizado de ${formatEth(notice.previousPrice)} para ${formatEth(price)}.`
      : notice.type === 'unavailable'
        ? 'Esta edição esgotou. Remova o item para continuar.'
        : `Quantidade ajustada de ${notice.previousQuantity} para o máximo disponível.`

  return (
    <p className="text-xs text-highlight" role="status">
      <span aria-hidden="true">⚠ </span>
      {text}
    </p>
  )
}
