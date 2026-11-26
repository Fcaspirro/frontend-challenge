import { delay, http, HttpResponse } from 'msw'
import { createOrderInputSchema, quoteInputSchema } from '@/api/contracts'
import { percentOfEth, sumEth } from '@/lib/eth'
import { consumeOneShotFault, getScenario } from '../config'
import { apiPath, fail, parseBody, withNetwork } from '../http'
import { ORDER_TIMEOUT_DELAY_MS } from '../scenarios'
import { requireUser } from '../services/auth'
import { resolveCart, userOwner } from '../services/cart'
import { updateNft } from '../services/nfts'
import { createOrder, findOrderByKey, requireOrder } from '../services/orders'
import { createQuote } from '../services/quotes'

function applyCheckoutFaults(userId: string) {
  const [first] = resolveCart(userOwner(userId)).items
  if (!first) return

  if (consumeOneShotFault('checkoutPriceChange')) {
    updateNft(first.nftId, { price: sumEth([first.unitPrice, percentOfEth(first.unitPrice, 10)]) })
  }

  if (consumeOneShotFault('checkoutSoldOut')) {
    updateNft(first.nftId, { editions: [{ id: first.editionId, available: 0 }] })
  }
}

export const orderHandlers = [
  http.post(
    apiPath('/quotes'),
    withNetwork(async ({ request }) => {
      const user = requireUser(request)
      const input = await parseBody(request, quoteInputSchema)
      return HttpResponse.json(createQuote(user.id, input.network), { status: 201 })
    }),
  ),

  http.post(
    apiPath('/orders'),
    withNetwork(async ({ request }) => {
      const user = requireUser(request)
      const idempotencyKey = request.headers.get('idempotency-key')
      if (!idempotencyKey) fail(400, 'VALIDATION_ERROR', 'O cabeçalho Idempotency-Key é obrigatório.')

      const input = await parseBody(request, createOrderInputSchema)
      const existing = findOrderByKey(user.id, idempotencyKey)

      if (existing) {
        if (existing.requestFingerprint !== JSON.stringify(input)) {
          fail(409, 'IDEMPOTENCY_CONFLICT', 'Esta tentativa de compra já foi usada com outros dados.')
        }
        return HttpResponse.json(existing.order, { status: 200 })
      }

      applyCheckoutFaults(user.id)

      const order = createOrder({
        userId: user.id,
        idempotencyKey,
        input,
        declined: Boolean(getScenario().paymentDeclined),
      })

      if (consumeOneShotFault('orderTimeout')) {
        await delay(ORDER_TIMEOUT_DELAY_MS)
      }

      return HttpResponse.json(order, { status: 201 })
    }),
  ),

  http.get(
    apiPath('/orders/:orderId'),
    withNetwork(({ request, params }) => {
      const user = requireUser(request)
      return HttpResponse.json(requireOrder(user.id, String(params.orderId)))
    }),
  ),
]
