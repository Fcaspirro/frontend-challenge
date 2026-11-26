import type { Wallet } from '@/api/contracts'

export const DEMO_PASSWORD = 'Kurio@2026'

export interface UserFixture {
  id: string
  displayName: string
  username: string
  email: string
  ensName: string
  walletAlias: string
  favorites: string[]
  wallets: { primary: Wallet | null; secondary: Wallet | null }
}

export const USER_FIXTURES: UserFixture[] = [
  {
    id: 'usr_ana',
    displayName: 'Ana Ribeiro',
    username: 'anaribeiro',
    email: 'ana@kurio.dev',
    ensName: 'anaribeiro',
    walletAlias: 'Cofre da Ana',
    favorites: ['emerald-ape-042', 'golden-signal-160'],
    wallets: {
      primary: {
        id: 'wal_ana_primary',
        slot: 'primary',
        displayName: 'Ana Ribeiro',
        alias: 'Cofre da Ana',
        network: 'ethereum',
        profileName: 'anaribeiro',
        address: '0xA91F3c2B7d4E5f60718293a4B5c6D7e8F9012E82',
        secondaryAddress: '',
        provider: 'metamask',
        referralCode: 'KURIO-ANA',
        email: 'ana@kurio.dev',
        ensName: 'anaribeiro',
        updatedAt: '2026-07-01T12:00:00.000Z',
      },
      secondary: null,
    },
  },
  {
    id: 'usr_bruno',
    displayName: 'Bruno Costa',
    username: 'brunocosta',
    email: 'bruno@kurio.dev',
    ensName: 'brunocosta',
    walletAlias: 'Bruno principal',
    favorites: [],
    wallets: { primary: null, secondary: null },
  },
]
