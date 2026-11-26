import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import type { Wallet, WalletSlot } from '@/api/contracts'
import { isApiError } from '@/api/errors'
import { EnsField } from '@/components/form/ens-field'
import { SelectField } from '@/components/form/select-field'
import { TextField } from '@/components/form/text-field'
import { Button } from '@/components/ui/button'
import { NETWORK_LABELS, PROVIDER_LABELS } from '@/features/catalog/labels'
import { useSaveWallet } from '../hooks'
import { EMPTY_WALLET, toWalletInput, toWalletValues, walletFormSchema, type WalletFormValues } from '../wallet-form-schema'

const NETWORK_OPTIONS = Object.entries(NETWORK_LABELS).map(([value, label]) => ({ value, label }))
const PROVIDER_OPTIONS = Object.entries(PROVIDER_LABELS).map(([value, label]) => ({ value, label }))
const FIELD_NAMES = Object.keys(EMPTY_WALLET)

interface WalletFormProps {
  slot: WalletSlot
  wallet: Wallet | null
  template?: WalletFormValues | null
  onSaved?: () => void
}

export function WalletForm({ slot, wallet, template, onSaved }: WalletFormProps) {
  const save = useSaveWallet()
  const { control, handleSubmit, reset, setError, formState } = useForm<WalletFormValues>({
    resolver: zodResolver(walletFormSchema),
    defaultValues: wallet ? toWalletValues(wallet) : (template ?? EMPTY_WALLET),
  })

  useEffect(() => {
    if (template) reset(template)
  }, [template, reset])

  const onSubmit = handleSubmit((values) => {
    const input = toWalletInput(values)
    save.mutate(
      { walletId: wallet?.id ?? null, input: wallet ? input : { ...input, slot } },
      {
        onSuccess: (saved) => {
          reset(toWalletValues(saved))
          toast.success(slot === 'primary' ? 'Carteira principal salva.' : 'Carteira secundária salva.')
          onSaved?.()
        },
        onError: (error) => {
          if (!isApiError(error)) return
          const fields = Object.entries(error.fields).filter(([field]) => FIELD_NAMES.includes(field))
          for (const [field, message] of fields) {
            setError(field as keyof WalletFormValues, { message })
          }
          if (fields.length === 0) toast.error(error.message)
        },
      },
    )
  })

  const prefix = slot === 'primary' ? 'principal' : 'secundaria'

  return (
    <form onSubmit={onSubmit} noValidate aria-label={slot === 'primary' ? 'Carteira principal' : 'Carteira secundária'} className="flex flex-col gap-8">
      <div className="grid gap-x-7 gap-y-6 md:grid-cols-2" id={`carteira-${prefix}`}>
        <TextField control={control} name="displayName" label="Nome de exibição" required />
        <TextField control={control} name="alias" label="Apelido da carteira" required />
        <SelectField control={control} name="network" label="Rede" required placeholder="Selecione uma rede" options={NETWORK_OPTIONS} />
        <TextField control={control} name="profileName" label="Nome do perfil" required />
        <TextField control={control} name="address" label="Endereço da carteira" required placeholder="Endereço 0x da carteira" autoComplete="off" spellCheck={false} />
        <TextField
          control={control}
          name="secondaryAddress"
          label="ENS ou carteira secundária (opcional)"
          hideLabel
          placeholder="ENS ou carteira secundária (opcional)"
          fieldClassName="md:pt-[30px]"
        />
        <SelectField control={control} name="provider" label="Tipo de carteira" required placeholder="Selecione uma carteira" options={PROVIDER_OPTIONS} />
        <TextField control={control} name="referralCode" label="Código de indicação" required />
        <TextField control={control} name="email" label="E-mail" required type="email" autoComplete="email" />
        <EnsField control={control} name="ensName" required />
      </div>
      <Button type="submit" className="w-fit min-w-[131px] rounded-xs" disabled={save.isPending || formState.isSubmitting}>
        {save.isPending ? 'Salvando...' : 'Salvar carteira'}
      </Button>
    </form>
  )
}
