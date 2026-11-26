import { readStorage, writeStorage } from '@/lib/storage'

const DRAFT_KEY = 'kurio:checkout-draft'

export function readDraft<T>(userId: string): Partial<T> | null {
  const draft = readStorage<{ userId: string; values: Partial<T> } | null>(sessionStorage, DRAFT_KEY, null)
  return draft?.userId === userId ? draft.values : null
}

export function saveDraft<T>(userId: string, values: Partial<T>) {
  writeStorage(sessionStorage, DRAFT_KEY, { userId, values })
}

export function clearDraft() {
  writeStorage(sessionStorage, DRAFT_KEY, null)
}
