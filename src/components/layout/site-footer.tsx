import { Link } from '@tanstack/react-router'
import facebook from '@/assets/icons/facebook.svg'
import instagram from '@/assets/icons/instagram.svg'
import linkedin from '@/assets/icons/linkedin.svg'
import twitter from '@/assets/icons/twitter.svg'
import youtube from '@/assets/icons/youtube.svg'
import { Logo } from '@/components/shared/logo'
import { WalletsBadge } from '@/components/shared/wallets-badge'
import { CATEGORY_LABELS } from '@/features/catalog/labels'
import { announceUnavailable } from '@/lib/coming-soon'
import { NewsletterForm } from './newsletter-form'
import { PageContainer } from './page-container'

const FEATURES = [
  {
    letter: 'W',
    title: 'Segurança da carteira',
    text: 'Proteja sua carteira e colecione arte digital verificada com confiança.',
  },
  {
    letter: 'C',
    title: 'Criadores em destaque',
    text: 'Conheça artistas, estúdios e comunidades que moldam a cultura digital na rede.',
  },
  {
    letter: 'D',
    title: 'Alertas de lançamentos',
    text: 'Receba calendários de cunhagem, novidades de listas de acesso e análises do mercado.',
  },
]

const SOCIAL = [
  { label: 'Facebook', href: 'https://www.facebook.com', icon: facebook },
  { label: 'Instagram', href: 'https://www.instagram.com', icon: instagram },
  { label: 'Twitter', href: 'https://twitter.com', icon: twitter },
  { label: 'LinkedIn', href: 'https://www.linkedin.com', icon: linkedin },
  { label: 'YouTube', href: 'https://www.youtube.com', icon: youtube },
]

const HELP_LINKS = ['Central de ajuda', 'Como comprar NFTs', 'Carteira e segurança', 'Política do mercado', 'Denunciar item']
const FOOTER_CATEGORIES = ['digital-art', 'photography', 'music', '3d-art', 'utility'] as const

const linkClass = 'text-sm text-foreground hover:text-primary'
const headingClass = 'mb-3 text-base font-bold'

export function SiteFooter() {
  return (
    <footer className="mt-24 pb-28 md:pb-6">
      <PageContainer>
        <div className="overflow-hidden bg-card">
          <div className="grid gap-8 px-6 py-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:px-14">
            {FEATURES.map((feature) => (
              <div key={feature.letter} className="lg:border-r lg:border-primary lg:pr-6 lg:not-first:pl-4">
                <span
                  aria-hidden="true"
                  className="mb-4 flex size-15 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground"
                >
                  {feature.letter}
                </span>
                <h2 className="mb-2 text-base font-bold">{feature.title}</h2>
                <p className="text-sm leading-relaxed text-tan">{feature.text}</p>
              </div>
            ))}
            <div className="lg:pl-4">
              <h2 className="mb-4 text-base leading-tight font-bold">Antecipe-se ao próximo lançamento</h2>
              <NewsletterForm />
              <p className="mt-3 text-xs leading-relaxed text-tan">
                Receba lançamentos selecionados, histórias de criadores e novidades do mercado.
              </p>
            </div>
          </div>

          <div className="grid gap-3 bg-surface-strong px-6 py-6 text-sm sm:grid-cols-2 lg:grid-cols-4 lg:items-center lg:px-6">
            <Logo />
            <p>Feito para colecionadores, criadores e cultura</p>
            <a href="mailto:contato@email.com" className="hover:text-primary">
              contato@email.com
            </a>
            <a href="tel:+551140028922" className="hover:text-primary">
              +55 11 4002 8922
            </a>
          </div>

          <div className="grid gap-8 px-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
            <nav aria-label="Meu perfil">
              <h2 className={headingClass}>Meu perfil</h2>
              <ul className="flex flex-col gap-2">
                <li><Link to="/account/profile" className={linkClass}>Meu perfil</Link></li>
                <li><Link to="/account/wallets" className={linkClass}>Minhas carteiras</Link></li>
                <li><Link to="/account/favorites" className={linkClass}>Lista de interesse</Link></li>
                <li><Link to="/cart" className={linkClass}>Meu carrinho</Link></li>
              </ul>
            </nav>
            <nav aria-label="Central de ajuda">
              <h2 className={headingClass}>Central de ajuda</h2>
              <ul className="flex flex-col gap-2">
                {HELP_LINKS.map((label) => (
                  <li key={label}>
                    <button type="button" className={linkClass} onClick={() => announceUnavailable(label)}>
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Coleções">
              <h2 className={headingClass}>Coleções</h2>
              <ul className="flex flex-col gap-2">
                {FOOTER_CATEGORIES.map((category) => (
                  <li key={category}>
                    <Link to="/market" search={{ category: [category] }} className={linkClass}>
                      {CATEGORY_LABELS[category]}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div>
              <h2 className={headingClass}>Redes sociais</h2>
              <ul className="mb-6 flex gap-2">
                {SOCIAL.map((network) => (
                  <li key={network.label}>
                    <a
                      href={network.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${network.label} (abre em nova aba)`}
                      className="block rounded-sm"
                    >
                      <img src={network.icon} alt="" width={32} height={32} loading="lazy" />
                    </a>
                  </li>
                ))}
              </ul>
              <h2 className={headingClass}>Carteiras compatíveis</h2>
              <WalletsBadge />
            </div>
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-foreground">© 2026 Kurio. Propriedade digital para todos.</p>
      </PageContainer>
    </footer>
  )
}
