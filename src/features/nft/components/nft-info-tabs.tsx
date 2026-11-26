import type { NftDetail } from '@/api/contracts'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CHAIN_LABELS } from '@/features/catalog/labels'
import { shortAddress } from '@/lib/format'
import { RatingStars } from './rating-stars'

const dateFormatter = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })

const triggerClass =
  'h-auto flex-initial min-w-0 whitespace-normal text-left rounded-none border-0 border-b-2 border-transparent bg-transparent px-0 pb-2 text-[15px] font-normal text-foreground shadow-none data-[state=active]:border-highlight data-[state=active]:bg-transparent data-[state=active]:font-bold data-[state=active]:text-highlight data-[state=active]:shadow-none'

export function NftInfoTabs({ nft }: { nft: NftDetail }) {
  return (
    <Tabs defaultValue="detalhes" className="gap-0">
      <TabsList className="h-auto w-full justify-start gap-6 rounded-none border-b border-border bg-transparent p-0">
        <TabsTrigger value="detalhes" className={triggerClass}>
          Detalhes do NFT
        </TabsTrigger>
        <TabsTrigger value="avaliacoes" className={triggerClass}>
          Avaliações de colecionadores ({nft.reviews.length})
        </TabsTrigger>
      </TabsList>
      <TabsContent value="detalhes" className="flex flex-col gap-4 pt-4 text-sm leading-6 text-tan">
        {nft.description.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <dl className="flex flex-col gap-3">
          <div>
            <dt className="font-bold text-foreground">Rede:</dt>
            <dd>
              Cunhado na {CHAIN_LABELS[nft.chain]} com procedência imutável e metadados armazenados no {nft.contract.storage}.
            </dd>
          </div>
          <div>
            <dt className="font-bold text-foreground">Contrato:</dt>
            <dd>
              Direitos autorais do criador: {nft.contract.royaltiesPercent}% nas vendas secundárias, pagos automaticamente pelos mercados compatíveis.
            </dd>
          </div>
          <div>
            <dt className="font-bold text-foreground">Direitos autorais:</dt>
            <dd>
              {shortAddress(nft.contract.address)} • Contrato inteligente {nft.contract.standard} verificado.
            </dd>
          </div>
        </dl>
      </TabsContent>
      <TabsContent value="avaliacoes" className="pt-4">
        <ul className="flex flex-col gap-4">
          {nft.reviews.map((review) => (
            <li key={review.id} className="rounded-sm bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold">{review.author}</p>
                <RatingStars rating={review.rating} />
              </div>
              <p className="mt-2 text-sm text-tan">{review.comment}</p>
              <p className="mt-2 text-xs text-muted-foreground">{dateFormatter.format(new Date(review.createdAt))}</p>
            </li>
          ))}
        </ul>
      </TabsContent>
    </Tabs>
  )
}
