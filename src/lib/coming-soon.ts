import { toast } from 'sonner'

export function announceUnavailable(feature: string) {
  toast.info(`${feature} ainda não está disponível nesta versão da Kurio.`)
}
