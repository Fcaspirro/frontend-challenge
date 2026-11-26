import { readStorage, writeStorage } from '@/lib/storage'

const TOKEN_KEY = 'kurio:session-token'
const GUEST_KEY = 'kurio:guest-id'

export function getSessionToken(): string | null {
  return readStorage<string | null>(localStorage, TOKEN_KEY, null)
}

export function setSessionToken(token: string | null) {
  writeStorage(localStorage, TOKEN_KEY, token)
}

export function getGuestId(): string {
  const existing = readStorage<string | null>(localStorage, GUEST_KEY, null)
  if (existing) return existing

  const created = `guest-${crypto.randomUUID()}`
  writeStorage(localStorage, GUEST_KEY, created)
  return created
}
