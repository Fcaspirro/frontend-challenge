import type { NftDetail, NftSummary, NftUpdatedEvent } from '@/api/contracts'
import { commit, findNft, nextId } from '../db/database'
import { fail } from '../http'
import { publish } from '../realtime/server'

export function toSummary(nft: NftDetail): NftSummary {
  return {
    id: nft.id,
    name: nft.name,
    tokenId: nft.tokenId,
    category: nft.category,
    collectionName: nft.collectionName,
    chain: nft.chain,
    price: nft.price,
    previousPrice: nft.previousPrice,
    image: nft.image,
    badge: nft.badge,
    available: nft.available,
    listedAt: nft.listedAt,
    version: nft.version,
  }
}

export function requireNft(id: string): NftDetail {
  return findNft(id) ?? fail(404, 'NOT_FOUND', 'NFT não encontrado.')
}

export function buildNftEvent(nft: NftDetail, previousPrice: string | null): NftUpdatedEvent {
  return {
    id: nextId('evt'),
    type: 'nft.updated',
    resource: { type: 'nft', id: nft.id },
    version: nft.version,
    occurredAt: new Date().toISOString(),
    data: {
      price: nft.price,
      previousPrice,
      available: nft.available,
      editions: nft.editions.map((edition) => ({ id: edition.id, available: edition.available })),
    },
  }
}

interface NftChange {
  price?: string
  editions?: Array<{ id: string; available: number }>
}

export function updateNft(id: string, change: NftChange): NftDetail {
  const nft = requireNft(id)
  const previousPrice = change.price && change.price !== nft.price ? nft.price : null

  if (change.price) {
    nft.price = change.price
  }

  for (const editionChange of change.editions ?? []) {
    const edition = nft.editions.find((item) => item.id === editionChange.id)
    if (edition) edition.available = Math.max(0, editionChange.available)
  }

  nft.available = nft.editions.reduce((total, edition) => total + edition.available, 0)
  nft.version += 1
  commit()
  publish(buildNftEvent(nft, previousPrice))

  return nft
}
