import type { CategoryId, ChainId, Edition, NftDetail, Review } from '@/api/contracts'

type Artwork = 'emerald-ape' | 'sage-nomad' | 'ivory-baron' | 'golden-beat'

interface Family {
  artwork: Artwork
  collectionName: string
  attributes: string[]
  alt: string
}

const FAMILIES: Record<Artwork, Family> = {
  'emerald-ape': {
    artwork: 'emerald-ape',
    collectionName: 'Kurio Apes',
    attributes: ['Óculos', 'Esmeralda', 'Raro'],
    alt: 'Macaco ilustrado com óculos redondos e jaqueta college verde',
  },
  'sage-nomad': {
    artwork: 'sage-nomad',
    collectionName: 'Nomad Club',
    attributes: ['Chapéu', 'Moletom lilás', 'Sereno'],
    alt: 'Gorila ilustrado com chapéu verde e moletom lilás',
  },
  'ivory-baron': {
    artwork: 'ivory-baron',
    collectionName: 'Baron Society',
    attributes: ['Terno marfim', 'Gola alta', 'Elegante'],
    alt: 'Gorila ilustrado de terno marfim e blusa de gola alta verde',
  },
  'golden-beat': {
    artwork: 'golden-beat',
    collectionName: 'Golden Frequencies',
    attributes: ['Fones de ouvido', 'Pelagem dourada', 'Musical'],
    alt: 'Orangotango ilustrado com fones de ouvido verdes',
  },
}

interface Seed {
  name: string
  number: number
  artwork: Artwork
  category: CategoryId
  chain: ChainId
  price: string
  previousPrice?: string
  badge?: 'rare' | 'new'
  daysAgo: number
  soldOutSingle?: boolean
}

const SEEDS: Seed[] = [
  { name: 'Emerald Ape', number: 42, artwork: 'emerald-ape', category: 'digital-art', chain: 'ethereum', price: '1.19', badge: 'rare', daysAgo: 1 },
  { name: 'Sage Nomad', number: 89, artwork: 'sage-nomad', category: 'digital-art', chain: 'ethereum', price: '1.69', daysAgo: 2 },
  { name: 'Neon Vessel', number: 552, artwork: 'ivory-baron', category: 'digital-art', chain: 'ethereum', price: '1.99', previousPrice: '2.29', daysAgo: 3 },
  { name: 'Cosmic Bloom', number: 118, artwork: 'sage-nomad', category: 'generative', chain: 'polygon', price: '1.29', daysAgo: 4 },
  { name: 'Violet Nomad', number: 314, artwork: 'sage-nomad', category: 'photography', chain: 'ethereum', price: '1.39', daysAgo: 5 },
  { name: 'Ivory Baron', number: 88, artwork: 'ivory-baron', category: 'collectibles', chain: 'ethereum', price: '1.79', daysAgo: 6 },
  { name: 'Golden Beat', number: 207, artwork: 'golden-beat', category: 'music', chain: 'solana', price: '0.99', daysAgo: 7 },
  { name: 'Golden Frequency', number: 71, artwork: 'golden-beat', category: 'music', chain: 'polygon', price: '0.59', daysAgo: 8 },
  { name: 'Golden Signal', number: 160, artwork: 'golden-beat', category: 'music', chain: 'ethereum', price: '0.39', daysAgo: 9 },
  { name: 'Jade Monarch', number: 12, artwork: 'emerald-ape', category: '3d-art', chain: 'ethereum', price: '4.80', badge: 'rare', daysAgo: 10, soldOutSingle: true },
  { name: 'Moss Wanderer', number: 233, artwork: 'sage-nomad', category: '3d-art', chain: 'polygon', price: '0.75', daysAgo: 11 },
  { name: 'Velvet Regent', number: 401, artwork: 'ivory-baron', category: 'photography', chain: 'solana', price: '2.45', daysAgo: 12 },
  { name: 'Amber Pulse', number: 19, artwork: 'golden-beat', category: 'generative', chain: 'ethereum', price: '0.88', daysAgo: 13 },
  { name: 'Forest Pilot', number: 77, artwork: 'emerald-ape', category: 'games', chain: 'polygon', price: '0.42', daysAgo: 14 },
  { name: 'Lilac Drifter', number: 145, artwork: 'sage-nomad', category: 'games', chain: 'solana', price: '0.23', daysAgo: 15 },
  { name: 'Marble Count', number: 610, artwork: 'ivory-baron', category: 'subscriptions', chain: 'ethereum', price: '3.10', daysAgo: 16 },
  { name: 'Honey Rhythm', number: 302, artwork: 'golden-beat', category: 'subscriptions', chain: 'polygon', price: '0.65', daysAgo: 17 },
  { name: 'Canopy King', number: 5, artwork: 'emerald-ape', category: 'utility', chain: 'ethereum', price: '12.30', badge: 'rare', daysAgo: 18 },
  { name: 'Dusk Pilgrim', number: 266, artwork: 'sage-nomad', category: 'utility', chain: 'polygon', price: '0.02', daysAgo: 19 },
  { name: 'Pearl Envoy', number: 333, artwork: 'ivory-baron', category: 'digital-art', chain: 'polygon', price: '2.05', daysAgo: 20 },
  { name: 'Saffron Echo', number: 58, artwork: 'golden-beat', category: 'photography', chain: 'solana', price: '0.51', daysAgo: 21 },
  { name: 'Verdant Scholar', number: 120, artwork: 'emerald-ape', category: 'collectibles', chain: 'solana', price: '2.70', daysAgo: 22 },
  { name: 'Orchid Ranger', number: 199, artwork: 'sage-nomad', category: 'collectibles', chain: 'ethereum', price: '1.05', daysAgo: 23 },
  { name: 'Granite Duke', number: 44, artwork: 'ivory-baron', category: '3d-art', chain: 'ethereum', price: '5.60', daysAgo: 24 },
  { name: 'Citrus Wave', number: 411, artwork: 'golden-beat', category: 'digital-art', chain: 'ethereum', price: '0.33', daysAgo: 25 },
  { name: 'Clover Captain', number: 90, artwork: 'emerald-ape', category: 'generative', chain: 'ethereum', price: '1.48', daysAgo: 26 },
  { name: 'Plum Voyager', number: 271, artwork: 'sage-nomad', category: 'music', chain: 'ethereum', price: '0.97', daysAgo: 27 },
  { name: 'Onyx Patron', number: 7, artwork: 'ivory-baron', category: 'games', chain: 'ethereum', price: '6.90', badge: 'rare', daysAgo: 28 },
  { name: 'Brass Melody', number: 154, artwork: 'golden-beat', category: '3d-art', chain: 'solana', price: '0.71', daysAgo: 29 },
  { name: 'Fern Guardian', number: 63, artwork: 'emerald-ape', category: 'photography', chain: 'polygon', price: '0.84', daysAgo: 30 },
  { name: 'Iris Nomad', number: 380, artwork: 'sage-nomad', category: 'digital-art', chain: 'solana', price: '1.12', daysAgo: 31 },
  { name: 'Chalk Viscount', number: 215, artwork: 'ivory-baron', category: 'utility', chain: 'solana', price: '3.35', daysAgo: 32 },
  { name: 'Topaz Groove', number: 99, artwork: 'golden-beat', category: 'collectibles', chain: 'ethereum', price: '1.36', daysAgo: 33 },
  { name: 'Mint Raider', number: 348, artwork: 'emerald-ape', category: 'subscriptions', chain: 'solana', price: '0.68', daysAgo: 34 },
  { name: 'Heather Sage', number: 27, artwork: 'sage-nomad', category: 'generative', chain: 'ethereum', price: '2.15', daysAgo: 35 },
  { name: 'Silk Marquis', number: 502, artwork: 'ivory-baron', category: 'music', chain: 'polygon', price: '1.58', daysAgo: 36 },
]

const REVIEW_AUTHORS = ['Marina Duarte', 'Lucas Prado', 'Helena Sato', 'Rafael Nunes', 'Bia Moraes']
const REVIEW_COMMENTS = [
  'A arte é ainda mais bonita em alta resolução. A entrega na carteira foi imediata.',
  'Gostei muito da procedência registrada. Dá segurança para revender depois.',
  'Os detalhes dos atributos são caprichados. Virou a peça central da minha coleção.',
  'Comprei a edição aberta e já estou de olho na 1/10. Recomendo.',
  'Processo simples e transparente. A taxa de rede veio exatamente como estimada.',
]

const REFERENCE_DATE = Date.UTC(2026, 6, 29, 12)
const DAY = 24 * 60 * 60 * 1000

function pad(value: number, size: number) {
  return value.toString().padStart(size, '0')
}

function slugify(name: string, number: number) {
  return `${name.toLowerCase().replace(/\s+/g, '-')}-${pad(number, 3)}`
}

function buildEditions(seed: Seed, index: number): Edition[] {
  return [
    { id: '1-1', label: '1/1', supply: 1, available: seed.soldOutSingle ? 0 : 1, maxPerOrder: 1 },
    { id: '1-10', label: '1/10', supply: 10, available: 3 + (index % 6), maxPerOrder: 10 },
    { id: '1-50', label: '1/50', supply: 50, available: 12 + (index % 30), maxPerOrder: 20 },
    { id: 'open', label: 'Aberta', supply: null, available: 99, maxPerOrder: 25 },
  ]
}

function buildReviews(seed: Seed, index: number): Review[] {
  const amount = 2 + (index % 4)

  return Array.from({ length: amount }, (_, reviewIndex) => ({
    id: `${slugify(seed.name, seed.number)}-review-${reviewIndex + 1}`,
    author: REVIEW_AUTHORS[(index + reviewIndex) % REVIEW_AUTHORS.length] ?? 'Colecionador',
    rating: reviewIndex === 0 ? 5 : 4 + ((index + reviewIndex) % 2),
    comment: REVIEW_COMMENTS[(index + reviewIndex) % REVIEW_COMMENTS.length] ?? '',
    createdAt: new Date(REFERENCE_DATE - (reviewIndex + 1) * 3 * DAY).toISOString(),
  }))
}

function buildNft(seed: Seed, index: number): NftDetail {
  const family = FAMILIES[seed.artwork]
  const tokenId = `#${pad(seed.number, 4)}`
  const name = `${seed.name} #${pad(seed.number, 3)}`
  const editions = buildEditions(seed, index)
  const reviews = buildReviews(seed, index)
  const image = { src: `/images/nfts/${family.artwork}.webp`, alt: `${name}. ${family.alt}` }

  return {
    id: slugify(seed.name, seed.number),
    name,
    tokenId,
    category: seed.category,
    collectionName: family.collectionName,
    chain: seed.chain,
    price: seed.price,
    previousPrice: seed.previousPrice ?? null,
    image,
    badge: seed.badge ?? (seed.daysAgo <= 3 ? 'new' : null),
    available: editions.reduce((total, edition) => total + edition.available, 0),
    listedAt: new Date(REFERENCE_DATE - seed.daysAgo * DAY).toISOString(),
    version: 1,
    summary: `Um colecionável digital finalizado à mão da coleção ${family.collectionName}, verificado na rede, com arte desbloqueável e acesso para colecionadores.`,
    description: [
      `${name} é uma obra digital finalizada à mão da coleção ${family.collectionName}. Cada atributo fica armazenado nos metadados do token e verificado na rede.`,
      'A propriedade inclui a arte em alta resolução, lançamentos exclusivos para colecionadores e um registro permanente de procedência registrada na rede. O criador recebe 5% de direitos autorais nas vendas secundárias, apoiando novos trabalhos e lançamentos da comunidade.',
    ],
    gallery: Array.from({ length: 4 }, (_, position) => ({
      src: image.src,
      alt: `${name}, imagem ${position + 1} de 4`,
    })),
    editions,
    attributes: family.attributes,
    rating: reviews.reduce((total, review) => total + review.rating, 0) / reviews.length,
    reviews,
    contract: {
      address: `0x7A42${pad(seed.number, 4)}C9e1B3f5D7a9F0b2E4c6A8d0E2f419E8`.slice(0, 42),
      standard: 'ERC-721',
      royaltiesPercent: 5,
      storage: 'IPFS',
    },
  }
}

export const NFT_FIXTURES: NftDetail[] = SEEDS.map(buildNft)

export const HERO_SLIDE_IDS = ['emerald-ape-042', 'ivory-baron-088', 'golden-beat-207']
export const SPOTLIGHT_ID = 'sage-nomad-089'
