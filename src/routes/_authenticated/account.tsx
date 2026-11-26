import { createFileRoute, Outlet } from '@tanstack/react-router'
import { MobileScreenHeader } from '@/components/layout/mobile-screen-header'
import { PageContainer } from '@/components/layout/page-container'
import { AccountSidebar } from '@/features/account/components/account-sidebar'

export const Route = createFileRoute('/_authenticated/account')({
  component: AccountLayout,
})

function AccountLayout() {
  return (
    <PageContainer className="pb-24 md:pt-8 md:pb-0">
      <MobileScreenHeader title="Minha conta" />
      <div className="grid gap-7 md:grid-cols-[220px_1fr] lg:grid-cols-[310px_1fr]">
        <div className="md:self-start">
          <AccountSidebar />
        </div>
        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </PageContainer>
  )
}
