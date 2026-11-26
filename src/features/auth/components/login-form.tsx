import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { errorMessage } from '@/api/errors'
import { TextField } from '@/components/form/text-field'
import { Button } from '@/components/ui/button'
import { announceUnavailable } from '@/lib/coming-soon'
import { env } from '@/lib/env'
import { useLogin } from '../hooks'
import { safeRedirect, type AuthSearch } from '../redirect'
import { SocialLogin } from './social-login'

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Digite seu e-mail').pipe(z.email('Digite um e-mail válido')),
  password: z.string().min(1, 'Digite sua senha'),
})

type LoginValues = z.infer<typeof loginSchema>

export function LoginForm({ search }: { search: AuthSearch }) {
  const navigate = useNavigate()
  const login = useLogin()
  const { control, handleSubmit } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = handleSubmit((values) =>
    login.mutate(values, {
      onSuccess: () => void navigate({ href: safeRedirect(search.redirect), replace: true }),
    }),
  )

  return (
    <div className="flex flex-col gap-10 md:gap-6">
      {search.reason === 'expired' ? (
        <p role="alert" className="rounded-sm border border-primary px-3 py-2 text-sm">
          Sua sessão expirou. Entre novamente para continuar de onde parou.
        </p>
      ) : null}
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3.5 md:gap-3" aria-label="Entrar na Kurio">
        <TextField control={control} name="email" label="E-mail" hideLabel className="h-12 md:h-10" type="email" autoComplete="email" placeholder="contato@email.com" />
        <TextField control={control} name="password" label="Senha" hideLabel className="h-12 md:h-10" type="password" autoComplete="current-password" placeholder="Senha" />
        <button
          type="button"
          className="self-end text-sm text-primary hover:underline"
          onClick={() => announceUnavailable('A recuperação de senha')}
        >
          Esqueceu a senha?
        </button>
        {login.isError ? (
          <p role="alert" className="text-sm text-destructive">
            {errorMessage(login.error)}
          </p>
        ) : null}
        <Button type="submit" className="mt-6 h-[60px] text-base md:mt-3 md:h-14" disabled={login.isPending}>
          {login.isPending ? 'Entrando...' : 'Entrar'}
        </Button>
      </form>
      <SocialLogin />
      {env.enableMocks ? (
        <p className="text-center text-xs text-muted-foreground">
          Conta de demonstração: <strong>ana@kurio.dev</strong> com a senha <strong>Kurio@2026</strong>
        </p>
      ) : null}
      <p className="text-center text-sm text-tan md:hidden">
        Novo na Kurio?{' '}
        <Link to="/signup" search={search} replace className="text-primary hover:underline">
          Crie uma conta
        </Link>
      </p>
    </div>
  )
}
