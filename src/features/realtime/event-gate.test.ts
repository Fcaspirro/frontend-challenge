import { describe, expect, it } from 'vitest'
import type { NftUpdatedEvent } from '@/api/contracts'
import { createEventGate } from './event-gate'

function nftEvent(id: string, version: number): NftUpdatedEvent {
  return {
    id,
    type: 'nft.updated',
    resource: { type: 'nft', id: 'emerald-ape-042' },
    version,
    occurredAt: '2026-07-29T12:00:00.000Z',
    data: { price: '1.19', previousPrice: null, available: 10, editions: [] },
  }
}

describe('event gate', () => {
  it('ignores duplicated events', () => {
    const gate = createEventGate()
    expect(gate.accept(nftEvent('evt_1', 2))).toBe(true)
    expect(gate.accept(nftEvent('evt_1', 2))).toBe(false)
  })

  it('ignores events older than the latest applied version', () => {
    const gate = createEventGate()
    expect(gate.accept(nftEvent('evt_2', 3))).toBe(true)
    expect(gate.accept(nftEvent('evt_3', 2))).toBe(false)
    expect(gate.accept(nftEvent('evt_4', 3))).toBe(false)
    expect(gate.accept(nftEvent('evt_5', 4))).toBe(true)
  })

  it('forgets everything after a reset', () => {
    const gate = createEventGate()
    gate.accept(nftEvent('evt_6', 5))
    gate.reset()
    expect(gate.accept(nftEvent('evt_6', 5))).toBe(true)
  })
})
