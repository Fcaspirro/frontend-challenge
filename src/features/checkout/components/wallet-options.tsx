import { Link } from '@tanstack/react-router'
import { Wallet as WalletIcon } from 'lucide-react'
import type { Wallet } from '@/api/contracts'
import { WalletsBadge } from '@/components/shared/wallets-badge'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { NETWORK_LABELS, PROVIDER_LABELS } from '@/features/catalog/labels'
import { shortAddress } from '@/lib/format'

interface WalletOptionsProps {
  wallets: Wallet[]
  value: string
  onChange: (walletId: string) => void
  error?: string
}

export function WalletOptions({ wallets, value, onChange, error }: WalletOptionsProps) {
  return (
    <section aria-labelledby="carteira-rede" className="flex flex-col gap-4">
      <h2 id="carteira-rede" className="text-center text-[15px] font-bold md:text-center">
        Carteira e rede
      </h2>
      <div className="flex items-center rounded-sm border border-border px-3 py-3">
        <WalletsBadge />
      </div>
      {wallets.length === 0 ? (
        <p className="rounded-sm border border-border p-4 text-sm">
          Você ainda não tem carteiras cadastradas.{' '}
          <Link to="/account/wallets" className="text-primary hover:underline">
            Cadastre uma carteira
          </Link>{' '}
          para finalizar a compra.
        </p>
      ) : (
        <RadioGroup
          value={value}
          onValueChange={onChange}
          aria-label="Escolha a carteira de pagamento"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'carteira-erro' : undefined}
          className="gap-4"
        >
          {wallets.map((wallet) => (
            <label
              key={wallet.id}
              htmlFor={`carteira-${wallet.id}`}
              className="flex cursor-pointer items-center gap-4 rounded-2xl bg-card px-4 py-4 ring-1 ring-border transition has-[[data-state=checked]]:ring-primary md:rounded-sm md:bg-transparent"
            >
              <RadioGroupItem id={`carteira-${wallet.id}`} value={wallet.id} />
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                <WalletIcon className="size-[20px]" aria-hidden="true" />
              </span>
              <span className="flex min-w-0 flex-col text-sm">
                <span className="font-bold">
                  {wallet.alias} <span className="font-normal text-tan">• {PROVIDER_LABELS[wallet.provider]}</span>
                </span>
                <span className="text-xs text-tan">
                  {shortAddress(wallet.address)} • {NETWORK_LABELS[wallet.network]}
                </span>
              </span>
            </label>
          ))}
        </RadioGroup>
      )}
      {error ? (
        <p id="carteira-erro" role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </section>
  )
}
