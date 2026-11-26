import type { QueryClient } from '@tanstack/react-query'
import type {
  Cart,
  NftDetail,
  NftSummary,
  NftUpdatedEvent,
  Order,
  OrderUpdatedEvent,
} from '@/api/contracts'
import { queryKeys, type CacheScope } from '@/api/query-keys'

type Versioned = Pick<NftSummary, 'id' | 'version' | 'price' | 'available'>

function patchNft<T extends Versioned>(item: T, event: NftUpdatedEvent): T {
  if (item.id !== event.resource.id || item.version >= event.version) return item
  return { ...item, price: event.data.price, available: event.data.available, version: event.version }
}

function patchDetail(detail: NftDetail, event: NftUpdatedEvent): NftDetail {
  const patched = patchNft(detail, event)
  if (patched === detail) return detail

  return {
    ...patched,
    editions: patched.editions.map((edition) => {
      const change = event.data.editions.find((item) => item.id === edition.id)
      return change ? { ...edition, available: change.available } : edition
    }),
  }
}

function patchShape(data: unknown, event: NftUpdatedEvent): unknown {
  if (!data || typeof data !== 'object') return data

  if ('editions' in data) return patchDetail(data as NftDetail, event)

  if ('slides' in data && 'spotlight' in data) {
    const featured = data as { slides: NftSummary[]; spotlight: NftSummary }
    return {
      ...featured,
      slides: featured.slides.map((item) => patchNft(item, event)),
      spotlight: patchNft(featured.spotlight, event),
    }
  }

  if ('items' in data && Array.isArray(data.items) && !('summary' in data)) {
    return { ...data, items: (data.items as NftSummary[]).map((item) => patchNft(item, event)) }
  }

  return data
}

export interface NftChangeImpact {
  inCart: CartLineInfo | null
}

interface CartLineInfo {
  name: string
  previousPrice: string
}

export function applyNftUpdate(queryClient: QueryClient, scope: CacheScope, event: NftUpdatedEvent): NftChangeImpact {
  queryClient.setQueriesData({ queryKey: queryKeys.nfts }, (data: unknown) => patchShape(data, event))
  queryClient.setQueryData(queryKeys.favorites(scope), (data: unknown) => patchShape(data, event))

  const cart = queryClient.getQueryData<Cart>(queryKeys.cart(scope))
  const line = cart?.items.find((item) => item.nftId === event.resource.id)

  if (!line) return { inCart: null }

  void queryClient.invalidateQueries({ queryKey: queryKeys.cart(scope) })
  return { inCart: { name: line.name, previousPrice: line.unitPrice } }
}

export function applyOrderUpdate(queryClient: QueryClient, scope: CacheScope, event: OrderUpdatedEvent): Order | undefined {
  const key = queryKeys.order(scope, event.resource.id)
  if (!queryClient.getQueryData(key)) {
    void queryClient.invalidateQueries({ queryKey: key })
    return undefined
  }

  const updated = queryClient.setQueryData<Order>(key, (order) => {
    if (!order || order.version >= event.version) return order
    return {
      ...order,
      status: event.data.status,
      transaction: event.data.transaction,
      declineReason: event.data.declineReason,
      version: event.version,
      updatedAt: event.occurredAt,
    }
  })

  if (event.data.status === 'confirmed') {
    void queryClient.invalidateQueries({ queryKey: queryKeys.cart(scope) })
    void queryClient.invalidateQueries({ queryKey: queryKeys.nfts })
  }

  return updated
}

export function reconcileAfterReconnect(queryClient: QueryClient, scope: CacheScope) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.nfts })
  void queryClient.invalidateQueries({ queryKey: queryKeys.scope(scope) })
}

export function reconcilePendingOrders(queryClient: QueryClient, scope: CacheScope) {
  void queryClient.invalidateQueries({
    queryKey: queryKeys.orders(scope),
    predicate: (query) => (query.state.data as Order | undefined)?.status === 'pending',
  })
}
