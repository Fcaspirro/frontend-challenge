import type { Coupon, PaymentNetwork, PriceSummary } from '@/api/contracts'
import { multiplyEth, percentOfEth, subtractEth, sumEth } from '@/lib/eth'

export const NETWORK_FEES: Record<PaymentNetwork, string> = {
  ethereum: '0.016',
  polygon: '0.004',
  base: '0.002',
}

export const DEFAULT_NETWORK: PaymentNetwork = 'ethereum'

interface PricedLine {
  unitPrice: string
  quantity: number
}

export function lineTotal(line: PricedLine): string {
  return multiplyEth(line.unitPrice, line.quantity)
}

export function buildSummary(
  lines: PricedLine[],
  coupon: Coupon | null,
  network: PaymentNetwork,
): PriceSummary {
  const subtotal = sumEth(lines.map(lineTotal))
  const discount = coupon ? percentOfEth(subtotal, coupon.percentOff) : '0'
  const networkFee = lines.length > 0 ? NETWORK_FEES[network] : '0'
  const total = sumEth([subtractEth(subtotal, discount), networkFee])

  return { subtotal, discount, networkFee, total, network }
}
