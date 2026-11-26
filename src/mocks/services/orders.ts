import type { CreateOrderInput, Order, OrderUpdatedEvent, PaymentNetwork } from '@/api/contracts'
import { commit, db, findNft, nextId, type StoredOrder } from '../db/database'
import { fail } from '../http'
import { publish } from '../realtime/server'
import { ORDER_SETTLE_DELAY_MS } from '../scenarios'
import { removePurchased, userOwner } from './cart'
import { updateNft } from './nfts'
import { createQuote, draftQuote, requireQuote } from './quotes'

const EXPLORERS: Record<PaymentNetwork, string> = {
  ethereum: 'https://etherscan.io/tx/',
  polygon: 'https://polygonscan.com/tx/',
  base: 'https://basescan.org/tx/',
}

function transactionHash(orderId: string) {
  const seed = Array.from(orderId, (char) => char.charCodeAt(0).toString(16)).join('')
  return `0x${seed.padEnd(64, 'a91fe82c').slice(0, 64)}`
}

function orderEvent(stored: StoredOrder): OrderUpdatedEvent {
  const { order } = stored
  return {
    id: nextId('evt'),
    type: 'order.updated',
    resource: { type: 'order', id: order.id },
    version: order.version,
    occurredAt: new Date().toISOString(),
    userId: stored.userId,
    data: {
      status: order.status,
      transaction: order.transaction,
      declineReason: order.declineReason,
    },
  }
}

export function findOrderByKey(userId: string, idempotencyKey: string) {
  return Object.values(db().orders).find(
    (stored) => stored.userId === userId && stored.idempotencyKey === idempotencyKey,
  )
}

export function requireOrder(userId: string, orderId: string): Order {
  const stored = db().orders[orderId]
  if (!stored) fail(404, 'NOT_FOUND', 'Pedido não encontrado.')
  if (stored.userId !== userId) fail(403, 'FORBIDDEN', 'Você não tem permissão para ver este pedido.')
  return stored.order
}

function hasStock(order: Order) {
  return order.lines.every((line) => {
    const edition = findNft(line.nftId)?.editions.find((item) => item.id === line.editionId)
    return edition !== undefined && edition.available >= line.quantity
  })
}

function settle(stored: StoredOrder) {
  const { order } = stored
  const now = new Date().toISOString()
  const confirmed = stored.outcome === 'confirmed' && hasStock(order)

  order.status = confirmed ? 'confirmed' : 'declined'
  order.version += 1
  order.updatedAt = now

  if (confirmed) {
    const hash = transactionHash(order.id)
    order.transaction = { hash, explorerUrl: `${EXPLORERS[order.summary.network]}${hash}`, confirmedAt: now }

    for (const line of order.lines) {
      const nft = findNft(line.nftId)
      const edition = nft?.editions.find((item) => item.id === line.editionId)
      if (nft && edition) {
        updateNft(nft.id, { editions: [{ id: edition.id, available: edition.available - line.quantity }] })
      }
    }

    removePurchased(userOwner(stored.userId), order.lines)
  } else {
    order.declineReason =
      stored.outcome === 'declined'
        ? 'A rede recusou o pagamento. Nenhum valor foi cobrado.'
        : 'A edição esgotou antes da confirmação. Nenhum valor foi cobrado.'
  }

  commit()
  publish(orderEvent(stored))
}

export function scheduleSettlement(settleAt: number) {
  setTimeout(settleDueOrders, Math.max(settleAt - Date.now(), 0) + 50)
}

export function resumePendingSettlements() {
  for (const stored of Object.values(db().orders)) {
    if (stored.order.status === 'pending') scheduleSettlement(stored.settleAt)
  }
}

export function settleDueOrders() {
  const now = Date.now()

  for (const stored of Object.values(db().orders)) {
    if (stored.order.status === 'pending' && stored.settleAt <= now) settle(stored)
  }
}

interface CreateOrderOptions {
  userId: string
  idempotencyKey: string
  input: CreateOrderInput
  declined: boolean
}

export function createOrder({ userId, idempotencyKey, input, declined }: CreateOrderOptions): Order {
  const quote = requireQuote(userId, input.quoteId)
  const current = draftQuote(userId, input.network)

  if (current.fingerprint !== quote.fingerprint || Date.parse(quote.expiresAt) <= Date.now()) {
    const fresh = createQuote(userId, input.network)
    fail(409, 'QUOTE_OUTDATED', 'Os valores do pedido mudaram. Revise o resumo e confirme novamente.', {
      details: { quote: fresh },
    })
  }

  const wallets = db().wallets[userId]
  const wallet = [wallets?.primary, wallets?.secondary].find((item) => item?.id === input.walletId)
  if (!wallet) {
    fail(422, 'VALIDATION_ERROR', 'Selecione uma carteira cadastrada.', { fields: { walletId: 'Carteira inválida' } })
  }

  const connection = db().walletConnections[userId]
  if (connection?.walletId !== wallet.id || connection.status !== 'connected') {
    fail(422, 'VALIDATION_ERROR', 'Conecte a carteira antes de confirmar a compra.', {
      fields: { walletId: 'Carteira desconectada' },
    })
  }

  const now = new Date().toISOString()
  const order: Order = {
    id: nextId('ord'),
    status: 'pending',
    version: 1,
    lines: quote.lines,
    coupon: quote.coupon,
    summary: quote.summary,
    wallet: { id: wallet.id, label: wallet.alias, provider: wallet.provider, address: wallet.address },
    collector: input.collector,
    transaction: null,
    declineReason: null,
    createdAt: now,
    updatedAt: now,
  }

  const settleAt = Date.now() + ORDER_SETTLE_DELAY_MS
  db().orders[order.id] = {
    order,
    userId,
    idempotencyKey,
    requestFingerprint: JSON.stringify(input),
    settleAt,
    outcome: declined ? 'declined' : 'confirmed',
  }
  commit()

  scheduleSettlement(settleAt)

  return order
}
