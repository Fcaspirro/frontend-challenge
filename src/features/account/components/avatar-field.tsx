import { useRef, useState, type ChangeEvent } from 'react'
import { ImagePlus } from 'lucide-react'
import { toast } from 'sonner'
import { errorMessage } from '@/api/errors'
import { Button } from '@/components/ui/button'
import { resizeImage } from '@/lib/image'
import { useUpdateAvatar } from '../hooks'

const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp']
const MAX_FILE_BYTES = 5 * 1024 * 1024

export function AvatarField({ avatarUrl, name }: { avatarUrl: string | null; name: string }) {
  const input = useRef<HTMLInputElement>(null)
  const update = useUpdateAvatar()
  const [error, setError] = useState<string | null>(null)

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!ACCEPTED.includes(file.type)) {
      setError('Use uma imagem PNG, JPG ou WebP.')
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('A imagem precisa ter no máximo 5 MB.')
      return
    }

    setError(null)
    try {
      const dataUrl = await resizeImage(file)
      update.mutate(dataUrl, {
        onSuccess: () => toast.success('Avatar atualizado.'),
        onError: (mutationError) => setError(errorMessage(mutationError)),
      })
    } catch {
      setError('Não conseguimos ler esta imagem. Tente outro arquivo.')
    }
  }

  return (
    <div className="flex flex-col gap-2.5">
      <span id="avatar-label" className="text-[15px]">
        Avatar
      </span>
      <div className="flex items-center gap-6" role="group" aria-labelledby="avatar-label">
        <span className="flex size-[50px] items-center justify-center overflow-hidden rounded-full bg-accent text-tan ring-1 ring-border">
          {avatarUrl ? (
            <img src={avatarUrl} alt={`Avatar de ${name}`} className="size-full object-cover" />
          ) : (
            <ImagePlus className="size-[22px]" aria-hidden="true" />
          )}
        </span>
        <input ref={input} type="file" accept={ACCEPTED.join(',')} className="sr-only" onChange={handleFile} aria-label="Escolher imagem do avatar" tabIndex={-1} />
        <Button type="button" size="sm" className="h-10 w-[100px] rounded-xs" onClick={() => input.current?.click()} disabled={update.isPending}>
          {update.isPending ? 'Enviando...' : 'Alterar'}
        </Button>
        {avatarUrl ? (
          <button
            type="button"
            className="text-sm hover:text-primary"
            disabled={update.isPending}
            onClick={() => update.mutate(null, { onSuccess: () => toast.success('Avatar removido.') })}
          >
            Remover
          </button>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
