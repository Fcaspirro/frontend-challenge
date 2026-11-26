import { io, WebSocket as WebSocketTransport, type Socket } from 'socket.io-client'
import { env } from '@/lib/env'

class LateBoundWebSocket extends WebSocketTransport {
  override createSocket(uri: string, protocols: string | string[] | undefined) {
    return protocols ? new globalThis.WebSocket(uri, protocols) : new globalThis.WebSocket(uri)
  }
}

export function createRealtimeSocket(): Socket {
  return io(env.realtimeUrl, {
    autoConnect: false,
    transports: [LateBoundWebSocket],
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  })
}
