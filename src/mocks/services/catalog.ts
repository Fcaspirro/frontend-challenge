import {
  CATEGORY_IDS,
  CHAIN_IDS,
  type CatalogPage,
  type CatalogQuery,
  type NftDetail,
} from '@/api/contracts'
import { compareEth } from '@/lib/eth'
import { db } from '../db/database'
import { toSummary } from './nfts'

export const CATALOG_PAGE_SIZE = 9
const NEW_RELEASES_COUNT = 12

type Filter = (nft: NftDetail) => boolean

function normalize(value: string) {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

function buildFilters(query: CatalogQuery, newIds: Set<string>) {
  const term = query.q ? normalize(query.q) : ''

  return {
    q: ((nft) =>
      !term ||
      normalize(`${nft.name} ${nft.collectionName} ${nft.tokenId}`).includes(term)) as Filter,
    tab: ((nft) => {
      if (query.tab === 'new') return newIds.has(nft.id)
      if (query.tab === 'trending') return nft.badge === 'rare' || nft.reviews.length >= 4
      return true
    }) as Filter,
    categories: ((nft) =>
      !query.categories?.length || query.categories.includes(nft.category)) as Filter,
    chains: ((nft) => !query.chains?.length || query.chains.includes(nft.chain)) as Filter,
    price: ((nft) =>
      (!query.minPrice || compareEth(nft.price, query.minPrice) >= 0) &&
      (!query.maxPrice || compareEth(nft.price, query.maxPrice) <= 0)) as Filter,
  }
}

function applyFilters(nfts: NftDetail[], filters: Filter[]) {
  return nfts.filter((nft) => filters.every((filter) => filter(nft)))
}

function sortNfts(nfts: NftDetail[], sort: CatalogQuery['sort']) {
  const sorted = [...nfts]

  switch (sort) {
    case 'price-asc':
      return sorted.sort((a, b) => compareEth(a.price, b.price) || a.name.localeCompare(b.name))
    case 'price-desc':
      return sorted.sort((a, b) => compareEth(b.price, a.price) || a.name.localeCompare(b.name))
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name))
    default:
      return sorted.sort((a, b) => b.listedAt.localeCompare(a.listedAt) || a.name.localeCompare(b.name))
  }
}

function priceBounds(nfts: NftDetail[]) {
  const prices = nfts.map((nft) => nft.price).sort(compareEth)
  return { min: prices[0] ?? '0', max: prices.at(-1) ?? '0' }
}

export function queryCatalog(query: CatalogQuery, empty: boolean): CatalogPage {
  const all = empty ? [] : db().nfts
  const newIds = new Set(sortNfts(all, 'recent').slice(0, NEW_RELEASES_COUNT).map((nft) => nft.id))
  const filters = buildFilters(query, newIds)

  const matches = sortNfts(
    applyFilters(all, [filters.q, filters.tab, filters.categories, filters.chains, filters.price]),
    query.sort,
  )
  const withoutCategories = applyFilters(all, [filters.q, filters.tab, filters.chains, filters.price])
  const withoutChains = applyFilters(all, [filters.q, filters.tab, filters.categories, filters.price])

  const total = matches.length
  const totalPages = Math.ceil(total / CATALOG_PAGE_SIZE)
  const page = Math.min(Math.max(query.page ?? 1, 1), Math.max(totalPages, 1))
  const start = (page - 1) * CATALOG_PAGE_SIZE

  return {
    items: matches.slice(start, start + CATALOG_PAGE_SIZE).map(toSummary),
    page,
    pageSize: CATALOG_PAGE_SIZE,
    total,
    totalPages,
    facets: {
      categories: CATEGORY_IDS.map((id) => ({
        id,
        count: withoutCategories.filter((nft) => nft.category === id).length,
      })),
      chains: CHAIN_IDS.map((id) => ({
        id,
        count: withoutChains.filter((nft) => nft.chain === id).length,
      })),
      priceRange: priceBounds(all),
    },
  }
}
