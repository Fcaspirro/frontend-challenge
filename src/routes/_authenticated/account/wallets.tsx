import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { RoundCheckbox } from '@/components/form/round-checkbox'
import { ErrorState } from '@/components/shared/state-message'
import { Skeleton } from '@/components/ui/skeleton'
import { WalletForm } from '@/features/account/components/wallet-form'
import { useWallets } from '@/features/account/hooks'
import { toWalletValues, type WalletFormValues } from '@/features/account/wallet-form-schema'

export const Route = createFileRoute('/_authenticated/account/wallets')({
  head: () => ({ meta: [{ title: 'Carteiras | Kurio' }] }),
  component: WalletsPage,
})

function WalletsPage() {
  const { data, isPending, isError, error, refetch } = useWallets()
  const [showPrimary, setShowPrimary] = useState(false)
  const [showSecondary, setShowSecondary] = useState(false)
  const [sameAsPrimary, setSameAsPrimary] = useState(false)

  if (isPending) {
    return (
      <div className="flex flex-col gap-6" role="status" aria-label="Carregando carteiras">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-[420px]" />
      </div>
    )
  }

  if (isError) return <ErrorState error={error} onRetry={() => void refetch()} />

  const primaryOpen = Boolean(data.primary) || showPrimary
  const secondaryOpen = Boolean(data.secondary) || showSecondary
  const template: WalletFormValues | null =
    sameAsPrimary && data.primary ? { ...toWalletValues(data.primary), alias: `${data.primary.alias} (reserva)` } : null

  return (
    <div className="flex flex-col gap-10">
      <h1 className="sr-only">Carteiras</h1>
      <section aria-labelledby="carteira-principal-titulo" className="flex flex-col gap-8">
        <header className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-4">
            <h2 id="carteira-principal-titulo" className="text-[15px] font-bold">
              Carteira principal
            </h2>
            {!primaryOpen ? (
              <button type="button" className="text-base font-medium text-highlight hover:underline" onClick={() => setShowPrimary(true)}>
                Adicionar
              </button>
            ) : null}
          </div>
          <p className="text-sm text-tan">Estas carteiras ficam disponíveis no pagamento e para receber NFTs comprados.</p>
        </header>
        {primaryOpen ? (
          <WalletForm slot="primary" wallet={data.primary} />
        ) : (
          <p className="text-sm text-tan">Você ainda não adicionou uma carteira principal.</p>
        )}
      </section>

      <section aria-labelledby="carteira-secundaria-titulo" className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="carteira-secundaria-titulo" className="text-[15px] font-bold">
              Carteira secundária
            </h2>
            {!data.secondary ? (
              <div className="flex items-center gap-2.5">
                <label htmlFor="igual-carteira-principal" className="flex cursor-pointer items-center gap-2.5 text-sm">
                  <RoundCheckbox
                    id="igual-carteira-principal"
                    checked={sameAsPrimary}
                    disabled={!data.primary}
                    onChange={(event) => {
                      setSameAsPrimary(event.target.checked)
                      if (event.target.checked) setShowSecondary(true)
                    }}
                  />
                  Igual à carteira principal
                </label>
                {!secondaryOpen ? (
                  <button type="button" className="text-base font-medium text-highlight hover:underline" onClick={() => setShowSecondary(true)}>
                    Adicionar
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
          {!secondaryOpen ? <p className="text-sm text-tan">Você ainda não adicionou uma carteira secundária.</p> : null}
        </header>
        {secondaryOpen ? <WalletForm slot="secondary" wallet={data.secondary} template={template} onSaved={() => setSameAsPrimary(false)} /> : null}
      </section>
    </div>
  )
}
