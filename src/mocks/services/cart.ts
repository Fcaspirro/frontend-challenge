import type { Cart, CartLine, CartNotice, Coupon, PaymentNetwork } from '@/api/contracts'
import { COUPON_FIXTURES } from '../fixtures/coupons'
import { commit, db, findNft, nextId, type StoredCart, type StoredCartLine } from '../db/database'
import { fail } from '../http'
import { buildSummary, DEFAULT_NETWORK, lineTotal } from './pricing'

export type CartOwner = `user:${string}` | `guest:${string}`

export function userOwner(userId: string): CartOwner {
  return `user:${userId}`
}

export function guestOwner(guestId: string): CartOwner {
  return `guest:${guestId}`
}

export function storedCart(owner: CartOwner): StoredCart {
  const carts = db().carts
  carts[owner] ??= { lines: [], couponCode: null, version: 0 }
  return carts[owner]
}

function touch(cart: StoredCart) {
  cart.version += 1
  commit()
}

export function findCoupon(code: string): Coupon | null {
  const coupon = COUPON_FIXTURES.find((item) => item.code === code.trim().toUpperCase())
  if (!coupon || Date.parse(coupon.expiresAt) <= Date.now()) return null

  return { code: coupon.code, description: coupon.description, percentOff: coupon.percentOff }
}

function editionOf(line: Pick<StoredCartLine, 'nftId' | 'editionId'>) {
  const nft = findNft(line.nftId)
  const edition = nft?.editions.find((item) => item.id === line.editionId)
  return nft && edition ? { nft, edition } : null
}

function maxQuantityFor(edition: { available: number; maxPerOrder: number }) {
  return Math.min(edition.available, edition.maxPerOrder)
}

function noticeFor(line: StoredCartLine, price: string, maxQuantity: number): CartNotice | null {
  if (maxQuantity === 0) return { type: 'unavailable' }
  if (line.acknowledgedQuantity > line.quantity) {
    return { type: 'quantity_reduced', previousQuantity: line.acknowledgedQuantity }
  }
  if (line.acknowledgedPrice !== price) return { type: 'price_changed', previousPrice: line.acknowledgedPrice }
  return null
}

function reconcile(cart: StoredCart): boolean {
  let changed = false

  for (const line of cart.lines) {
    const match = editionOf(line)
    if (!match) continue

    const max = maxQuantityFor(match.edition)
    if (max > 0 && line.quantity > max) {
      line.quantity = max
      changed = true
    }
  }

  return changed
}

export function resolveCart(owner: CartOwner, network: PaymentNetwork = DEFAULT_NETWORK): Cart {
  const cart = storedCart(owner)
  if (reconcile(cart)) touch(cart)

  const items: CartLine[] = cart.lines.flatMap((line) => {
    const match = editionOf(line)
    if (!match) return []

    const { nft, edition } = match
    const maxQuantity = maxQuantityFor(edition)

    return [
      {
        id: line.id,
        nftId: nft.id,
        editionId: edition.id,
        editionLabel: edition.label,
        name: nft.name,
        tokenId: nft.tokenId,
        image: nft.image,
        quantity: line.quantity,
        unitPrice: nft.price,
        lineTotal: lineTotal({ unitPrice: nft.price, quantity: line.quantity }),
        available: edition.available,
        maxQuantity,
        notice: noticeFor(line, nft.price, maxQuantity),
      },
    ]
  })

  const coupon = cart.couponCode ? findCoupon(cart.couponCode) : null
  const payable = items.filter((item) => item.maxQuantity > 0)

  return {
    items,
    coupon,
    summary: buildSummary(payable, coupon, network),
    itemCount: payable.reduce((total, item) => total + item.quantity, 0),
    version: cart.version,
  }
}

export function acknowledgeCart(owner: CartOwner) {
  const cart = storedCart(owner)

  for (const line of cart.lines) {
    const match = editionOf(line)
    if (!match) continue
    line.acknowledgedPrice = match.nft.price
    line.acknowledgedQuantity = line.quantity
  }

  commit()
}

function assertAvailable(nftId: string, editionId: string, quantity: number) {
  const match = editionOf({ nftId, editionId })
  if (!match) fail(404, 'NOT_FOUND', 'NFT ou edição não encontrados.')

  const max = maxQuantityFor(match.edition)
  if (max === 0) {
    fail(409, 'EDITION_UNAVAILABLE', `A edição ${match.edition.label} está esgotada.`, {
      details: { nftId, editionId, available: 0 },
    })
  }
  if (quantity > max) {
    fail(409, 'AVAILABILITY_CONFLICT', `Você pode levar no máximo ${max} unidade(s) desta edição.`, {
      details: { nftId, editionId, available: max },
    })
  }

  return match
}

export function addToCart(owner: CartOwner, nftId: string, editionId: string, quantity: number) {
  const cart = storedCart(owner)
  const existing = cart.lines.find((line) => line.nftId === nftId && line.editionId === editionId)
  const { nft } = assertAvailable(nftId, editionId, (existing?.quantity ?? 0) + quantity)

  if (existing) {
    existing.quantity += quantity
    existing.acknowledgedQuantity = existing.quantity
    existing.acknowledgedPrice = nft.price
  } else {
    cart.lines.push({
      id: nextId('line'),
      nftId,
      editionId,
      quantity,
      acknowledgedPrice: nft.price,
      acknowledgedQuantity: quantity,
    })
  }

  touch(cart)
}

function requireLine(cart: StoredCart, lineId: string) {
  return cart.lines.find((line) => line.id === lineId) ?? fail(404, 'NOT_FOUND', 'Item não encontrado no carrinho.')
}

export function updateCartLine(owner: CartOwner, lineId: string, quantity: number) {
  const cart = storedCart(owner)
  const line = requireLine(cart, lineId)
  const { nft } = assertAvailable(line.nftId, line.editionId, quantity)

  line.quantity = quantity
  line.acknowledgedQuantity = quantity
  line.acknowledgedPrice = nft.price
  touch(cart)
}

export function removeCartLine(owner: CartOwner, lineId: string) {
  const cart = storedCart(owner)
  requireLine(cart, lineId)
  cart.lines = cart.lines.filter((line) => line.id !== lineId)
  touch(cart)
}

export function applyCoupon(owner: CartOwner, code: string) {
  const normalized = code.trim().toUpperCase()
  const fixture = COUPON_FIXTURES.find((item) => item.code === normalized)

  if (!fixture) {
    fail(422, 'COUPON_INVALID', 'Este código promocional não existe.', { fields: { code: 'Código inválido' } })
  }
  if (Date.parse(fixture.expiresAt) <= Date.now()) {
    fail(422, 'COUPON_EXPIRED', 'Este código promocional expirou.', { fields: { code: 'Código expirado' } })
  }

  const cart = storedCart(owner)
  cart.couponCode = fixture.code
  touch(cart)
}

export function removeCoupon(owner: CartOwner) {
  const cart = storedCart(owner)
  cart.couponCode = null
  touch(cart)
}

export function mergeGuestCart(guest: CartOwner, user: CartOwner) {
  const carts = db().carts
  const source = carts[guest]
  if (!source || source.lines.length === 0) return

  const target = storedCart(user)

  for (const line of source.lines) {
    const match = editionOf(line)
    if (!match) continue

    const existing = target.lines.find(
      (item) => item.nftId === line.nftId && item.editionId === line.editionId,
    )
    const max = maxQuantityFor(match.edition)

    if (existing) {
      existing.quantity = Math.min(existing.quantity + line.quantity, Math.max(max, 1))
      existing.acknowledgedQuantity = existing.quantity
    } else {
      target.lines.push({ ...line, id: nextId('line') })
    }
  }

  target.couponCode ??= source.couponCode
  delete carts[guest]
  touch(target)
}

export function removePurchased(owner: CartOwner, purchased: Array<{ nftId: string; editionId: string; quantity: number }>) {
  const cart = storedCart(owner)

  for (const item of purchased) {
    const line = cart.lines.find((entry) => entry.nftId === item.nftId && entry.editionId === item.editionId)
    if (!line) continue

    line.quantity -= item.quantity
    line.acknowledgedQuantity = line.quantity
  }

  cart.lines = cart.lines.filter((line) => line.quantity > 0)
  cart.couponCode = null
  touch(cart)
}
