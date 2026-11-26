import type { Order } from '@/api/contracts'
import thankYou from '@/assets/icons/thank-you.svg'
import { NftImage } from '@/components/shared/nft-image'
import { NETWORK_LABELS, PROVIDER_LABELS } from '@/features/catalog/labels'
import { compareEth, formatEth } from '@/lib/eth'
import { shortAddress } from '@/lib/format'

const dateFormatter = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })

export function OrderReceipt({ order }: { order: Order }) {
  const transaction = order.transaction
  const confirmedAt = transaction ? new Date(transaction.confirmedAt) : new Date(order.updatedAt)
  const hasDiscount = compareEth(order.summary.discount, '0') > 0

  return (
    <div className="flex flex-col">
      <div className="flex flex-col items-center gap-4 px-6 pt-6 pb-8">
        <img src={thankYou} alt="" width={80} height={80} />
        <p className="text-center text-base font-bold text-tan">Seus NFTs agora estão na sua carteira</p>
      </div>
      <dl className="grid grid-cols-2 gap-y-3 border-y border-primary px-6 py-4 text-sm sm:grid-cols-4 sm:divide-x sm:divide-primary">
        <div className="sm:pr-4">
          <dt className="font-bold text-tan">ID da transação</dt>
          <dd className="text-tan">{transaction ? shortAddress(transaction.hash) : '—'}</dd>
        </div>
        <div className="sm:px-4">
          <dt className="text-tan">Data</dt>
          <dd className="text-tan">{dateFormatter.format(confirmedAt)}</dd>
        </div>
        <div className="sm:px-4">
          <dt className="text-tan">Total</dt>
          <dd className="text-tan">{formatEth(order.summary.total)}</dd>
        </div>
        <div className="sm:pl-4">
          <dt className="font-bold text-tan">Carteira</dt>
          <dd className="text-tan">{PROVIDER_LABELS[order.wallet.provider]}</dd>
        </div>
      </dl>
      <section aria-labelledby="detalhes-transacao" className="px-6 pt-6 md:px-11">
        <h2 id="detalhes-transacao" className="text-base font-bold">
          Detalhes da transação
        </h2>
        <table className="mt-2 w-full text-left">
          <caption className="sr-only">Itens comprados no pedido {order.id}</caption>
          <thead>
            <tr className="border-b border-border text-base">
              <th scope="col" className="pb-2 font-bold">NFTs</th>
              <th scope="col" className="pb-2 text-center font-bold">Edições</th>
              <th scope="col" className="pb-2 text-right font-bold">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {order.lines.map((line) => (
              <tr key={`${line.nftId}-${line.editionId}`}>
                <td className="py-2">
                  <div className="flex items-center gap-3">
                    <NftImage image={line.image} size={70} decorative className="size-[70px] shrink-0" />
                    <div>
                      <p className="font-bold">{line.name}</p>
                      <p className="text-sm text-tan">ID do token: {line.tokenId}</p>
                    </div>
                  </div>
                </td>
                <td className="text-center text-sm text-tan">(x {line.quantity})</td>
                <td className="text-right text-lg font-bold whitespace-nowrap text-primary">{formatEth(line.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="mt-2 flex flex-col gap-2 border-b border-border pb-3">
          {hasDiscount ? (
            <div className="flex justify-between pl-[40%]">
              <dt>Desconto</dt>
              <dd>(-) {formatEth(order.summary.discount)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between pl-[30%] text-base">
            <dt>Taxa de rede</dt>
            <dd className="text-lg">{formatEth(order.summary.networkFee)}</dd>
          </div>
          <div className="flex justify-between pl-[30%] text-base font-bold">
            <dt>Total</dt>
            <dd className="text-lg text-primary">{formatEth(order.summary.total)}</dd>
          </div>
        </dl>
        <p className="mt-4 text-center text-sm leading-6 text-tan">
          Transação confirmada na {NETWORK_LABELS[order.summary.network]}. A propriedade foi transferida para sua carteira conectada e
          registrada na rede.
        </p>
      </section>
      <div className="flex flex-col items-center gap-2 px-6 pt-6 pb-8">
        {transaction ? (
          <a
            href={transaction.explorerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center rounded-sm bg-primary px-4 text-base font-bold text-primary-foreground hover:bg-highlight"
          >
            Ver no Etherscan<span className="sr-only"> (abre em nova aba, transação simulada)</span>
          </a>
        ) : null}
        <p className="text-xs text-muted-foreground">Referência e link de exploração simulados para esta demonstração.</p>
      </div>
    </div>
  )
}
