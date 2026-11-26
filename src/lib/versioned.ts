import { replaceEqualDeep } from '@tanstack/react-query'

interface Versioned {
  version: number
}

export function keepNewestVersion<T>(previous: unknown, next: T): T {
  const current = previous as Versioned | undefined
  const incoming = next as Versioned | undefined

  if (current && incoming && current.version > incoming.version) return previous as T
  return replaceEqualDeep(previous, next)
}
