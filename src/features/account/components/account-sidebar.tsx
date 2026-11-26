import { Link, useNavigate } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import activityIcon from '@/assets/icons/activity.svg'
import dangerIcon from '@/assets/icons/danger.svg'
import downloadIcon from '@/assets/icons/download.svg'
import locationIcon from '@/assets/icons/location.svg'
import logoutIcon from '@/assets/icons/logout.svg'
import loveIcon from '@/assets/icons/love-icon.svg'
import offersIcon from '@/assets/icons/offers.svg'
import profileIcon from '@/assets/icons/profile.svg'
import { useLogout } from '@/features/auth/hooks'
import { announceUnavailable } from '@/lib/coming-soon'

const itemClass =
  'flex h-[45px] w-full items-center gap-3 border-l-4 border-transparent px-4 text-[15px] text-highlight transition-colors hover:text-primary aria-[current=page]:border-primary aria-[current=page]:font-bold aria-[current=page]:text-highlight'

function Icon({ src }: { src: string }) {
  return <img src={src} alt="" width={18} height={18} className="size-[18px] object-contain" />
}

function UnavailableItem({ icon, label }: { icon: string; label: string }) {
  return (
    <li>
      <button type="button" className={itemClass} onClick={() => announceUnavailable(label)}>
        <Icon src={icon} />
        {label}
      </button>
    </li>
  )
}

function NavItem({ to, icon, children }: { to: '/account/profile' | '/account/wallets' | '/account/favorites'; icon: string; children: ReactNode }) {
  return (
    <li>
      <Link to={to} className={itemClass} activeProps={{ 'aria-current': 'page' }}>
        <Icon src={icon} />
        {children}
      </Link>
    </li>
  )
}

export function AccountSidebar() {
  const logout = useLogout()
  const navigate = useNavigate()

  function handleLogout() {
    logout.mutate(undefined, { onSettled: () => void navigate({ to: '/', replace: true }) })
  }

  return (
    <nav aria-label="Minha conta" className="bg-card pt-2 pb-2">
      <h2 className="px-[10px] pt-2.5 pb-2 text-lg font-bold">Meu perfil</h2>
      <ul className="flex gap-1 overflow-x-auto md:flex-col md:gap-0">
        <NavItem to="/account/profile" icon={profileIcon}>
          Dados do perfil
        </NavItem>
        <NavItem to="/account/wallets" icon={locationIcon}>
          Carteiras
        </NavItem>
        <UnavailableItem icon={activityIcon} label="Atividade" />
        <NavItem to="/account/favorites" icon={loveIcon}>
          Lista de interesse
        </NavItem>
        <UnavailableItem icon={offersIcon} label="Ofertas" />
        <UnavailableItem icon={downloadIcon} label="Arquivos baixados" />
        <UnavailableItem icon={dangerIcon} label="Suporte" />
      </ul>
      <div className="mt-1 border-t border-border">
        <button type="button" className={`${itemClass} font-bold text-primary`} onClick={handleLogout} disabled={logout.isPending}>
          <Icon src={logoutIcon} />
          Sair
        </button>
      </div>
    </nav>
  )
}
