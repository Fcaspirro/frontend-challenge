import { useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import type { Cart, CreateOrderInput, PaymentNetwork, Quote, Wallet } from '@/api/contracts'
import { errorMessage, isApiError } from '@/api/errors'
import { NftImage } from '@/components/shared/nft-image'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { PriceSummaryList } from '@/features/cart/components/price-summary'
import { NETWORK_LABELS, PROVIDER_LABELS } from '@/features/catalog/labels'
import { formatEth } from '@/lib/eth'
import { attemptFor, clearAttempt, saveAttempt } from '../attempt'
import { clearDraft } from '../draft'
import { useConnectWallet, useCreateOrder, useCreateQuote, useDisconnectWallet } from '../hooks'
import { shortAddress } from '@/lib/format'

interface ReviewOrderDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
  cart: Cart | undefined
  wallet: Wallet
  network: PaymentNetwork
  collector: CreateOrderInput['collector']
}

function quoteMatchesCart(quote: Quote, cart: Cart | undefined) {
  if (!cart) return true
  if (cart.summary.subtotal !== quote.summary.subtotal || cart.summary.discount !== quote.summary.discount) return false

  return quote.lines.every((line) =>
    cart.items.some(
      (item) =>
        item.nftId === line.nftId &&
        item.editionId === line.editionId &&
        item.quantity === line.quantity &&
        item.unitPrice === line.unitPrice &&
        item.maxQuantity >= line.quantity,
    ),
  ) && quote.lines.length === cart.items.length
}

function orderProblem(error: unknown) {
  if (isApiError(error, 'QUOTE_OUTDATED')) return 'Os valores mudaram desde a revisão. Confira o novo resumo e confirme novamente.'
  if (isApiError(error, 'AVAILABILITY_CONFLICT', 'EDITION_UNAVAILABLE')) return 'Um dos itens esgotou ou ficou com menos unidades disponíveis. Volte ao carrinho para ajustar.'
  if (isApiError(error, 'IDEMPOTENCY_CONFLICT')) return 'Esta tentativa de compra já foi usada com outros dados. Revise e confirme de novo.'
  return errorMessage(error)
}

export function ReviewOrderDialog({ open, onOpenChange, userId, cart, wallet, network, collector }: ReviewOrderDialogProps) {
  const navigate = useNavigate()
  const createQuote = useCreateQuote()
  const connect = useConnectWallet()
  const disconnect = useDisconnectWallet()
  const createOrder = useCreateOrder()
  const [quote, setQuote] = useState<Quote | null>(null)
  const [connected, setConnected] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const requestQuote = createQuote.mutate

  useEffect(() => {
    if (open) requestQuote(network, { onSuccess: setQuote })
  }, [open, network, requestQuote])

  const stale = quote !== null && !quoteMatchesCart(quote, cart)
  const canSubmit = quote !== null && connected && !stale && !createOrder.isPending

  function refreshQuote() {
    setNotice(null)
    createQuote.mutate(network, { onSuccess: setQuote })
  }

  function handleConnect() {
    connect.mutate(
      { walletId: wallet.id, network },
      { onSuccess: () => setConnected(true), onError: () => setConnected(false) },
    )
  }

  function handleDisconnect() {
    disconnect.mutate(wallet.id, { onSettled: () => setConnected(false) })
  }

  function handleSubmit() {
    if (!quote || !canSubmit) return

    const attempt = attemptFor(userId, quote.id)
    createOrder.mutate(
      { input: { quoteId: quote.id, walletId: wallet.id, network, collector }, idempotencyKey: attempt.idempotencyKey },
      {
        onSuccess: (order) => {
          saveAttempt({ ...attempt, orderId: order.id })
          clearDraft()
          void navigate({ to: '/orders/$orderId', params: { orderId: order.id } })
        },
        onError: (error) => {
          setNotice(orderProblem(error))
          if (isApiError(error, 'QUOTE_OUTDATED', 'IDEMPOTENCY_CONFLICT')) clearAttempt()
          if (isApiError(error, 'QUOTE_OUTDATED')) {
            const details = error.details as { quote?: Quote } | undefined
            if (details?.quote) setQuote(details.quote)
          }
        },
      },
    )
  }

  const retrying = createOrder.isPending && createOrder.failureCount > 0

  return (
    <Dialog open={open} onOpenChange={(next) => !createOrder.isPending && onOpenChange(next)}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto border-border bg-card sm:max-w-[578px]">
        <DialogHeader>
          <DialogTitle>Revise seu pedido</DialogTitle>
          <DialogDescription>
            Confira itens, taxas e carteira. Valores em ETH com a cotação válida por 10 minutos.
          </DialogDescription>
        </DialogHeader>

        {createQuote.isPending && !quote ? (
          <div className="flex flex-col gap-3" role="status" aria-label="Calculando cotação">
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
            <Skeleton className="h-28" />
          </div>
        ) : null}

        {createQuote.isError && !quote ? (
          <div role="alert" className="flex flex-col gap-3 text-sm text-destructive">
            <p>{errorMessage(createQuote.error)}</p>
            <Button type="button" variant="outline" onClick={refreshQuote}>
              Tentar novamente
            </Button>
          </div>
        ) : null}

        {quote ? (
          <div className="flex flex-col gap-5">
            <ul className="flex flex-col gap-2">
              {quote.lines.map((line) => (
                <li key={`${line.nftId}-${line.editionId}`} className="flex items-center gap-3 text-sm">
                  <NftImage image={line.image} size={48} decorative className="size-12 rounded-sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{line.name}</span>
                    <span className="text-xs text-tan">
                      Edição {line.editionLabel} • {formatEth(line.unitPrice)} cada
                    </span>
                  </span>
                  <span className="text-xs text-tan">(x {line.quantity})</span>
                  <span className="font-bold text-primary">{formatEth(line.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <PriceSummaryList summary={quote.summary} />

            {stale ? (
              <div role="alert" className="flex flex-col gap-3 rounded-sm border border-primary p-3 text-sm">
                <p>O preço ou a disponibilidade de um item mudou enquanto você revisava. Atualize a cotação para continuar.</p>
                <Button type="button" variant="outline" onClick={refreshQuote} disabled={createQuote.isPending}>
                  Atualizar cotação
                </Button>
              </div>
            ) : null}

            <section aria-labelledby="conexao-carteira" className="flex flex-col gap-3 rounded-sm bg-background p-4">
              <h3 id="conexao-carteira" className="text-sm font-bold">
                Carteira {wallet.alias} ({PROVIDER_LABELS[wallet.provider]})
              </h3>
              <p className="text-xs text-tan">
                {shortAddress(wallet.address)} • {NETWORK_LABELS[network]}
              </p>
              <p role="status" className="text-sm">
                {connected ? 'Carteira conectada e pronta para assinar.' : 'Conecte a carteira para autorizar o pagamento.'}
              </p>
              {connect.isError ? (
                <p role="alert" className="text-sm text-destructive">
                  {errorMessage(connect.error)} Tente conectar de novo.
                </p>
              ) : null}
              <div className="flex gap-2">
                {connected ? (
                  <Button type="button" variant="outline" size="sm" onClick={handleDisconnect} disabled={disconnect.isPending || createOrder.isPending}>
                    Desconectar
                  </Button>
                ) : (
                  <Button type="button" size="sm" onClick={handleConnect} disabled={connect.isPending}>
                    {connect.isPending ? 'Conectando...' : 'Conectar carteira'}
                  </Button>
                )}
              </div>
            </section>
          </div>
        ) : null}

        {notice ? (
          <p role="alert" className="text-sm text-destructive">
            {notice}
          </p>
        ) : null}
        {retrying ? (
          <p role="status" className="text-sm text-highlight">
            O servidor está demorando. Estamos tentando de novo com a mesma solicitação, sem criar outro pedido.
          </p>
        ) : null}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={createOrder.isPending}>
            Voltar
          </Button>
          <Button type="button" onClick={handleSubmit} disabled={!canSubmit} aria-disabled={!canSubmit}>
            {createOrder.isPending ? 'Enviando pedido...' : 'Enviar pedido'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
