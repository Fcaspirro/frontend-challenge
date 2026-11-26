import { Link, useRouterState } from '@tanstack/react-router'
import loginIcon from '@/assets/icons/login-icon.svg'
import { Logo } from '@/components/shared/logo'
import { Button } from '@/components/ui/button'
import { useSession } from '@/features/auth/hooks'
import { announceUnavailable } from '@/lib/coming-soon'
import { cn } from '@/lib/utils'
import { CartLink } from './cart-link'
import { PageContainer } from './page-container'
import { SearchDialog } from './search-dialog'

const MARKET_PATHS = ['/market', '/nft', '/cart', '/checkout', '/orders']

const navItem =
  'relative inline-flex h-11 items-center px-1 text-[15px] text-foreground transition-colors hover:text-primary aria-[current=page]:font-bold aria-[current=page]:text-highlight aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-0 aria-[current=page]:after:-bottom-px aria-[current=page]:after:h-0.5 aria-[current=page]:after:bg-highlight'

function AccountEntry() {
  const { user } = useSession()
  const location = useRouterState({ select: (state) => state.location.href })

  if (!user) {
    return (
      <Button asChild size="sm" className="h-7 gap-1.5 px-2 text-sm">
        <Link to="/login" search={{ redirect: location }}>
          <img src={loginIcon} alt="" width={18} height={18} />
          Entrar
        </Link>
      </Button>
    )
  }

  return (
    <Link
      to="/account/profile"
      className="inline-flex items-center gap-2 rounded-sm px-1 text-sm text-foreground hover:text-primary"
      aria-label={`Minha conta, ${user.displayName}`}
    >
      <span className="flex size-7 items-center justify-center overflow-hidden rounded-full bg-primary text-xs font-bold text-primary-foreground">
        {user.avatarUrl ? <img src={user.avatarUrl} alt="" className="size-full object-cover" /> : user.displayName.charAt(0)}
      </span>
      <span className="hidden max-w-32 truncate lg:inline">{user.displayName}</span>
    </Link>
  )
}

export function SiteHeader() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const isMarket = MARKET_PATHS.some((path) => pathname.startsWith(path))

  return (
    <header className="hidden pt-6 md:block">
      <PageContainer>
        <div className="grid h-11 grid-cols-[1fr_auto_1fr] items-center border-b border-border">
          <Logo />
          <nav aria-label="Principal">
            <ul className="flex items-center gap-8">
              <li>
                <Link to="/" className={navItem} aria-current={pathname === '/' ? 'page' : undefined}>
                  Início
                </Link>
              </li>
              <li>
                <Link to="/market" className={navItem} aria-current={isMarket ? 'page' : undefined}>
                  Mercado
                </Link>
              </li>
              <li>
                <button type="button" className={cn(navItem)} onClick={() => announceUnavailable('A área de criadores')}>
                  Criadores
                </button>
              </li>
              <li>
                <button type="button" className={navItem} onClick={() => announceUnavailable('O conteúdo educativo')}>
                  Aprenda
                </button>
              </li>
            </ul>
          </nav>
          <div className="flex items-center justify-end gap-3">
            <SearchDialog />
            <CartLink />
            <AccountEntry />
          </div>
        </div>
      </PageContainer>
    </header>
  )
}
