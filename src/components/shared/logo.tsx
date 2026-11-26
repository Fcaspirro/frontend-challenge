import { Link } from '@tanstack/react-router'
import wordmark from '@/assets/icons/kurio-wordmark.svg'
import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  size?: 'sm' | 'lg'
}

export function Logo({ className, size = 'sm' }: LogoProps) {
  const dimensions = size === 'lg' ? { width: 110, height: 26 } : { width: 47, height: 11 }

  return (
    <Link to="/" className={cn('inline-flex items-center', className)} aria-label="Kurio, página inicial">
      <img src={wordmark} alt="" {...dimensions} />
    </Link>
  )
}
