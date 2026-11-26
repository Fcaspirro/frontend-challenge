import { createContext } from 'react'

export type RealtimeStatus = 'connecting' | 'connected' | 'disconnected'

export interface RealtimeContextValue {
  status: RealtimeStatus
}

export const RealtimeContext = createContext<RealtimeContextValue | null>(null)
