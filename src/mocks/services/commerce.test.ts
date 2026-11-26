import { beforeEach, describe, expect, it } from 'vitest'
import { db, resetDatabase } from '../db/database'
import { addToCart, applyCoupon, guestOwner, mergeGuestCart, resolveCart, userOwner } from './cart'
import { updateNft } from './nfts'
import { createOrder, settleDueOrders } from './orders'
import { createQuote } from './quotes'

const ANA = 'usr_ana'
const collector = {
  displayName: 'Ana Ribeiro',
  username: 'anaribeiro',
  profileName: 'anaribeiro',
  email: 'ana@kurio.dev',
  ensName: 'anaribeiro',
  referralCode: 'KURIO-ANA',
}

function connectPrimaryWallet() {
  db().walletConnections[ANA] = { walletId: 'wal_ana_primary', status: 'connected', network: 'ethereum' }
}

describe('mock commerce services', () => {
  beforeEach(async () => {
    await resetDatabase()
  })

  it('computes the cart summary with exact decimals', () => {
    const owner = userOwner(ANA)
    addToCart(owner, 'emerald-ape-042', '1-50', 2)
    addToCart(owner, 'violet-nomad-314', '1-50', 6)
    addToCart(owner, 'ivory-baron-088', '1-50', 9)

    const cart = resolveCart(owner)
    expect(cart.summary).toEqual({
      subtotal: '26.83',
      discount: '0',
      networkFee: '0.016',
      total: '26.846',
      network: 'ethereum',
    })
    expect(cart.itemCount).toBe(17)
  })

  it('rejects quantities above the edition availability', () => {
    expect(() => addToCart(userOwner(ANA), 'jade-monarch-012', '1-1', 1)).toThrow()
    expect(() => addToCart(userOwner(ANA), 'emerald-ape-042', '1-1', 2)).toThrow()
  })

  it('applies valid coupons and refuses expired ones', () => {
    const owner = userOwner(ANA)
    addToCart(owner, 'emerald-ape-042', '1-50', 2)
    applyCoupon(owner, 'kurio10')
    expect(resolveCart(owner).summary.discount).toBe('0.238')
    expect(() => applyCoupon(owner, 'MINT2025')).toThrow()
    expect(() => applyCoupon(owner, 'NOPE')).toThrow()
  })

  it('merges the visitor cart into the user cart on login', () => {
    addToCart(guestOwner('guest-12345678'), 'golden-beat-207', 'open', 3)
    addToCart(userOwner(ANA), 'golden-beat-207', 'open', 1)
    mergeGuestCart(guestOwner('guest-12345678'), userOwner(ANA))

    const [line] = resolveCart(userOwner(ANA)).items
    expect(line?.quantity).toBe(4)
    expect(db().carts['guest:guest-12345678']).toBeUndefined()
  })

  it('flags price changes until a new quote is reviewed', () => {
    const owner = userOwner(ANA)
    addToCart(owner, 'emerald-ape-042', '1-50', 1)
    updateNft('emerald-ape-042', { price: '1.50' })

    expect(resolveCart(owner).items[0]?.notice).toEqual({ type: 'price_changed', previousPrice: '1.19' })
    createQuote(ANA, 'ethereum')
    expect(resolveCart(owner).items[0]?.notice).toBeNull()
  })

  it('refuses an order created from an outdated quote', () => {
    connectPrimaryWallet()
    addToCart(userOwner(ANA), 'emerald-ape-042', '1-50', 1)
    const quote = createQuote(ANA, 'ethereum')
    updateNft('emerald-ape-042', { price: '2.00' })

    expect(() =>
      createOrder({
        userId: ANA,
        idempotencyKey: 'key-1',
        input: { quoteId: quote.id, walletId: 'wal_ana_primary', network: 'ethereum', collector },
        declined: false,
      }),
    ).toThrow()
  })

  it('settles a confirmed order removing only the purchased quantities', async () => {
    connectPrimaryWallet()
    const owner = userOwner(ANA)
    addToCart(owner, 'emerald-ape-042', '1-50', 2)
    const quote = createQuote(ANA, 'ethereum')
    const available = db().nfts.find((nft) => nft.id === 'emerald-ape-042')?.editions.find((e) => e.id === '1-50')?.available ?? 0

    const order = createOrder({
      userId: ANA,
      idempotencyKey: 'key-2',
      input: { quoteId: quote.id, walletId: 'wal_ana_primary', network: 'ethereum', collector },
      declined: false,
    })
    addToCart(owner, 'emerald-ape-042', '1-50', 1)

    const stored = db().orders[order.id]
    if (!stored) throw new Error('order missing')
    stored.settleAt = 0
    settleDueOrders()

    expect(stored.order.status).toBe('confirmed')
    expect(stored.order.transaction?.hash).toMatch(/^0x[0-9a-f]{64}$/)
    expect(resolveCart(owner).items[0]?.quantity).toBe(1)
    expect(
      db().nfts.find((nft) => nft.id === 'emerald-ape-042')?.editions.find((e) => e.id === '1-50')?.available,
    ).toBe(available - 2)
  })
})
