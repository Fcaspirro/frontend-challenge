import type { CatalogQuery } from './contracts'

export type CacheScope = `user:${string}` | `guest:${string}`

export const queryKeys = {
  session: ['session'] as const,
  nfts: ['nfts'] as const,
  catalog: (query: CatalogQuery) => ['nfts', 'list', query] as const,
  featured: ['nfts', 'featured'] as const,
  nft: (id: string) => ['nfts', 'detail', id] as const,
  related: (id: string) => ['nfts', 'related', id] as const,
  private: ['private'] as const,
  scope: (scope: CacheScope) => ['private', scope] as const,
  cart: (scope: CacheScope) => ['private', scope, 'cart'] as const,
  favorites: (scope: CacheScope) => ['private', scope, 'favorites'] as const,
  profile: (scope: CacheScope) => ['private', scope, 'profile'] as const,
  wallets: (scope: CacheScope) => ['private', scope, 'wallets'] as const,
  orders: (scope: CacheScope) => ['private', scope, 'orders'] as const,
  order: (scope: CacheScope, orderId: string) => ['private', scope, 'orders', orderId] as const,
}
