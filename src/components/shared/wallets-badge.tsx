import { cn } from '@/lib/utils'

export function WalletsBadge({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm border border-border bg-accent px-2 py-1 text-[8px] font-bold tracking-wide text-primary uppercase',
        className,
      )}
    >
      <span>MetaMask</span>
      <span aria-hidden="true">•</span>
      <span>WalletConnect</span>
      <span aria-hidden="true">•</span>
      <span>Coinbase</span>
    </p>
  )
}
