import type { Session, User } from '@/api/contracts'
import { commit, db, findUser, type StoredUser } from '../db/database'
import { fail } from '../http'
import { SESSION_TTL_MS } from '../scenarios'

export const GUEST_HEADER = 'x-guest-id'

export function toUser(user: StoredUser): User {
  return {
    id: user.id,
    displayName: user.displayName,
    username: user.username,
    email: user.email,
    avatarUrl: user.avatarUrl,
  }
}

function readToken(request: Request): string | null {
  const header = request.headers.get('authorization')
  return header?.startsWith('Bearer ') ? header.slice('Bearer '.length) : null
}

export function createSession(userId: string): Session {
  const user = findUser(userId) ?? fail(404, 'NOT_FOUND', 'Usuário não encontrado.')
  const session = {
    token: `tok_${crypto.randomUUID()}`,
    userId,
    expiresAt: Date.now() + SESSION_TTL_MS,
  }

  db().sessions.push(session)
  commit()

  return { token: session.token, expiresAt: new Date(session.expiresAt).toISOString(), user: toUser(user) }
}

export function revokeSession(request: Request) {
  const token = readToken(request)
  const store = db()
  store.sessions = store.sessions.filter((session) => session.token !== token)
  commit()
}

export function expireSessions(userId?: string) {
  for (const session of db().sessions) {
    if (!userId || session.userId === userId) session.expiresAt = Date.now() - 1
  }
  commit()
}

export function optionalUser(request: Request): StoredUser | null {
  const token = readToken(request)
  if (!token) return null

  const session = db().sessions.find((item) => item.token === token)
  if (!session) fail(401, 'UNAUTHENTICATED', 'Sua sessão não é válida. Entre novamente.')
  if (session.expiresAt <= Date.now()) fail(401, 'SESSION_EXPIRED', 'Sua sessão expirou. Entre novamente para continuar.')

  return findUser(session.userId) ?? fail(401, 'UNAUTHENTICATED', 'Sua sessão não é válida. Entre novamente.')
}

export function requireUser(request: Request): StoredUser {
  return optionalUser(request) ?? fail(401, 'UNAUTHENTICATED', 'Entre na sua conta para continuar.')
}

export function readSession(request: Request) {
  const user = requireUser(request)
  const token = readToken(request)
  const session = db().sessions.find((item) => item.token === token)

  return {
    user: toUser(user),
    expiresAt: new Date(session?.expiresAt ?? Date.now()).toISOString(),
  }
}

export function guestId(request: Request): string | null {
  const value = request.headers.get(GUEST_HEADER)
  return value && /^[\w-]{8,64}$/.test(value) ? value : null
}
