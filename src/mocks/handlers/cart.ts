import { http, HttpResponse } from 'msw'
import { z } from 'zod'
import { addCartItemInputSchema, paymentNetworkSchema } from '@/api/contracts'
import { apiPath, fail, parseBody, withNetwork } from '../http'
import { guestId, optionalUser } from '../services/auth'
import {
  addToCart,
  applyCoupon,
  guestOwner,
  removeCartLine,
  removeCoupon,
  resolveCart,
  updateCartLine,
  userOwner,
  type CartOwner,
} from '../services/cart'

function ownerOf(request: Request): CartOwner {
  const user = optionalUser(request)
  if (user) return userOwner(user.id)

  const guest = guestId(request)
  if (!guest) fail(400, 'VALIDATION_ERROR', 'Identificador do visitante ausente.')
  return guestOwner(guest)
}

function respond(owner: CartOwner, request: Request) {
  const network = paymentNetworkSchema.safeParse(new URL(request.url).searchParams.get('network'))
  return HttpResponse.json(resolveCart(owner, network.success ? network.data : undefined))
}

export const cartHandlers = [
  http.get(
    apiPath('/cart'),
    withNetwork(({ request }) => respond(ownerOf(request), request)),
  ),

  http.post(
    apiPath('/cart/items'),
    withNetwork(async ({ request }) => {
      const owner = ownerOf(request)
      const input = await parseBody(request, addCartItemInputSchema)
      addToCart(owner, input.nftId, input.editionId, input.quantity)
      return respond(owner, request)
    }),
  ),

  http.patch(
    apiPath('/cart/items/:lineId'),
    withNetwork(async ({ request, params }) => {
      const owner = ownerOf(request)
      const input = await parseBody(request, z.object({ quantity: z.number().int().positive() }))
      updateCartLine(owner, String(params.lineId), input.quantity)
      return respond(owner, request)
    }),
  ),

  http.delete(
    apiPath('/cart/items/:lineId'),
    withNetwork(({ request, params }) => {
      const owner = ownerOf(request)
      removeCartLine(owner, String(params.lineId))
      return respond(owner, request)
    }),
  ),

  http.put(
    apiPath('/cart/coupon'),
    withNetwork(async ({ request }) => {
      const owner = ownerOf(request)
      const input = await parseBody(request, z.object({ code: z.string().trim().min(1) }))
      applyCoupon(owner, input.code)
      return respond(owner, request)
    }),
  ),

  http.delete(
    apiPath('/cart/coupon'),
    withNetwork(({ request }) => {
      const owner = ownerOf(request)
      removeCoupon(owner)
      return respond(owner, request)
    }),
  ),
]
