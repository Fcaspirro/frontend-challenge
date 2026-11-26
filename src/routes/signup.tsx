import { createFileRoute, redirect } from '@tanstack/react-router'
import { sessionQueryOptions } from '@/features/auth/api'
import { AuthDialog } from '@/features/auth/components/auth-dialog'
import { SignupForm } from '@/features/auth/components/signup-form'
import { authSearchSchema, safeRedirect } from '@/features/auth/redirect'

export const Route = createFileRoute('/signup')({
  validateSearch: authSearchSchema,
  beforeLoad: async ({ context, search }) => {
    const session = await context.queryClient.ensureQueryData(sessionQueryOptions)
    if (session) throw redirect({ href: safeRedirect(search.redirect) })
  },
  head: () => ({ meta: [{ title: 'Criar conta | Kurio' }] }),
  component: SignupPage,
})

function SignupPage() {
  const search = Route.useSearch()

  return (
    <AuthDialog
      mode="signup"
      search={search}
      title="Criar perfil de colecionador"
      description="Crie seu perfil de colecionador e conecte uma carteira quando quiser."
    >
      <SignupForm search={search} />
    </AuthDialog>
  )
}
