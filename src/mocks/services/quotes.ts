import type { PaymentNetwork, Quote, QuoteLine } from '@/api/contracts'
import { commit, db, nextId } from '../db/database'
import { fail } from '../http'
import { acknowledgeCart, resolveCart, userOwner } from './cart'

const QUOTE_TTL_MS = 10 * 60 * 1000

export function fingerprintOf(quote: Pick<Quote, 'lines' | 'coupon' | 'summary'>): string {
  return JSON.stringify({
    lines: quote.lines.map((line) => [line.nftId, line.editionId, line.quantity, line.unitPrice]),
    coupon: quote.coupon?.code ?? null,
    summary: quote.summary,
  })
}

export function draftQuote(userId: string, network: PaymentNetwork): Omit<Quote, 'id' | 'createdAt' | 'expiresAt'> {
  const cart = resolveCart(userOwner(userId), network)

  if (cart.items.length === 0) {
    fail(422, 'VALIDATION_ERROR', 'Seu carrinho está vazio.')
  }

  const unavailable = cart.items.filter((item) => item.maxQuantity === 0)
  if (unavailable.length > 0) {
    fail(409, 'AVAILABILITY_CONFLICT', 'Alguns itens do carrinho esgotaram. Remova-os para continuar.', {
      details: { items: unavailable.map((item) => ({ nftId: item.nftId, editionId: item.editionId })) },
    })
  }

  const lines: QuoteLine[] = cart.items.map((item) => ({
    nftId: item.nftId,
    editionId: item.editionId,
    editionLabel: item.editionLabel,
    name: item.name,
    tokenId: item.tokenId,
    image: item.image,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    lineTotal: item.lineTotal,
  }))

  const draft = { lines, coupon: cart.coupon, summary: cart.summary }
  return { ...draft, fingerprint: fingerprintOf(draft) }
}

export function createQuote(userId: string, network: PaymentNetwork): Quote {
  const now = Date.now()
  const quote: Quote = {
    id: nextId('qte'),
    ...draftQuote(userId, network),
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + QUOTE_TTL_MS).toISOString(),
  }

  db().quotes[quote.id] = { quote, userId }
  acknowledgeCart(userOwner(userId))
  commit()

  return quote
}

export function requireQuote(userId: string, quoteId: string): Quote {
  const stored = db().quotes[quoteId]
  if (!stored || stored.userId !== userId) fail(404, 'NOT_FOUND', 'Cotação não encontrada.')
  return stored.quote
}
