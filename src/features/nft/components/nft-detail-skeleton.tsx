import { PageContainer } from '@/components/layout/page-container'
import { Skeleton } from '@/components/ui/skeleton'

export function NftDetailSkeleton() {
  return (
    <PageContainer className="pt-6 md:pt-8" role="status" aria-label="Carregando detalhes do NFT">
      <Skeleton className="mb-3 hidden h-4 w-36 md:block" />
      <div className="grid gap-8 lg:grid-cols-[573px_1fr]">
        <div className="grid gap-4 md:grid-cols-[100px_1fr] md:gap-7">
          <div className="hidden flex-col gap-4 md:flex">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="size-[100px] rounded-lg" />
            ))}
          </div>
          <div className="rounded-md bg-card p-3 md:p-5">
            <Skeleton className="aspect-square w-full rounded-xl bg-[linear-gradient(90deg,var(--accent)_0%,var(--border)_50%,var(--accent)_100%)]" />
          </div>
        </div>
        <div className="flex flex-col gap-5">
          <Skeleton className="h-9 w-2/3" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-20 w-2/3" />
        </div>
      </div>
    </PageContainer>
  )
}
