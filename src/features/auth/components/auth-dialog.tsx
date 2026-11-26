import { Link, useNavigate } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { Logo } from '@/components/shared/logo'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { HomeView } from '@/features/home/components/home-view'
import { cn } from '@/lib/utils'
import { safeRedirect, type AuthSearch } from '../redirect'

interface AuthDialogProps {
  mode: 'login' | 'signup'
  search: AuthSearch
  title: string
  description: string
  children: ReactNode
}

const noop = () => undefined

export function AuthDialog({ mode, search, title, description, children }: AuthDialogProps) {
  const navigate = useNavigate()

  function close() {
    void navigate({ href: safeRedirect(search.redirect), replace: true })
  }

  return (
    <>
      <div aria-hidden="true" className="hidden md:block">
        <HomeView search={{}} onChange={noop} />
      </div>
      <Dialog open onOpenChange={(open) => !open && close()}>
        <DialogContent
          className="inset-0 top-0 left-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-y-auto rounded-none border-none bg-background p-7 sm:max-w-none md:inset-auto md:top-[50%] md:left-[50%] md:h-auto md:max-h-[92dvh] md:w-[500px] md:translate-x-[-50%] md:translate-y-[-50%] md:rounded-sm md:border-b-[10px] md:border-b-primary md:bg-card md:p-0 md:pt-12"
          aria-describedby="auth-descricao"
        >
          <div className="mt-auto flex justify-center pt-8 pb-20 md:hidden">
            <Logo size="lg" />
          </div>
          <nav aria-label="Acesso à conta" className="hidden items-center justify-center gap-2 text-lg md:flex">
            <Link
              to="/login"
              search={search}
              replace
              className={cn('px-1', mode === 'login' ? 'text-primary' : 'text-foreground hover:text-primary')}
              aria-current={mode === 'login' ? 'page' : undefined}
            >
              Entrar
            </Link>
            <span aria-hidden="true" className="h-5 w-px bg-primary" />
            <Link
              to="/signup"
              search={search}
              replace
              className={cn('px-1', mode === 'signup' ? 'text-primary' : 'text-foreground hover:text-primary')}
              aria-current={mode === 'signup' ? 'page' : undefined}
            >
              Criar conta
            </Link>
          </nav>
          <DialogTitle className="text-center text-xl font-bold md:sr-only">{title}</DialogTitle>
          <DialogDescription id="auth-descricao" className="mt-4 hidden px-12 text-center text-sm text-foreground md:block">
            {description}
          </DialogDescription>
          <div className="mt-10 mb-auto md:mt-6 md:mb-0 md:px-20 md:pb-12">{children}</div>
        </DialogContent>
      </Dialog>
    </>
  )
}
