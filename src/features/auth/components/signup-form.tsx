import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { isApiError } from '@/api/errors'
import { TextField } from '@/components/form/text-field'
import { Button } from '@/components/ui/button'
import { useRegister } from '../hooks'
import { safeRedirect, type AuthSearch } from '../redirect'
import { SocialLogin } from './social-login'

const signupSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, 'Use pelo menos 3 caracteres')
      .max(24, 'Use no máximo 24 caracteres')
      .regex(/^[a-z0-9._]+$/i, 'Use apenas letras, números, ponto ou sublinhado'),
    email: z.string().trim().min(1, 'Digite seu e-mail').pipe(z.email('Digite um e-mail válido')),
    password: z
      .string()
      .min(8, 'A senha precisa de pelo menos 8 caracteres')
      .regex(/[A-Za-z]/, 'Inclua pelo menos uma letra')
      .regex(/\d/, 'Inclua pelo menos um número'),
    confirmPassword: z.string().min(1, 'Confirme sua senha'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'As senhas não conferem',
  })

type SignupValues = z.infer<typeof signupSchema>

export function SignupForm({ search }: { search: AuthSearch }) {
  const navigate = useNavigate()
  const register = useRegister()
  const { control, handleSubmit, setError } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { username: '', email: '', password: '', confirmPassword: '' },
  })

  const onSubmit = handleSubmit(({ username, email, password }) =>
    register.mutate(
      { username, email, password },
      {
        onSuccess: () => void navigate({ href: safeRedirect(search.redirect), replace: true }),
        onError: (error) => {
          if (!isApiError(error)) return
          for (const [field, message] of Object.entries(error.fields)) {
            if (field === 'username' || field === 'email' || field === 'password') {
              setError(field, { message }, { shouldFocus: true })
            }
          }
        },
      },
    ),
  )

  const formError = register.isError && isApiError(register.error) && Object.keys(register.error.fields).length === 0

  return (
    <div className="flex flex-col gap-10 md:gap-6">
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3.5 md:gap-3" aria-label="Criar conta na Kurio">
        <TextField control={control} name="username" label="Nome de usuário" hideLabel className="h-12 md:h-10" autoComplete="username" placeholder="Nome de usuário" />
        <TextField control={control} name="email" label="E-mail" hideLabel className="h-12 md:h-10" type="email" autoComplete="email" placeholder="Digite seu e-mail" />
        <TextField control={control} name="password" label="Senha" hideLabel className="h-12 md:h-10" type="password" autoComplete="new-password" placeholder="Senha" />
        <TextField
          control={control}
          name="confirmPassword"
          label="Confirmar senha"
          hideLabel
          className="h-12 md:h-10"
          type="password"
          autoComplete="new-password"
          placeholder="Confirmar senha"
        />
        {formError ? (
          <p role="alert" className="text-sm text-destructive">
            {register.error.message}
          </p>
        ) : null}
        <Button type="submit" className="mt-6 h-[60px] text-base md:mt-3 md:h-14" disabled={register.isPending}>
          {register.isPending ? 'Criando...' : 'Criar conta'}
        </Button>
      </form>
      <SocialLogin />
      <p className="text-center text-sm text-tan md:hidden">
        Já tem uma conta?{' '}
        <Link to="/login" search={search} replace className="text-primary hover:underline">
          Entre
        </Link>
      </p>
    </div>
  )
}
