export interface CouponFixture {
  code: string
  description: string
  percentOff: number
  expiresAt: string
}

export const COUPON_FIXTURES: CouponFixture[] = [
  {
    code: 'KURIO10',
    description: 'Desconto de lançamento',
    percentOff: 10,
    expiresAt: '2099-12-31T23:59:59.000Z',
  },
  {
    code: 'GENESIS25',
    description: 'Desconto gênesis',
    percentOff: 25,
    expiresAt: '2099-12-31T23:59:59.000Z',
  },
  {
    code: 'MINT2025',
    description: 'Campanha de 2025',
    percentOff: 15,
    expiresAt: '2025-12-31T23:59:59.000Z',
  },
]
