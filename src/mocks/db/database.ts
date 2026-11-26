import type {
  NftDetail,
  Order,
  Quote,
  RealtimeEvent,
  WalletConnection,
  Wallets,
} from '@/api/contracts'
import { NFT_FIXTURES } from '../fixtures/nfts'
import { DEMO_PASSWORD, USER_FIXTURES } from '../fixtures/users'
import { hashPassword } from './password'

export interface StoredUser {
  id: string
  displayName: string
  username: string
  email: string
  ensName: string
  walletAlias: string
  avatarUrl: string | null
  passwordHash: string
  passwordSalt: string
}

export interface StoredSession {
  token: string
  userId: string
  expiresAt: number
}

export interface StoredCartLine {
  id: string
  nftId: string
  editionId: string
  quantity: number
  acknowledgedPrice: string
  acknowledgedQuantity: number
}

export interface StoredCart {
  lines: StoredCartLine[]
  couponCode: string | null
  version: number
}

export interface StoredQuote {
  quote: Quote
  userId: string
}

export interface StoredOrder {
  order: Order
  userId: string
  idempotencyKey: string
  requestFingerprint: string
  settleAt: number
  outcome: 'confirmed' | 'declined'
}

export interface MockDatabase {
  schemaVersion: number
  nfts: NftDetail[]
  users: StoredUser[]
  sessions: StoredSession[]
  carts: Record<string, StoredCart>
  favorites: Record<string, string[]>
  wallets: Record<string, Wallets>
  quotes: Record<string, StoredQuote>
  orders: Record<string, StoredOrder>
  walletConnections: Record<string, WalletConnection | null>
  events: RealtimeEvent[]
  sequence: number
}

const STORAGE_KEY = 'kurio:mock-db'
const SCHEMA_VERSION = 1

let memoryFallback: string | null = null
let database: MockDatabase | null = null
let ready: Promise<MockDatabase> | null = null

function readStorage(): string | null {
  if (typeof localStorage === 'undefined') return memoryFallback
  return localStorage.getItem(STORAGE_KEY)
}

function writeStorage(value: string | null) {
  if (typeof localStorage === 'undefined') {
    memoryFallback = value
    return
  }

  if (value === null) localStorage.removeItem(STORAGE_KEY)
  else localStorage.setItem(STORAGE_KEY, value)
}

async function createSeed(): Promise<MockDatabase> {
  const users = await Promise.all(
    USER_FIXTURES.map(async (fixture) => {
      const passwordSalt = `seed-${fixture.id}`

      return {
        id: fixture.id,
        displayName: fixture.displayName,
        username: fixture.username,
        email: fixture.email,
        ensName: fixture.ensName,
        walletAlias: fixture.walletAlias,
        avatarUrl: null,
        passwordSalt,
        passwordHash: await hashPassword(DEMO_PASSWORD, passwordSalt),
      }
    }),
  )

  return {
    schemaVersion: SCHEMA_VERSION,
    nfts: structuredClone(NFT_FIXTURES),
    users,
    sessions: [],
    carts: {},
    favorites: Object.fromEntries(USER_FIXTURES.map((user) => [user.id, [...user.favorites]])),
    wallets: Object.fromEntries(USER_FIXTURES.map((user) => [user.id, structuredClone(user.wallets)])),
    quotes: {},
    orders: {},
    walletConnections: {},
    events: [],
    sequence: 1000,
  }
}

function load(): MockDatabase | null {
  const raw = readStorage()
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as MockDatabase
    return parsed.schemaVersion === SCHEMA_VERSION ? parsed : null
  } catch {
    return null
  }
}

export function initDatabase(): Promise<MockDatabase> {
  ready ??= (async () => {
    database = load() ?? (await createSeed())
    commit()
    return database
  })()

  return ready
}

export function db(): MockDatabase {
  if (!database) {
    throw new Error('Mock database used before initialization')
  }

  return database
}

export function commit() {
  if (database) writeStorage(JSON.stringify(database))
}

export async function resetDatabase() {
  database = await createSeed()
  ready = Promise.resolve(database)
  commit()
}

export function nextId(prefix: string): string {
  const current = db()
  current.sequence += 1
  return `${prefix}_${current.sequence.toString(36)}`
}

export function findNft(id: string): NftDetail | undefined {
  return db().nfts.find((nft) => nft.id === id)
}

export function findUser(id: string): StoredUser | undefined {
  return db().users.find((user) => user.id === id)
}
