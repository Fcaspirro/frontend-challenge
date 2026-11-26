import type { RealtimeEvent } from '@/api/contracts'

export interface EventGate {
  accept: (event: RealtimeEvent) => boolean
  reset: () => void
}

export function createEventGate(memory = 500): EventGate {
  const seenIds = new Set<string>()
  const versions = new Map<string, number>()

  return {
    accept(event) {
      if (seenIds.has(event.id)) return false

      seenIds.add(event.id)
      if (seenIds.size > memory) {
        const oldest = seenIds.values().next().value
        if (oldest !== undefined) seenIds.delete(oldest)
      }

      const resourceKey = `${event.resource.type}:${event.resource.id}`
      const latest = versions.get(resourceKey) ?? -1
      if (event.version <= latest) return false

      versions.set(resourceKey, event.version)
      return true
    },
    reset() {
      seenIds.clear()
      versions.clear()
    },
  }
}
