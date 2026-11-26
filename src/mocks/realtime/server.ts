import { toSocketIo } from '@mswjs/socket.io-binding'
import { ws } from 'msw'
import { REALTIME_EVENTS, type RealtimeEvent } from '@/api/contracts'
import { env } from '@/lib/env'
import { db } from '../db/database'

type SocketIoConnection = ReturnType<typeof toSocketIo>

interface Subscriber {
  io: SocketIoConnection
  close: () => void
  userId: string | null
}

const HEARTBEAT_MS = 20_000
const EVENT_LOG_LIMIT = 50

const subscribers = new Set<Subscriber>()
let unavailableUntil = 0

export const realtime = ws.link(env.realtimeUrl)

export const realtimeHandler = realtime.addEventListener('connection', (connection) => {
  if (Date.now() < unavailableUntil) {
    connection.client.close()
    return
  }

  const io = toSocketIo(connection)
  const heartbeat = setInterval(() => connection.client.send('2'), HEARTBEAT_MS)
  const subscriber: Subscriber = { io, close: () => connection.client.close(), userId: null }
  subscribers.add(subscriber)

  io.client.on(REALTIME_EVENTS.subscribe, (_event, payload: { token?: string | null }) => {
    const session = db().sessions.find((item) => item.token === payload.token)
    subscriber.userId = session && session.expiresAt > Date.now() ? session.userId : null
    io.client.emit(REALTIME_EVENTS.subscribed, { authenticated: subscriber.userId !== null })
  })

  connection.client.addEventListener('close', () => {
    clearInterval(heartbeat)
    subscribers.delete(subscriber)
  })
})

function remember(event: RealtimeEvent) {
  const store = db()
  store.events = [...store.events, event].slice(-EVENT_LOG_LIMIT)
}

export function deliver(event: RealtimeEvent) {
  for (const subscriber of subscribers) {
    if (event.type === 'order.updated' && subscriber.userId !== event.userId) continue
    subscriber.io.client.emit(event.type, event)
  }
}

export function publish(event: RealtimeEvent) {
  remember(event)
  deliver(event)
}

export function dropConnections(unavailableForMs: number) {
  unavailableUntil = Date.now() + unavailableForMs
  for (const subscriber of [...subscribers]) {
    subscriber.close()
  }
}

export function connectedSubscribers() {
  return subscribers.size
}
