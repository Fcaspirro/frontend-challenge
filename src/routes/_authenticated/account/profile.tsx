import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import type { Profile } from '@/api/contracts'
import { isApiError } from '@/api/errors'
import { EnsField } from '@/components/form/ens-field'
import { TextField } from '@/components/form/text-field'
import { ErrorState } from '@/components/shared/state-message'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { AvatarField } from '@/features/account/components/avatar-field'
import { useChangePassword, useProfile, useUpdateProfile } from '@/features/account/hooks'

export const Route = createFileRoute('/_authenticated/account/profile')({
  head: () => ({ meta: [{ title: 'Perfil do colecionador | Kurio' }] }),
  component: ProfilePage,
})

const profileFormSchema = z
  .object({
    displayName: z.string().trim().min(2, 'Use pelo menos 2 caracteres').max(40, 'Use no máximo 40 caracteres'),
    username: z
      .string()
      .trim()
      .min(3, 'Use pelo menos 3 caracteres')
      .max(24, 'Use no máximo 24 caracteres')
      .regex(/^[a-z0-9._]+$/i, 'Use apenas letras, números, ponto ou sublinhado'),
    email: z.string().trim().min(1, 'Informe seu e-mail').pipe(z.email('Digite um e-mail válido')),
    ensName: z.string().trim().min(1, 'Informe seu nome ENS').max(40, 'Use no máximo 40 caracteres'),
    walletAlias: z.string().trim().min(2, 'Use pelo menos 2 caracteres').max(40, 'Use no máximo 40 caracteres'),
    currentPassword: z.string(),
    newPassword: z.string(),
    confirmPassword: z.string(),
  })
  .superRefine((values, context) => {
    const wantsChange = Boolean(values.currentPassword || values.newPassword || values.confirmPassword)
    if (!wantsChange) return

    if (!values.currentPassword) {
      context.addIssue({ code: 'custom', path: ['currentPassword'], message: 'Informe a senha atual' })
    }
    if (values.newPassword.length < 8 || !/[A-Za-z]/.test(values.newPassword) || !/\d/.test(values.newPassword)) {
      context.addIssue({ code: 'custom', path: ['newPassword'], message: 'Use 8 caracteres ou mais, com letras e números' })
    }
    if (values.newPassword !== values.confirmPassword) {
      context.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'As senhas não conferem' })
    }
  })

type ProfileFormValues = z.infer<typeof profileFormSchema>

const PROFILE_FIELDS = ['displayName', 'username', 'email', 'ensName', 'walletAlias'] as const

function ProfilePage() {
  const { data, isPending, isError, error, refetch } = useProfile()

  if (isPending) {
    return (
      <div className="flex flex-col gap-6" role="status" aria-label="Carregando perfil">
        <Skeleton className="h-5 w-52" />
        <div className="grid gap-6 md:grid-cols-2">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-[70px]" />
          ))}
        </div>
      </div>
    )
  }

  if (isError) return <ErrorState error={error} onRetry={() => void refetch()} />

  return <ProfileForm profile={data} />
}

function ProfileForm({ profile }: { profile: Profile }) {
  const updateProfile = useUpdateProfile()
  const changePassword = useChangePassword()
  const { control, handleSubmit, setError, reset, formState } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      displayName: profile.displayName,
      username: profile.username,
      email: profile.email,
      ensName: profile.ensName,
      walletAlias: profile.walletAlias,
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  })

  function applyApiErrors(error: unknown) {
    if (!isApiError(error)) return
    for (const [field, message] of Object.entries(error.fields)) {
      if ((PROFILE_FIELDS as readonly string[]).includes(field) || field === 'currentPassword') {
        setError(field as keyof ProfileFormValues, { message }, { shouldFocus: true })
      }
    }
    if (Object.keys(error.fields).length === 0) toast.error(error.message)
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      const saved = await updateProfile.mutateAsync({
        displayName: values.displayName,
        username: values.username,
        email: values.email,
        ensName: values.ensName,
        walletAlias: values.walletAlias,
      })

      if (values.currentPassword) {
        await changePassword.mutateAsync({ currentPassword: values.currentPassword, newPassword: values.newPassword })
      }

      reset({ ...values, ...saved, currentPassword: '', newPassword: '', confirmPassword: '' })
      toast.success(values.currentPassword ? 'Perfil e senha atualizados.' : 'Perfil atualizado.')
    } catch (error) {
      applyApiErrors(error)
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8" aria-labelledby="perfil-titulo">
      <h1 id="perfil-titulo" className="text-[15px] font-bold">
        Perfil do colecionador
      </h1>
      <div className="grid gap-x-7 gap-y-6 md:grid-cols-2">
        <TextField control={control} name="displayName" label="Nome de exibição" required autoComplete="name" />
        <TextField control={control} name="username" label="Nome de usuário" required autoComplete="username" />
        <TextField control={control} name="email" label="E-mail" required type="email" autoComplete="email" />
        <EnsField control={control} name="ensName" required />
        <TextField control={control} name="walletAlias" label="Apelido da carteira" required />
        <AvatarField avatarUrl={profile.avatarUrl} name={profile.displayName} />
      </div>

      <fieldset className="flex flex-col gap-6 md:max-w-[417px]">
        <legend className="mb-6 text-[15px] font-bold">Alterar senha</legend>
        <TextField control={control} name="currentPassword" label="Senha atual" type="password" autoComplete="current-password" />
        <TextField control={control} name="newPassword" label="Nova senha" type="password" autoComplete="new-password" />
        <TextField control={control} name="confirmPassword" label="Confirmar nova senha" type="password" autoComplete="new-password" />
      </fieldset>

      <Button type="submit" className="w-[131px] rounded-xs" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? 'Salvando...' : 'Salvar'}
      </Button>
    </form>
  )
}
