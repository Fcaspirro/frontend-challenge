import facebookIcon from '@/assets/icons/facebook-login.svg'
import googleIcon from '@/assets/icons/google-login.svg'
import { announceUnavailable } from '@/lib/coming-soon'

const PROVIDERS = [
  { label: 'Continuar com Google', icon: googleIcon, feature: 'O login com Google' },
  { label: 'Continuar com Facebook', icon: facebookIcon, feature: 'O login com Facebook' },
]

export function SocialLogin() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 text-sm md:-mx-20">
        <span className="h-px flex-1 bg-border" />
        <span>Ou continue com</span>
        <span className="h-px flex-1 bg-border" />
      </div>
      {PROVIDERS.map((provider) => (
        <button
          key={provider.label}
          type="button"
          onClick={() => announceUnavailable(provider.feature)}
          className="flex h-10 items-center justify-center gap-2 rounded-sm border border-border text-xs text-tan hover:border-primary"
        >
          <img src={provider.icon} alt="" width={20} height={20} />
          {provider.label}
        </button>
      ))}
    </div>
  )
}
