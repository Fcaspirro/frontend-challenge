import { readStorage, writeStorage } from '@/lib/storage'

const ATTEMPT_KEY = 'kurio:checkout-attempt'

export interface CheckoutAttempt {
  userId: string
  quoteId: string
  idempotencyKey: string
  orderId: string | null
}

export function readAttempt(userId: string): CheckoutAttempt | null {
  const attempt = readStorage<CheckoutAttempt | null>(localStorage, ATTEMPT_KEY, null)
  return attempt?.userId === userId ? attempt : null
}

export function attemptFor(userId: string, quoteId: string): CheckoutAttempt {
  const current = readAttempt(userId)
  if (current?.quoteId === quoteId) return current

  const attempt = { userId, quoteId, idempotencyKey: crypto.randomUUID(), orderId: null }
  writeStorage(localStorage, ATTEMPT_KEY, attempt)
  return attempt
}

export function saveAttempt(attempt: CheckoutAttempt) {
  writeStorage(localStorage, ATTEMPT_KEY, attempt)
}

export function clearAttempt() {
  writeStorage(localStorage, ATTEMPT_KEY, null)
}
