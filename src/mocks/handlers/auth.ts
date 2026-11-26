import { http, HttpResponse } from 'msw'
import { loginInputSchema, registerInputSchema } from '@/api/contracts'
import { commit, db, nextId } from '../db/database'
import { createSalt, hashPassword } from '../db/password'
import { apiPath, fail, parseBody, withNetwork } from '../http'
import { createSession, guestId, readSession, revokeSession } from '../services/auth'
import { guestOwner, mergeGuestCart, userOwner } from '../services/cart'

function mergeVisitorCart(request: Request, userId: string) {
  const guest = guestId(request)
  if (guest) mergeGuestCart(guestOwner(guest), userOwner(userId))
}

export const authHandlers = [
  http.post(
    apiPath('/auth/register'),
    withNetwork(async ({ request }) => {
      const input = await parseBody(request, registerInputSchema)
      const store = db()
      const email = input.email.toLowerCase()
      const fields: Record<string, string> = {}

      if (store.users.some((user) => user.email === email)) fields.email = 'Este e-mail já está cadastrado'
      if (store.users.some((user) => user.username === input.username)) fields.username = 'Este nome de usuário já está em uso'

      if (fields.email) fail(409, 'EMAIL_TAKEN', 'Já existe uma conta com este e-mail.', { fields })
      if (fields.username) fail(409, 'USERNAME_TAKEN', 'Este nome de usuário já está em uso.', { fields })

      const passwordSalt = createSalt()
      const id = nextId('usr')

      store.users.push({
        id,
        displayName: input.username,
        username: input.username,
        email,
        ensName: input.username,
        walletAlias: '',
        avatarUrl: null,
        passwordSalt,
        passwordHash: await hashPassword(input.password, passwordSalt),
      })
      store.favorites[id] = []
      store.wallets[id] = { primary: null, secondary: null }
      commit()

      mergeVisitorCart(request, id)
      return HttpResponse.json(createSession(id), { status: 201 })
    }),
  ),

  http.post(
    apiPath('/auth/login'),
    withNetwork(async ({ request }) => {
      const input = await parseBody(request, loginInputSchema)
      const user = db().users.find((item) => item.email === input.email.toLowerCase())
      const valid = user && (await hashPassword(input.password, user.passwordSalt)) === user.passwordHash

      if (!user || !valid) {
        fail(401, 'INVALID_CREDENTIALS', 'E-mail ou senha incorretos.')
      }

      mergeVisitorCart(request, user.id)
      return HttpResponse.json(createSession(user.id))
    }),
  ),

  http.get(
    apiPath('/auth/session'),
    withNetwork(({ request }) => HttpResponse.json(readSession(request))),
  ),

  http.post(
    apiPath('/auth/logout'),
    withNetwork(({ request }) => {
      revokeSession(request)
      return new HttpResponse(null, { status: 204 })
    }),
  ),
]
