import { Link, useRouterState } from '@tanstack/react-router'
import { Heart, House, ScanLine, ShoppingCart, User } from 'lucide-react'
import { useCart } from '@/features/cart/hooks'
import { cn } from '@/lib/utils'

const HIDDEN_ON = ['/nft', '/cart', '/checkout', '/orders', '/login', '/signup']

const tab = 'flex size-12 items-center justify-center rounded-full text-tan aria-[current=page]:text-highlight'

export function MobileTabBar() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const { data } = useCart()
  const count = data?.itemCount ?? 0

  if (HIDDEN_ON.some((path) => pathname.startsWith(path))) return null

  const current = (path: string) => (pathname === path ? 'page' : undefined)

  return (
    <nav aria-label="Navegação rápida" className="fixed inset-x-0 bottom-0 z-40 md:hidden">
      <div className="relative mx-auto h-20 max-w-md rounded-t-[32px] bg-card shadow-[0_-8px_24px_rgb(0_0_0/0.4)]">
        <ul className="grid h-full grid-cols-5 items-center px-4">
          <li className="flex justify-center">
            <Link to="/" className={tab} aria-current={current('/')} aria-label="Início">
              <House className="size-[22px]" aria-hidden="true" />
            </Link>
          </li>
          <li className="flex justify-center">
            <Link to="/account/favorites" className={tab} aria-current={current('/account/favorites')} aria-label="Favoritos">
              <Heart className="size-[22px]" fill="currentColor" aria-hidden="true" />
            </Link>
          </li>
          <li className="flex justify-center">
            <Link
              to="/market"
              className={cn(
                '-mt-12 flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_8px_20px_rgb(210_138_76/0.35)] ring-8 ring-background',
              )}
              aria-current={current('/market')}
              aria-label="Explorar mercado"
            >
              <ScanLine className="size-[26px]" aria-hidden="true" />
            </Link>
          </li>
          <li className="flex justify-center">
            <Link to="/cart" className={cn(tab, 'relative')} aria-label={count > 0 ? `Carrinho com ${count} itens` : 'Carrinho'}>
              <ShoppingCart className="size-[22px]" aria-hidden="true" />
              {count > 0 ? (
                <span aria-hidden="true" className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {count}
                </span>
              ) : null}
            </Link>
          </li>
          <li className="flex justify-center">
            <Link to="/account/profile" className={tab} aria-current={current('/account/profile')} aria-label="Minha conta">
              <User className="size-[22px]" aria-hidden="true" />
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  )
}
