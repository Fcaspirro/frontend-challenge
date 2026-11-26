import { z } from 'zod'

export const API_VERSION_PREFIX = '/api/v1'

export const ethAmountSchema = z.string().regex(/^\d+(\.\d{1,18})?$/)

export const CATEGORY_IDS = [
  'digital-art',
  'photography',
  'music',
  '3d-art',
  'collectibles',
  'generative',
  'games',
  'subscriptions',
  'utility',
] as const
export const categoryIdSchema = z.enum(CATEGORY_IDS)
export type CategoryId = z.infer<typeof categoryIdSchema>

export const CHAIN_IDS = ['ethereum', 'polygon', 'solana'] as const
export const chainIdSchema = z.enum(CHAIN_IDS)
export type ChainId = z.infer<typeof chainIdSchema>

export const PAYMENT_NETWORK_IDS = ['ethereum', 'polygon', 'base'] as const
export const paymentNetworkSchema = z.enum(PAYMENT_NETWORK_IDS)
export type PaymentNetwork = z.infer<typeof paymentNetworkSchema>

export const WALLET_PROVIDERS = ['metamask', 'walletconnect', 'coinbase'] as const
export const walletProviderSchema = z.enum(WALLET_PROVIDERS)
export type WalletProvider = z.infer<typeof walletProviderSchema>

export const CATALOG_SORTS = ['recent', 'price-asc', 'price-desc', 'name'] as const
export const catalogSortSchema = z.enum(CATALOG_SORTS)
export type CatalogSort = z.infer<typeof catalogSortSchema>

export const CATALOG_TABS = ['all', 'new', 'trending'] as const
export const catalogTabSchema = z.enum(CATALOG_TABS)
export type CatalogTab = z.infer<typeof catalogTabSchema>

export const ERROR_CODES = [
  'VALIDATION_ERROR',
  'INVALID_CREDENTIALS',
  'UNAUTHENTICATED',
  'SESSION_EXPIRED',
  'FORBIDDEN',
  'NOT_FOUND',
  'EMAIL_TAKEN',
  'USERNAME_TAKEN',
  'AVAILABILITY_CONFLICT',
  'EDITION_UNAVAILABLE',
  'QUOTE_OUTDATED',
  'IDEMPOTENCY_CONFLICT',
  'COUPON_INVALID',
  'COUPON_EXPIRED',
  'INVALID_CURRENT_PASSWORD',
  'WALLET_REJECTED',
  'SLOT_TAKEN',
  'SERVICE_UNAVAILABLE',
  'INTERNAL_ERROR',
] as const
export const errorCodeSchema = z.enum(ERROR_CODES)
export type ErrorCode = z.infer<typeof errorCodeSchema>

export const apiErrorBodySchema = z.object({
  error: z.object({
    code: errorCodeSchema,
    message: z.string(),
    fields: z.record(z.string(), z.string()).optional(),
    details: z.unknown().optional(),
  }),
})
export type ApiErrorBody = z.infer<typeof apiErrorBodySchema>

export const imageSchema = z.object({
  src: z.string(),
  alt: z.string(),
})
export type Image = z.infer<typeof imageSchema>

export const editionSchema = z.object({
  id: z.string(),
  label: z.string(),
  supply: z.number().int().positive().nullable(),
  available: z.number().int().nonnegative(),
  maxPerOrder: z.number().int().positive(),
})
export type Edition = z.infer<typeof editionSchema>

export const nftSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  tokenId: z.string(),
  category: categoryIdSchema,
  collectionName: z.string(),
  chain: chainIdSchema,
  price: ethAmountSchema,
  previousPrice: ethAmountSchema.nullable(),
  image: imageSchema,
  badge: z.enum(['rare', 'new']).nullable(),
  available: z.number().int().nonnegative(),
  listedAt: z.iso.datetime(),
  version: z.number().int().nonnegative(),
})
export type NftSummary = z.infer<typeof nftSummarySchema>

export const reviewSchema = z.object({
  id: z.string(),
  author: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string(),
  createdAt: z.iso.datetime(),
})
export type Review = z.infer<typeof reviewSchema>

export const nftDetailSchema = nftSummarySchema.extend({
  summary: z.string(),
  description: z.array(z.string()),
  gallery: z.array(imageSchema).min(1),
  editions: z.array(editionSchema).min(1),
  attributes: z.array(z.string()),
  rating: z.number().min(0).max(5),
  reviews: z.array(reviewSchema),
  contract: z.object({
    address: z.string(),
    standard: z.string(),
    royaltiesPercent: z.number(),
    storage: z.string(),
  }),
})
export type NftDetail = z.infer<typeof nftDetailSchema>

export const facetOptionSchema = z.object({
  id: z.string(),
  count: z.number().int().nonnegative(),
})
export type FacetOption = z.infer<typeof facetOptionSchema>

export const catalogPageSchema = z.object({
  items: z.array(nftSummarySchema),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
  facets: z.object({
    categories: z.array(facetOptionSchema),
    chains: z.array(facetOptionSchema),
    priceRange: z.object({ min: ethAmountSchema, max: ethAmountSchema }),
  }),
})
export type CatalogPage = z.infer<typeof catalogPageSchema>

export const featuredSchema = z.object({
  slides: z.array(nftSummarySchema).min(1),
  spotlight: nftSummarySchema,
})
export type Featured = z.infer<typeof featuredSchema>

export const nftListSchema = z.object({
  items: z.array(nftSummarySchema),
})
export type NftList = z.infer<typeof nftListSchema>

export const catalogQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  categories: z.array(categoryIdSchema).optional(),
  chains: z.array(chainIdSchema).optional(),
  minPrice: ethAmountSchema.optional(),
  maxPrice: ethAmountSchema.optional(),
  sort: catalogSortSchema.optional(),
  tab: catalogTabSchema.optional(),
  page: z.number().int().positive().optional(),
})
export type CatalogQuery = z.infer<typeof catalogQuerySchema>

export const userSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  username: z.string(),
  email: z.email(),
  avatarUrl: z.string().nullable(),
})
export type User = z.infer<typeof userSchema>

export const sessionSchema = z.object({
  token: z.string(),
  expiresAt: z.iso.datetime(),
  user: userSchema,
})
export type Session = z.infer<typeof sessionSchema>

export const sessionStateSchema = z.object({
  user: userSchema,
  expiresAt: z.iso.datetime(),
})
export type SessionState = z.infer<typeof sessionStateSchema>

export const loginInputSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
})
export type LoginInput = z.infer<typeof loginInputSchema>

export const registerInputSchema = z.object({
  username: z.string().min(3).max(24),
  email: z.email(),
  password: z.string().min(8),
})
export type RegisterInput = z.infer<typeof registerInputSchema>

export const priceSummarySchema = z.object({
  subtotal: ethAmountSchema,
  discount: ethAmountSchema,
  networkFee: ethAmountSchema,
  total: ethAmountSchema,
  network: paymentNetworkSchema,
})
export type PriceSummary = z.infer<typeof priceSummarySchema>

export const couponSchema = z.object({
  code: z.string(),
  description: z.string(),
  percentOff: z.number().int().min(1).max(100),
})
export type Coupon = z.infer<typeof couponSchema>

export const cartNoticeSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('price_changed'), previousPrice: ethAmountSchema }),
  z.object({ type: z.literal('unavailable') }),
  z.object({ type: z.literal('quantity_reduced'), previousQuantity: z.number().int() }),
])
export type CartNotice = z.infer<typeof cartNoticeSchema>

export const cartLineSchema = z.object({
  id: z.string(),
  nftId: z.string(),
  editionId: z.string(),
  editionLabel: z.string(),
  name: z.string(),
  tokenId: z.string(),
  image: imageSchema,
  quantity: z.number().int().positive(),
  unitPrice: ethAmountSchema,
  lineTotal: ethAmountSchema,
  available: z.number().int().nonnegative(),
  maxQuantity: z.number().int().nonnegative(),
  notice: cartNoticeSchema.nullable(),
})
export type CartLine = z.infer<typeof cartLineSchema>

export const cartSchema = z.object({
  items: z.array(cartLineSchema),
  coupon: couponSchema.nullable(),
  summary: priceSummarySchema,
  itemCount: z.number().int().nonnegative(),
  version: z.number().int().nonnegative(),
})
export type Cart = z.infer<typeof cartSchema>

export const addCartItemInputSchema = z.object({
  nftId: z.string(),
  editionId: z.string(),
  quantity: z.number().int().positive(),
})
export type AddCartItemInput = z.infer<typeof addCartItemInputSchema>

export const quoteLineSchema = z.object({
  nftId: z.string(),
  editionId: z.string(),
  editionLabel: z.string(),
  name: z.string(),
  tokenId: z.string(),
  image: imageSchema,
  quantity: z.number().int().positive(),
  unitPrice: ethAmountSchema,
  lineTotal: ethAmountSchema,
})
export type QuoteLine = z.infer<typeof quoteLineSchema>

export const quoteSchema = z.object({
  id: z.string(),
  fingerprint: z.string(),
  lines: z.array(quoteLineSchema),
  coupon: couponSchema.nullable(),
  summary: priceSummarySchema,
  createdAt: z.iso.datetime(),
  expiresAt: z.iso.datetime(),
})
export type Quote = z.infer<typeof quoteSchema>

export const quoteInputSchema = z.object({
  network: paymentNetworkSchema,
})
export type QuoteInput = z.infer<typeof quoteInputSchema>

export const ORDER_STATUSES = ['pending', 'confirmed', 'declined'] as const
export const orderStatusSchema = z.enum(ORDER_STATUSES)
export type OrderStatus = z.infer<typeof orderStatusSchema>

export const collectorSchema = z.object({
  displayName: z.string().min(2),
  username: z.string().min(3),
  profileName: z.string().min(2),
  email: z.email(),
  ensName: z.string().min(1),
  referralCode: z.string().min(1),
  note: z.string().max(500).optional(),
})
export type Collector = z.infer<typeof collectorSchema>

export const orderWalletSchema = z.object({
  id: z.string(),
  label: z.string(),
  provider: walletProviderSchema,
  address: z.string(),
})

export const orderSchema = z.object({
  id: z.string(),
  status: orderStatusSchema,
  version: z.number().int().nonnegative(),
  lines: z.array(quoteLineSchema),
  coupon: couponSchema.nullable(),
  summary: priceSummarySchema,
  wallet: orderWalletSchema,
  collector: collectorSchema,
  transaction: z
    .object({
      hash: z.string(),
      explorerUrl: z.url(),
      confirmedAt: z.iso.datetime(),
    })
    .nullable(),
  declineReason: z.string().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})
export type Order = z.infer<typeof orderSchema>

export const createOrderInputSchema = z.object({
  quoteId: z.string(),
  walletId: z.string(),
  network: paymentNetworkSchema,
  collector: collectorSchema,
})
export type CreateOrderInput = z.infer<typeof createOrderInputSchema>

export const profileSchema = userSchema.extend({
  ensName: z.string(),
  walletAlias: z.string(),
})
export type Profile = z.infer<typeof profileSchema>

export const updateProfileInputSchema = z.object({
  displayName: z.string().min(2).max(40),
  username: z.string().min(3).max(24),
  email: z.email(),
  ensName: z.string().min(1).max(40),
  walletAlias: z.string().min(2).max(40),
})
export type UpdateProfileInput = z.infer<typeof updateProfileInputSchema>

export const updateAvatarInputSchema = z.object({
  dataUrl: z.string().startsWith('data:image/'),
})
export type UpdateAvatarInput = z.infer<typeof updateAvatarInputSchema>

export const changePasswordInputSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
})
export type ChangePasswordInput = z.infer<typeof changePasswordInputSchema>

export const WALLET_SLOTS = ['primary', 'secondary'] as const
export const walletSlotSchema = z.enum(WALLET_SLOTS)
export type WalletSlot = z.infer<typeof walletSlotSchema>

export const walletInputSchema = z.object({
  displayName: z.string().min(2).max(40),
  alias: z.string().min(2).max(40),
  network: paymentNetworkSchema,
  profileName: z.string().min(2).max(40),
  address: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  secondaryAddress: z.string().max(64),
  provider: walletProviderSchema,
  referralCode: z.string().min(1).max(24),
  email: z.email(),
  ensName: z.string().min(1).max(40),
})
export type WalletInput = z.infer<typeof walletInputSchema>

export const walletSchema = walletInputSchema.extend({
  id: z.string(),
  slot: walletSlotSchema,
  updatedAt: z.iso.datetime(),
})
export type Wallet = z.infer<typeof walletSchema>

export const walletsSchema = z.object({
  primary: walletSchema.nullable(),
  secondary: walletSchema.nullable(),
})
export type Wallets = z.infer<typeof walletsSchema>

export const createWalletInputSchema = walletInputSchema.extend({ slot: walletSlotSchema })
export type CreateWalletInput = z.infer<typeof createWalletInputSchema>

export const walletConnectionSchema = z.object({
  walletId: z.string(),
  status: z.enum(['connected', 'disconnected']),
  network: paymentNetworkSchema,
})
export type WalletConnection = z.infer<typeof walletConnectionSchema>

export const nftUpdatedEventSchema = z.object({
  id: z.string(),
  type: z.literal('nft.updated'),
  resource: z.object({ type: z.literal('nft'), id: z.string() }),
  version: z.number().int().nonnegative(),
  occurredAt: z.iso.datetime(),
  data: z.object({
    price: ethAmountSchema,
    previousPrice: ethAmountSchema.nullable(),
    available: z.number().int().nonnegative(),
    editions: z.array(z.object({ id: z.string(), available: z.number().int().nonnegative() })),
  }),
})
export type NftUpdatedEvent = z.infer<typeof nftUpdatedEventSchema>

export const orderUpdatedEventSchema = z.object({
  id: z.string(),
  type: z.literal('order.updated'),
  resource: z.object({ type: z.literal('order'), id: z.string() }),
  version: z.number().int().nonnegative(),
  occurredAt: z.iso.datetime(),
  userId: z.string(),
  data: z.object({
    status: orderStatusSchema,
    transaction: orderSchema.shape.transaction,
    declineReason: z.string().nullable(),
  }),
})
export type OrderUpdatedEvent = z.infer<typeof orderUpdatedEventSchema>

export const realtimeEventSchema = z.discriminatedUnion('type', [
  nftUpdatedEventSchema,
  orderUpdatedEventSchema,
])
export type RealtimeEvent = z.infer<typeof realtimeEventSchema>

export const REALTIME_EVENTS = {
  nftUpdated: 'nft.updated',
  orderUpdated: 'order.updated',
  subscribe: 'session.subscribe',
  subscribed: 'session.subscribed',
} as const
