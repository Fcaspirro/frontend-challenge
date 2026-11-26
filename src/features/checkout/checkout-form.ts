import { z } from 'zod'
import { PAYMENT_NETWORK_IDS, type Profile, type Wallet } from '@/api/contracts'

export const checkoutFormSchema = z.object({
  displayName: z.string().trim().min(2, 'Informe como você quer ser chamado'),
  username: z
    .string()
    .trim()
    .min(3, 'Use pelo menos 3 caracteres')
    .regex(/^[a-z0-9._]+$/i, 'Use apenas letras, números, ponto ou sublinhado'),
  network: z.enum(PAYMENT_NETWORK_IDS, { error: 'Selecione uma rede' }),
  profileName: z.string().trim().min(2, 'Informe o nome do perfil'),
  walletId: z.string().min(1, 'Selecione uma carteira cadastrada'),
  referralCode: z.string().trim().min(1, 'Informe o código de indicação'),
  email: z.string().trim().min(1, 'Informe seu e-mail').pipe(z.email('Digite um e-mail válido')),
  ensName: z.string().trim().min(1, 'Informe seu nome ENS'),
  note: z.string().trim().max(500, 'Use no máximo 500 caracteres'),
})

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>

export function checkoutDefaults(
  profile: Profile | undefined,
  wallet: Wallet | null,
  draft: Partial<CheckoutFormValues> | null,
): CheckoutFormValues {
  return {
    displayName: profile?.displayName ?? '',
    username: profile?.username ?? '',
    network: wallet?.network ?? 'ethereum',
    profileName: wallet?.profileName ?? profile?.username ?? '',
    walletId: wallet?.id ?? '',
    referralCode: wallet?.referralCode ?? '',
    email: profile?.email ?? '',
    ensName: profile?.ensName ?? '',
    note: '',
    ...draft,
  }
}

export function toCollector(values: CheckoutFormValues) {
  return {
    displayName: values.displayName,
    username: values.username,
    profileName: values.profileName,
    email: values.email,
    ensName: values.ensName,
    referralCode: values.referralCode,
    note: values.note || undefined,
  }
}
