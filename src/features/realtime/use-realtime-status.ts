import { useContext } from 'react'
import { RealtimeContext } from './realtime-context'

export function useRealtimeStatus() {
  const context = useContext(RealtimeContext)
  if (!context) throw new Error('useRealtimeStatus must be used inside RealtimeProvider')
  return context
}
