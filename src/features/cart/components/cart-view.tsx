import { Link } from '@tanstack/react-router'
import type { Cart } from '@/api/contracts'
import { ErrorState, StateMessage } from '@/components/shared/state-message'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useCart } from '../hooks'
import { CartItemCard, CartTableRow } from './cart-lines'
import { CouponForm } from './coupon-form'
import { PriceSummaryList, PriceSummarySkeleton } from './price-summary'

function CartTable({ cart }: { cart: Cart }) {
  return (
    <table className="hidden w-full border-separate border-spacing-y-2 md:table">
      <caption className="sr-only">Itens do carrinho</caption>
      <colgroup>
        <col />
        <col className="w-[104px]" />
        <col className="w-[112px]" />
        <col className="w-[104px]" />
        <col className="w-[56px]" />
      </colgroup>
      <thead>
        <tr className="text-left text-[15px] [&>th]:border-b [&>th]:border-border [&>th]:pb-2 [&>th]:font-normal">
          <th scope="col">NFTs</th>
          <th scope="col">Preço</th>
          <th scope="col">Edições</th>
          <th scope="col">Total</th>
          <th scope="col">
            <span className="sr-only">Ações</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {cart.items.map((line) => (
          <CartTableRow key={line.id} line={line} />
        ))}
      </tbody>
    </table>
  )
}

function CartSummary({ cart }: { cart: Cart | undefined }) {
  const blocked = !cart || cart.items.length === 0 || cart.items.some((item) => item.maxQuantity === 0)

  return (
    <section
      aria-labelledby="resumo-carteira"
      className="flex flex-col gap-5 rounded-t-[32px] bg-card px-6 pt-6 pb-8 md:rounded-none md:bg-transparent md:p-0"
    >
      <h2 id="resumo-carteira" className="hidden border-b border-border pb-3 text-[15px] font-bold md:block">
        Resumo da carteira
      </h2>
      {cart ? <CouponForm coupon={cart.coupon} /> : <Skeleton className="h-12" />}
      <div aria-live="polite">{cart ? <PriceSummaryList summary={cart.summary} /> : <PriceSummarySkeleton />}</div>
      {blocked && cart && cart.items.length > 0 ? (
        <p role="alert" className="text-xs text-destructive">
          Remova os itens esgotados para finalizar a compra.
        </p>
      ) : null}
      <Button asChild size="lg" className="h-14 rounded-full text-base md:h-9 md:rounded-xs md:text-sm" aria-disabled={blocked}>
        <Link to="/checkout" disabled={blocked} onClick={(event) => blocked && event.preventDefault()}>
          Conectar e finalizar
        </Link>
      </Button>
      <Link to="/market" className="hidden text-center text-sm text-primary hover:underline md:block">
        Continuar explorando
      </Link>
    </section>
  )
}

export function CartView() {
  const { data: cart, isPending, isError, error, refetch } = useCart()

  if (isError && !cart) {
    return <ErrorState error={error} title="Não foi possível carregar o carrinho" onRetry={() => void refetch()} />
  }

  if (cart && cart.items.length === 0) {
    return (
      <StateMessage
        title="Seu carrinho está vazio"
        description="Explore o mercado e adicione NFTs para vê-los aqui."
        action={
          <Button asChild>
            <Link to="/market">Explorar o mercado</Link>
          </Button>
        }
      />
    )
  }

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,625px)_265px] md:justify-between md:gap-10">
      <div>
        {isPending ? (
          <div role="status" aria-label="Carregando itens do carrinho" className="flex flex-col gap-3">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-[100px] rounded-2xl md:h-14 md:rounded-sm" />
            ))}
          </div>
        ) : (
          <>
            <CartTable cart={cart} />
            <ul className="flex flex-col gap-5 md:hidden">
              {cart.items.map((line) => (
                <li key={line.id}>
                  <CartItemCard line={line} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <div className="-mx-6 md:mx-0">
        <CartSummary cart={cart} />
      </div>
    </div>
  )
}
