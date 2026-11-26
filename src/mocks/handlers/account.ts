import { http, HttpResponse } from 'msw'
import {
  changePasswordInputSchema,
  createWalletInputSchema,
  paymentNetworkSchema,
  updateAvatarInputSchema,
  updateProfileInputSchema,
  walletInputSchema,
  type Profile,
  type Wallet,
} from '@/api/contracts'
import { z } from 'zod'
import { getScenario } from '../config'
import { commit, db, nextId, type StoredUser } from '../db/database'
import { createSalt, hashPassword } from '../db/password'
import { apiPath, fail, parseBody, withNetwork } from '../http'
import { requireUser } from '../services/auth'

const MAX_AVATAR_LENGTH = 400_000

function toProfile(user: StoredUser): Profile {
  return {
    id: user.id,
    displayName: user.displayName,
    username: user.username,
    email: user.email,
    avatarUrl: user.avatarUrl,
    ensName: user.ensName,
    walletAlias: user.walletAlias,
  }
}

function walletsOf(userId: string) {
  const store = db()
  store.wallets[userId] ??= { primary: null, secondary: null }
  return store.wallets[userId]
}

function requireWallet(userId: string, walletId: string): Wallet {
  const wallets = walletsOf(userId)
  const wallet = [wallets.primary, wallets.secondary].find((item) => item?.id === walletId)
  return wallet ?? fail(404, 'NOT_FOUND', 'Carteira não encontrada.')
}

export const accountHandlers = [
  http.get(
    apiPath('/profile'),
    withNetwork(({ request }) => HttpResponse.json(toProfile(requireUser(request)))),
  ),

  http.patch(
    apiPath('/profile'),
    withNetwork(async ({ request }) => {
      const user = requireUser(request)
      const input = await parseBody(request, updateProfileInputSchema)
      const email = input.email.toLowerCase()
      const others = db().users.filter((item) => item.id !== user.id)

      if (others.some((item) => item.username === input.username)) {
        fail(409, 'USERNAME_TAKEN', 'Este nome de usuário já está em uso.', {
          fields: { username: 'Este nome de usuário já está em uso' },
        })
      }
      if (others.some((item) => item.email === email)) {
        fail(409, 'EMAIL_TAKEN', 'Já existe uma conta com este e-mail.', {
          fields: { email: 'Este e-mail já está cadastrado' },
        })
      }

      Object.assign(user, { ...input, email })
      commit()
      return HttpResponse.json(toProfile(user))
    }),
  ),

  http.put(
    apiPath('/profile/avatar'),
    withNetwork(async ({ request }) => {
      const user = requireUser(request)
      const input = await parseBody(request, updateAvatarInputSchema)

      if (input.dataUrl.length > MAX_AVATAR_LENGTH) {
        fail(422, 'VALIDATION_ERROR', 'A imagem do avatar é grande demais.', { fields: { avatar: 'Imagem grande demais' } })
      }

      user.avatarUrl = input.dataUrl
      commit()
      return HttpResponse.json(toProfile(user))
    }),
  ),

  http.delete(
    apiPath('/profile/avatar'),
    withNetwork(({ request }) => {
      const user = requireUser(request)
      user.avatarUrl = null
      commit()
      return HttpResponse.json(toProfile(user))
    }),
  ),

  http.put(
    apiPath('/profile/password'),
    withNetwork(async ({ request }) => {
      const user = requireUser(request)
      const input = await parseBody(request, changePasswordInputSchema)

      if ((await hashPassword(input.currentPassword, user.passwordSalt)) !== user.passwordHash) {
        fail(422, 'INVALID_CURRENT_PASSWORD', 'A senha atual não confere.', {
          fields: { currentPassword: 'A senha atual não confere' },
        })
      }

      user.passwordSalt = createSalt()
      user.passwordHash = await hashPassword(input.newPassword, user.passwordSalt)
      commit()
      return new HttpResponse(null, { status: 204 })
    }),
  ),

  http.get(
    apiPath('/wallets'),
    withNetwork(({ request }) => HttpResponse.json(walletsOf(requireUser(request).id))),
  ),

  http.post(
    apiPath('/wallets'),
    withNetwork(async ({ request }) => {
      const user = requireUser(request)
      const { slot, ...input } = await parseBody(request, createWalletInputSchema)
      const wallets = walletsOf(user.id)

      if (wallets[slot]) {
        fail(409, 'SLOT_TAKEN', 'Já existe uma carteira cadastrada nesta posição.')
      }

      const wallet: Wallet = { ...input, id: nextId('wal'), slot, updatedAt: new Date().toISOString() }
      wallets[slot] = wallet
      commit()
      return HttpResponse.json(wallet, { status: 201 })
    }),
  ),

  http.put(
    apiPath('/wallets/:walletId'),
    withNetwork(async ({ request, params }) => {
      const user = requireUser(request)
      const current = requireWallet(user.id, String(params.walletId))
      const input = await parseBody(request, walletInputSchema)
      const wallet: Wallet = { ...current, ...input, updatedAt: new Date().toISOString() }

      walletsOf(user.id)[current.slot] = wallet
      commit()
      return HttpResponse.json(wallet)
    }),
  ),

  http.post(
    apiPath('/wallets/:walletId/connection'),
    withNetwork(async ({ request, params }) => {
      const user = requireUser(request)
      const wallet = requireWallet(user.id, String(params.walletId))
      const { network } = await parseBody(request, z.object({ network: paymentNetworkSchema }))

      if (getScenario().walletRejected) {
        fail(403, 'WALLET_REJECTED', 'A carteira recusou o pedido de conexão.')
      }

      const connection = { walletId: wallet.id, status: 'connected' as const, network }
      db().walletConnections[user.id] = connection
      commit()
      return HttpResponse.json(connection)
    }),
  ),

  http.delete(
    apiPath('/wallets/:walletId/connection'),
    withNetwork(({ request, params }) => {
      const user = requireUser(request)
      const wallet = requireWallet(user.id, String(params.walletId))
      const current = db().walletConnections[user.id]

      db().walletConnections[user.id] = null
      commit()
      return HttpResponse.json({ walletId: wallet.id, status: 'disconnected', network: current?.network ?? 'ethereum' })
    }),
  ),
]
