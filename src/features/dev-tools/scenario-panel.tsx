import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useCart } from '@/features/cart/hooks'
import { percentOfEth, sumEth } from '@/lib/eth'

interface MockState {
  scenario: string
  scenarios: Array<{ id: string; label: string; description: string }>
  realtimeSubscribers: number
}

const CLIENT_STORAGE_KEYS = ['kurio:session-token', 'kurio:guest-id', 'kurio:checkout-attempt']

async function control(path: string, init?: RequestInit) {
  const response = await fetch(`/__mock${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: { message?: string } } | null
    throw new Error(body?.error?.message ?? 'Ação de simulação falhou.')
  }
  return response.status === 204 ? null : response.json()
}

export default function ScenarioPanel() {
  const queryClient = useQueryClient()
  const { data: cart } = useCart()
  const [open, setOpen] = useState(false)
  const state = useQuery({
    queryKey: ['mock-control'],
    queryFn: () => control('/state') as Promise<MockState>,
    enabled: open,
    staleTime: 0,
  })
  const firstLine = cart?.items[0]

  async function run(action: () => Promise<unknown>, success: string) {
    try {
      await action()
      toast.info(success)
      await state.refetch()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Ação de simulação falhou.')
    }
  }

  async function changeScenario(scenario: string) {
    await run(() => control('/scenario', { method: 'PUT', body: JSON.stringify({ scenario }) }), 'Cenário aplicado.')
    await queryClient.invalidateQueries()
  }

  async function resetAll() {
    await control('/reset', { method: 'POST' })
    for (const key of CLIENT_STORAGE_KEYS) localStorage.removeItem(key)
    sessionStorage.clear()
    window.location.assign('/')
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          className="fixed z-50 border border-primary bg-background py-2 font-bold text-primary shadow-lg max-md:top-1/3 max-md:right-0 max-md:rounded-l-md max-md:border-r-0 max-md:px-2 max-md:text-[11px] md:bottom-4 md:left-3 md:rounded-full md:px-3 md:text-xs"
        >
          Cenários de teste
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[92vw] max-w-md overflow-y-auto border-border bg-background">
        <SheetHeader>
          <SheetTitle>Simulação da API</SheetTitle>
          <SheetDescription>
            Os cenários mudam as respostas do MSW e os eventos do Socket.IO. Nada aqui altera a interface diretamente.
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-6 px-4 pb-8">
          <section aria-labelledby="cenarios-titulo" className="flex flex-col gap-3">
            <h3 id="cenarios-titulo" className="text-sm font-bold">
              Cenário ativo
            </h3>
            {state.data ? (
              <RadioGroup value={state.data.scenario} onValueChange={(value) => void changeScenario(value)} aria-label="Cenários disponíveis">
                {state.data.scenarios.map((scenario) => (
                  <label key={scenario.id} htmlFor={`cenario-${scenario.id}`} className="flex cursor-pointer gap-3 rounded-sm border border-border p-3">
                    <RadioGroupItem id={`cenario-${scenario.id}`} value={scenario.id} className="mt-0.5" />
                    <span className="flex flex-col gap-1">
                      <span className="text-sm font-bold">{scenario.label}</span>
                      <span className="text-xs text-muted-foreground">{scenario.description}</span>
                    </span>
                  </label>
                ))}
              </RadioGroup>
            ) : (
              <p className="text-sm text-muted-foreground">Carregando cenários...</p>
            )}
          </section>

          <section aria-labelledby="eventos-titulo" className="flex flex-col gap-2">
            <h3 id="eventos-titulo" className="text-sm font-bold">
              Eventos em tempo real
            </h3>
            <p className="text-xs text-muted-foreground">
              Conexões ativas: {state.data?.realtimeSubscribers ?? 0}. As ações usam o primeiro item do carrinho.
            </p>
            <Button
              variant="outline"
              disabled={!firstLine}
              onClick={() =>
                firstLine &&
                void run(
                  () =>
                    control(`/nfts/${firstLine.nftId}`, {
                      method: 'POST',
                      body: JSON.stringify({ price: sumEth([firstLine.unitPrice, percentOfEth(firstLine.unitPrice, 10)]) }),
                    }),
                  'Preço alterado em +10% e evento nft.updated emitido.',
                )
              }
            >
              Subir preço do item em 10%
            </Button>
            <Button
              variant="outline"
              disabled={!firstLine}
              onClick={() =>
                firstLine &&
                void run(
                  () =>
                    control(`/nfts/${firstLine.nftId}`, {
                      method: 'POST',
                      body: JSON.stringify({ editionId: firstLine.editionId, available: 0 }),
                    }),
                  'Edição esgotada e evento nft.updated emitido.',
                )
              }
            >
              Esgotar a edição do item
            </Button>
            <Button variant="outline" onClick={() => void run(() => control('/events/duplicate', { method: 'POST' }), 'Último evento reenviado.')}>
              Reenviar o último evento
            </Button>
            <Button variant="outline" onClick={() => void run(() => control('/events/stale', { method: 'POST' }), 'Evento com versão antiga enviado.')}>
              Enviar evento antigo
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                void run(
                  () => control('/realtime/drop', { method: 'POST', body: JSON.stringify({ durationMs: 5000 }) }),
                  'Tempo real desconectado por 5 segundos.',
                )
              }
            >
              Derrubar o tempo real por 5s
            </Button>
          </section>

          <section aria-labelledby="sessao-titulo" className="flex flex-col gap-2">
            <h3 id="sessao-titulo" className="text-sm font-bold">
              Sessão e dados
            </h3>
            <Button variant="outline" onClick={() => void run(() => control('/session/expire', { method: 'POST' }), 'Sessões expiradas no servidor.')}>
              Expirar a sessão
            </Button>
            <Button variant="destructive" onClick={() => void resetAll()}>
              Restaurar todos os dados
            </Button>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  )
}
