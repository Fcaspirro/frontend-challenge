import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import type { Socket } from 'socket.io-client'
import {
  nftUpdatedEventSchema,
  orderUpdatedEventSchema,
  REALTIME_EVENTS,
  type SessionState,
} from '@/api/contracts'
import { queryKeys, type CacheScope } from '@/api/query-keys'
import { sessionQueryOptions } from '@/features/auth/api'
import { getGuestId, getSessionToken } from '@/features/auth/credentials'
import { compareEth, formatEth } from '@/lib/eth'
import { applyNftUpdate, applyOrderUpdate, reconcileAfterReconnect, reconcilePendingOrders } from './cache-updates'
import { createEventGate } from './event-gate'
import { RealtimeContext, type RealtimeStatus } from './realtime-context'

function currentUserId(queryClient: QueryClient) {
  return queryClient.getQueryData<SessionState | null>(queryKeys.session)?.user.id ?? null
}

function currentScope(queryClient: QueryClient): CacheScope {
  const userId = currentUserId(queryClient)
  return userId ? `user:${userId}` : `guest:${getGuestId()}`
}

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [socket, setSocket] = useState<Socket | null>(null)
  const [status, setStatus] = useState<RealtimeStatus>('connecting')

  useEffect(() => {
    let active = true
    void import('./socket').then(({ createRealtimeSocket }) => {
      if (active) setSocket(createRealtimeSocket())
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!socket) return
    const client = socket
    const gate = createEventGate()
    let connectedBefore = false

    function handleConnect() {
      client.emit(REALTIME_EVENTS.subscribe, { token: getSessionToken() })
      setStatus('connected')
    }

    function handleSubscribed() {
      const scope = currentScope(queryClient)
      if (connectedBefore) reconcileAfterReconnect(queryClient, scope)
      else reconcilePendingOrders(queryClient, scope)
      connectedBefore = true
    }

    function handleDisconnect() {
      setStatus('disconnected')
    }

    function handleNftUpdated(payload: unknown) {
      const parsed = nftUpdatedEventSchema.safeParse(payload)
      if (!parsed.success || !gate.accept(parsed.data)) return

      const event = parsed.data
      const { inCart } = applyNftUpdate(queryClient, currentScope(queryClient), event)
      if (!inCart) return

      if (compareEth(inCart.previousPrice, event.data.price) !== 0) {
        toast.info(
          `O preço de ${inCart.name} mudou de ${formatEth(inCart.previousPrice)} para ${formatEth(event.data.price)}. O resumo do carrinho foi atualizado.`,
        )
      } else {
        toast.info(`A disponibilidade de ${inCart.name} mudou. Confira as quantidades no carrinho.`)
      }
    }

    function handleOrderUpdated(payload: unknown) {
      const parsed = orderUpdatedEventSchema.safeParse(payload)
      if (!parsed.success) return

      const event = parsed.data
      if (event.userId !== currentUserId(queryClient) || !gate.accept(event)) return

      applyOrderUpdate(queryClient, currentScope(queryClient), event)

      if (event.data.status === 'confirmed') {
        toast.success('Pagamento confirmado. Seus NFTs já estão na sua carteira.')
      } else if (event.data.status === 'declined') {
        toast.error('Pagamento recusado. Seus itens continuam no carrinho.')
      }
    }

    client.on('connect', handleConnect)
    client.on(REALTIME_EVENTS.subscribed, handleSubscribed)
    client.on('disconnect', handleDisconnect)
    client.on(REALTIME_EVENTS.nftUpdated, handleNftUpdated)
    client.on(REALTIME_EVENTS.orderUpdated, handleOrderUpdated)
    client.connect()

    return () => {
      client.off('connect', handleConnect)
      client.off(REALTIME_EVENTS.subscribed, handleSubscribed)
      client.off('disconnect', handleDisconnect)
      client.off(REALTIME_EVENTS.nftUpdated, handleNftUpdated)
      client.off(REALTIME_EVENTS.orderUpdated, handleOrderUpdated)
      client.disconnect()
    }
  }, [queryClient, socket])

  const { data: session } = useQuery(sessionQueryOptions)
  const userId = session?.user.id ?? null
  const subscribedUser = useRef(userId)

  useEffect(() => {
    if (!socket || subscribedUser.current === userId) return
    subscribedUser.current = userId
    socket.disconnect()
    socket.connect()
  }, [socket, userId])

  const value = useMemo(() => ({ status }), [status])

  return <RealtimeContext value={value}>{children}</RealtimeContext>
}
