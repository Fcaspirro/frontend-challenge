import { z } from 'zod'
import { PAYMENT_NETWORK_IDS, WALLET_PROVIDERS, type Wallet, type WalletInput } from '@/api/contracts'

export const walletFormSchema = z.object({
  displayName: z.string().trim().min(2, 'Use pelo menos 2 caracteres').max(40, 'Use no máximo 40 caracteres'),
  alias: z.string().trim().min(2, 'Use pelo menos 2 caracteres').max(40, 'Use no máximo 40 caracteres'),
  network: z.enum(PAYMENT_NETWORK_IDS, { error: 'Selecione uma rede' }),
  profileName: z.string().trim().min(2, 'Use pelo menos 2 caracteres').max(40, 'Use no máximo 40 caracteres'),
  address: z.string().trim().regex(/^0x[a-fA-F0-9]{40}$/, 'Use um endereço 0x com 40 caracteres hexadecimais'),
  secondaryAddress: z.string().trim().max(64, 'Use no máximo 64 caracteres'),
  provider: z.enum(WALLET_PROVIDERS, { error: 'Selecione o tipo de carteira' }),
  referralCode: z.string().trim().min(1, 'Informe o código de indicação').max(24, 'Use no máximo 24 caracteres'),
  email: z.string().trim().min(1, 'Informe o e-mail').pipe(z.email('Digite um e-mail válido')),
  ensName: z.string().trim().min(1, 'Informe o nome ENS').max(40, 'Use no máximo 40 caracteres'),
})

export type WalletFormValues = z.input<typeof walletFormSchema>

export const EMPTY_WALLET: WalletFormValues = {
  displayName: '',
  alias: '',
  network: '' as WalletFormValues['network'],
  profileName: '',
  address: '',
  secondaryAddress: '',
  provider: '' as WalletFormValues['provider'],
  referralCode: '',
  email: '',
  ensName: '',
}

export function toWalletValues(wallet: Wallet): WalletFormValues {
  const { id: _id, slot: _slot, updatedAt: _updatedAt, ...values } = wallet
  return values
}

export function toWalletInput(values: WalletFormValues): WalletInput {
  return walletFormSchema.parse(values)
}
