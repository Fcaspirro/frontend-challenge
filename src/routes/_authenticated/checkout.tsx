import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import type { Profile, Wallet } from '@/api/contracts'
import { EnsField } from '@/components/form/ens-field'
import { FormField } from '@/components/form/form-field'
import { RoundCheckbox } from '@/components/form/round-checkbox'
import { SelectField } from '@/components/form/select-field'
import { TextField } from '@/components/form/text-field'
import { Breadcrumbs } from '@/components/layout/breadcrumbs'
import { MobileScreenHeader } from '@/components/layout/mobile-screen-header'
import { PageContainer } from '@/components/layout/page-container'
import { DesktopPageTitle } from '@/components/layout/page-title'
import { ErrorState, StateMessage } from '@/components/shared/state-message'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useProfile, useWallets } from '@/features/account/hooks'
import { useCart } from '@/features/cart/hooks'
import { NETWORK_LABELS, PROVIDER_LABELS } from '@/features/catalog/labels'
import { readAttempt } from '@/features/checkout/attempt'
import { checkoutDefaults, checkoutFormSchema, toCollector, type CheckoutFormValues } from '@/features/checkout/checkout-form'
import { CheckoutSummary } from '@/features/checkout/components/checkout-summary'
import { ReviewOrderDialog } from '@/features/checkout/components/review-order-dialog'
import { WalletOptions } from '@/features/checkout/components/wallet-options'
import { readDraft, saveDraft } from '@/features/checkout/draft'
import { formatEth } from '@/lib/eth'

export const Route = createFileRoute('/_authenticated/checkout')({
  head: () => ({ meta: [{ title: 'Pagamento | Kurio' }] }),
  component: CheckoutPage,
})

const NETWORK_OPTIONS = Object.entries(NETWORK_LABELS).map(([value, label]) => ({ value, label }))

function CheckoutPage() {
  const { user } = Route.useRouteContext()
  const navigate = useNavigate()
  const profile = useProfile()
  const wallets = useWallets()
  const cart = useCart()

  useEffect(() => {
    const attempt = readAttempt(user.id)
    if (attempt?.orderId) {
      void navigate({ to: '/orders/$orderId', params: { orderId: attempt.orderId }, replace: true })
    }
  }, [navigate, user.id])

  if (profile.isError || wallets.isError) {
    return (
      <PageContainer className="py-16">
        <ErrorState
          error={profile.error ?? wallets.error}
          title="Não foi possível preparar o pagamento"
          onRetry={() => {
            void profile.refetch()
            void wallets.refetch()
          }}
        />
      </PageContainer>
    )
  }

  if (cart.data && cart.data.items.length === 0 && !readAttempt(user.id)) {
    return (
      <PageContainer className="py-16">
        <StateMessage
          title="Seu carrinho está vazio"
          description="Adicione NFTs ao carrinho para finalizar uma compra."
          action={
            <Button asChild>
              <Link to="/market">Explorar o mercado</Link>
            </Button>
          }
        />
      </PageContainer>
    )
  }

  return (
    <PageContainer className="flex flex-col gap-6 pb-10 md:pt-8">
      <MobileScreenHeader title="Pagamento com carteira" />
      <Breadcrumbs items={[{ label: 'Início', to: '/' }, { label: 'Mercado', to: '/market' }, { label: 'Pagamento' }]} />
      <DesktopPageTitle>Pagamento</DesktopPageTitle>
      {profile.data && wallets.data ? (
        <CheckoutForm
          userId={user.id}
          profile={profile.data}
          wallets={[wallets.data.primary, wallets.data.secondary].filter((wallet): wallet is Wallet => wallet !== null)}
        />
      ) : (
        <div className="grid gap-10 lg:grid-cols-[763px_405px] lg:justify-between" role="status" aria-label="Carregando pagamento">
          <Skeleton className="h-[520px]" />
          <Skeleton className="h-[520px]" />
        </div>
      )}
    </PageContainer>
  )
}

interface CheckoutFormProps {
  userId: string
  profile: Profile
  wallets: Wallet[]
}

function CheckoutForm({ userId, profile, wallets }: CheckoutFormProps) {
  const { data: cart } = useCart()
  const [reviewOpen, setReviewOpen] = useState(false)
  const [otherWallet, setOtherWallet] = useState(false)
  const { control, handleSubmit, setValue, getValues, formState } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: checkoutDefaults(profile, wallets[0] ?? null, readDraft<CheckoutFormValues>(userId)),
  })

  const values = useWatch({ control })
  const selectedWallet = wallets.find((wallet) => wallet.id === values.walletId) ?? null
  const blocked = !cart || cart.items.some((item) => item.maxQuantity === 0)

  useEffect(() => {
    saveDraft(userId, values)
  }, [userId, values])

  function selectWallet(walletId: string) {
    const wallet = wallets.find((item) => item.id === walletId)
    setValue('walletId', walletId, { shouldValidate: formState.isSubmitted })
    if (!wallet) return
    setValue('network', wallet.network)
    setValue('profileName', wallet.profileName)
    setValue('referralCode', wallet.referralCode)
  }

  const onSubmit = handleSubmit(() => setReviewOpen(true))

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-10 lg:grid-cols-[763px_405px] lg:justify-between">
      <section aria-labelledby="perfil-colecionador" className="flex flex-col gap-6">
        <h2 id="perfil-colecionador" className="text-[15px] font-bold">
          Perfil do colecionador
        </h2>
        <div className="grid gap-x-6 gap-y-6 md:grid-cols-2">
          <TextField control={control} name="displayName" label="Nome de exibição" required autoComplete="name" />
          <TextField control={control} name="username" label="Nome de usuário" required autoComplete="username" />
          <SelectField control={control} name="network" label="Rede" required placeholder="Selecione uma rede" options={NETWORK_OPTIONS} />
          <TextField control={control} name="profileName" label="Nome do perfil" required />
          <FormField label="Endereço da carteira" required>
            {(controlProps) => (
              <Input {...controlProps} readOnly value={selectedWallet?.address ?? ''} placeholder="Endereço 0x da carteira" />
            )}
          </FormField>
          <FormField label="ENS ou carteira secundária (opcional)" hideLabel>
            {(controlProps) => (
              <Input
                {...controlProps}
                readOnly
                value={selectedWallet?.secondaryAddress ?? ''}
                placeholder="ENS ou carteira secundária (opcional)"
                className="md:mt-[30px]"
              />
            )}
          </FormField>
          <FormField label="Tipo de carteira" required>
            {(controlProps) => (
              <Input
                {...controlProps}
                readOnly
                value={selectedWallet ? PROVIDER_LABELS[selectedWallet.provider] : ''}
                placeholder="Selecione uma carteira"
              />
            )}
          </FormField>
          <TextField control={control} name="referralCode" label="Código de indicação" required />
          <TextField control={control} name="email" label="E-mail" required type="email" autoComplete="email" />
          <EnsField control={control} name="ensName" required />
        </div>

        <label htmlFor="usar-outra-carteira" className="flex w-fit cursor-pointer items-center gap-2.5 text-sm">
          <RoundCheckbox id="usar-outra-carteira" checked={otherWallet} onChange={(event) => setOtherWallet(event.target.checked)} />
          Usar outra carteira?
        </label>
        {otherWallet ? (
          <p className="text-sm text-tan">
            Pagamentos só podem usar carteiras cadastradas.{' '}
            <Link to="/account/wallets" className="text-primary hover:underline">
              Cadastre outra carteira
            </Link>{' '}
            e ela aparecerá aqui.
          </p>
        ) : null}

        <Controller
          control={control}
          name="note"
          render={({ field, fieldState }) => (
            <FormField label="Observação do colecionador (opcional)" error={fieldState.error?.message} className="md:max-w-[275px]">
              {(controlProps) => <Textarea {...field} {...controlProps} rows={6} className="min-h-[120px] resize-y" />}
            </FormField>
          )}
        />
      </section>

      <aside className="flex flex-col gap-6" aria-label="Resumo do pedido">
        <CheckoutSummary cart={cart} />
        <Controller
          control={control}
          name="walletId"
          render={({ fieldState }) => (
            <WalletOptions wallets={wallets} value={values.walletId ?? ''} onChange={selectWallet} error={fieldState.error?.message} />
          )}
        />
        <p className="flex justify-end gap-4 text-base font-bold md:hidden">
          Total: <span className="text-primary">{cart ? formatEth(cart.summary.total) : '...'}</span>
        </p>
        {blocked && cart ? (
          <p role="alert" className="text-xs text-destructive">
            Há itens esgotados no carrinho.{' '}
            <Link to="/cart" className="underline">
              Ajuste o carrinho
            </Link>{' '}
            para continuar.
          </p>
        ) : null}
        <Button type="submit" size="lg" className="h-14 rounded-full text-base md:h-9 md:rounded-lg md:text-sm" disabled={blocked}>
          Confirmar compra
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          Você poderá revisar tudo antes de enviar. Rede escolhida: {values.network ? NETWORK_LABELS[values.network] : 'nenhuma'}.
        </p>
      </aside>

      {selectedWallet && reviewOpen ? (
        <ReviewOrderDialog
          open={reviewOpen}
          onOpenChange={setReviewOpen}
          userId={userId}
          cart={cart}
          wallet={selectedWallet}
          network={getValues('network')}
          collector={toCollector(getValues())}
        />
      ) : null}
    </form>
  )
}
