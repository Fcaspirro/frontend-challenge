import { http, HttpResponse } from 'msw'
import { z } from 'zod'
import { ethAmountSchema, type NftUpdatedEvent } from '@/api/contracts'
import { getScenarioId, setScenario } from '../config'
import { db, initDatabase, nextId, resetDatabase } from '../db/database'
import { fail, parseBody } from '../http'
import { connectedSubscribers, deliver, dropConnections } from '../realtime/server'
import { SCENARIO_IDS, SCENARIOS } from '../scenarios'
import { expireSessions } from '../services/auth'
import { updateNft } from '../services/nfts'

export const MOCK_CONTROL_PREFIX = '/__mock'

function controlPath(path: string) {
  return `*${MOCK_CONTROL_PREFIX}${path}`
}

const nftChangeSchema = z.object({
  price: ethAmountSchema.optional(),
  editionId: z.string().optional(),
  available: z.number().int().nonnegative().optional(),
})

function lastNftEvent(): NftUpdatedEvent {
  const event = db()
    .events.filter((item): item is NftUpdatedEvent => item.type === 'nft.updated')
    .at(-1)

  return event ?? fail(404, 'NOT_FOUND', 'Nenhum evento de NFT foi emitido ainda.')
}

export const controlHandlers = [
  http.get(controlPath('/state'), async () => {
    await initDatabase()
    return HttpResponse.json({
      scenario: getScenarioId(),
      scenarios: SCENARIO_IDS.map((id) => ({ id, ...SCENARIOS[id] })),
      realtimeSubscribers: connectedSubscribers(),
      lastEvent: db().events.at(-1) ?? null,
    })
  }),

  http.put(controlPath('/scenario'), async ({ request }) => {
    await initDatabase()
    const { scenario } = await parseBody(request, z.object({ scenario: z.enum(SCENARIO_IDS) }))
    setScenario(scenario)
    return HttpResponse.json({ scenario })
  }),

  http.post(controlPath('/reset'), async () => {
    await resetDatabase()
    setScenario('default')
    return new HttpResponse(null, { status: 204 })
  }),

  http.post(controlPath('/session/expire'), async () => {
    await initDatabase()
    expireSessions()
    return new HttpResponse(null, { status: 204 })
  }),

  http.post(controlPath('/nfts/:nftId'), async ({ request, params }) => {
    await initDatabase()
    const change = await parseBody(request, nftChangeSchema)
    const editions =
      change.editionId && change.available !== undefined
        ? [{ id: change.editionId, available: change.available }]
        : undefined

    const nft = updateNft(String(params.nftId), { price: change.price, editions })
    return HttpResponse.json({ id: nft.id, version: nft.version, price: nft.price, available: nft.available })
  }),

  http.post(controlPath('/events/duplicate'), async () => {
    await initDatabase()
    const event = lastNftEvent()
    deliver(event)
    return HttpResponse.json(event)
  }),

  http.post(controlPath('/events/stale'), async () => {
    await initDatabase()
    const latest = lastNftEvent()
    const stale: NftUpdatedEvent = {
      ...latest,
      id: nextId('evt'),
      version: Math.max(latest.version - 1, 0),
      data: { ...latest.data, price: latest.data.previousPrice ?? '0.01' },
    }
    deliver(stale)
    return HttpResponse.json(stale)
  }),

  http.post(controlPath('/realtime/drop'), async ({ request }) => {
    await initDatabase()
    const { durationMs } = await parseBody(request, z.object({ durationMs: z.number().int().min(0).max(60_000) }))
    dropConnections(durationMs)
    return new HttpResponse(null, { status: 204 })
  }),
]
