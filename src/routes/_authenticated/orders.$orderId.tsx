import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import type { Order } from '@/api/contracts'
import { isApiError } from '@/api/errors'
import { NotFoundPage } from '@/components/layout/not-found-page'
import { PageContainer } from '@/components/layout/page-container'
import { ErrorState } from '@/components/shared/state-message'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { clearAttempt, readAttempt } from '@/features/checkout/attempt'
import { OrderReceipt } from '@/features/orders/components/order-receipt'
import { useOrder } from '@/features/orders/hooks'
import { formatEth } from '@/lib/eth'

export const Route = createFileRoute('/_authenticated/orders/$orderId')({
  head: () => ({ meta: [{ title: 'Pedido | Kurio' }] }),
  component: OrderPage,
})

function OrderPage() {
  const { orderId } = Route.useParams()
  const { user } = Route.useRouteContext()
  const { data: order, isPending, isError, error, refetch } = useOrder(orderId)
  const status = order?.status

  useEffect(() => {
    if (status !== 'confirmed' && status !== 'declined') return
    if (readAttempt(user.id)?.orderId === orderId) clearAttempt()
  }, [status, orderId, user.id])

  if (isPending) {
    return (
      <PageContainer className="py-16" role="status" aria-label="Carregando pedido">
        <Skeleton className="mx-auto h-[420px] max-w-[578px]" />
      </PageContainer>
    )
  }

  if (isError) {
    if (isApiError(error, 'NOT_FOUND', 'FORBIDDEN')) {
      return <NotFoundPage title="Pedido não encontrado" description="Este pedido não existe ou pertence a outra conta." />
    }
    return (
      <PageContainer className="py-16">
        <ErrorState error={error} title="Não foi possível carregar o pedido" onRetry={() => void refetch()} />
      </PageContainer>
    )
  }

  if (order.status === 'confirmed') return <ConfirmedOrder order={order} />

  return (
    <PageContainer className="py-16">
      <div className="mx-auto flex max-w-[578px] flex-col items-center gap-5 rounded-sm bg-card px-6 py-12 text-center">
        {order.status === 'pending' ? <PendingOrder order={order} /> : <DeclinedOrder order={order} />}
      </div>
    </PageContainer>
  )
}

function PendingOrder({ order }: { order: Order }) {
  return (
    <>
      <span aria-hidden="true" className="size-12 animate-spin rounded-full border-4 border-primary border-t-transparent motion-reduce:animate-none" />
      <h1 className="text-xl font-bold">Aguardando confirmação da rede</h1>
      <p role="status" className="text-sm text-tan">
        Pedido {order.id} no valor de {formatEth(order.summary.total)}. Você pode recarregar ou fechar esta página que o
        acompanhamento continua de onde parou, sem criar outra compra.
      </p>
    </>
  )
}

function DeclinedOrder({ order }: { order: Order }) {
  return (
    <>
      <h1 className="text-xl font-bold text-destructive">Pagamento recusado</h1>
      <p role="alert" className="text-sm text-tan">
        {order.declineReason ?? 'A rede recusou o pagamento.'} Seus itens continuam no carrinho.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link to="/checkout">Tentar novamente</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/cart">Voltar ao carrinho</Link>
        </Button>
      </div>
    </>
  )
}

function ConfirmedOrder({ order }: { order: Order }) {
  const navigate = useNavigate()

  return (
    <Dialog open onOpenChange={(open) => !open && void navigate({ to: '/' })}>
      <DialogContent className="max-h-[94dvh] overflow-y-auto border-none bg-card p-0 shadow-none sm:max-w-[578px] sm:rounded-none sm:border-b-[10px] sm:border-b-primary">
        <DialogTitle className="sr-only">Pedido confirmado</DialogTitle>
        <DialogDescription className="sr-only">Recibo do pedido {order.id}</DialogDescription>
        <OrderReceipt order={order} />
      </DialogContent>
    </Dialog>
  )
}
