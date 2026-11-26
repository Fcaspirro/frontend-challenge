import { createFileRoute, redirect } from '@tanstack/react-router'
import { sessionQueryOptions } from '@/features/auth/api'
import { AuthDialog } from '@/features/auth/components/auth-dialog'
import { LoginForm } from '@/features/auth/components/login-form'
import { authSearchSchema, safeRedirect } from '@/features/auth/redirect'

export const Route = createFileRoute('/login')({
  validateSearch: authSearchSchema,
  beforeLoad: async ({ context, search }) => {
    const session = await context.queryClient.ensureQueryData(sessionQueryOptions)
    if (session) throw redirect({ href: safeRedirect(search.redirect) })
  },
  head: () => ({ meta: [{ title: 'Entrar | Kurio' }] }),
  component: LoginPage,
})

function LoginPage() {
  const search = Route.useSearch()

  return (
    <AuthDialog
      mode="login"
      search={search}
      title="Entrar"
      description="Entre para gerenciar sua carteira, coleção e perfil de criador."
    >
      <LoginForm search={search} />
    </AuthDialog>
  )
}
