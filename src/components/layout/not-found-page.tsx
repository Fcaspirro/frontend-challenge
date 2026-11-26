import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { PageContainer } from './page-container'

interface NotFoundPageProps {
  title?: string
  description?: string
}

export function NotFoundPage({
  title = 'Página não encontrada',
  description = 'O endereço que você abriu não existe ou foi movido.',
}: NotFoundPageProps) {
  return (
    <PageContainer className="flex flex-col items-center gap-4 py-24 text-center">
      <p className="text-5xl font-bold text-primary" aria-hidden="true">
        404
      </p>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="max-w-md text-sm text-muted-foreground">{description}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link to="/">Voltar para o início</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/market">Explorar o mercado</Link>
        </Button>
      </div>
    </PageContainer>
  )
}
