import { PageContainer } from '@/components/layout/page-container'
import { CatalogSection, type CatalogChange } from '@/features/catalog/components/catalog-section'
import { MobileCatalogControls } from '@/features/catalog/components/mobile-catalog-controls'
import type { CatalogSearch } from '@/features/catalog/search'
import { DESKTOP_QUERY, useMediaQuery } from '@/lib/utils'
import { BlogSection } from './blog-section'
import { HeroCarousel } from './hero-carousel'
import { PromoBanners } from './promo-banners'

interface HomeViewProps {
  search: CatalogSearch
  onChange: CatalogChange
}

export function HomeView({ search, onChange }: HomeViewProps) {
  const isDesktop = useMediaQuery(DESKTOP_QUERY)

  return (
    <PageContainer className="flex flex-col gap-4 pt-10 md:gap-24 md:pt-8">
      {isDesktop ? null : <MobileCatalogControls search={search} onChange={onChange} />}
      <HeroCarousel />
      <CatalogSection search={search} onChange={onChange} showMobileControls={false} />
      <PromoBanners />
      <BlogSection />
    </PageContainer>
  )
}
