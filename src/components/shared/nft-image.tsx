import type { Image } from '@/api/contracts'
import { cn } from '@/lib/utils'

interface NftImageProps {
  image: Image
  size: number
  priority?: boolean
  decorative?: boolean
  className?: string
}

export function NftImage({ image, size, priority = false, decorative = false, className }: NftImageProps) {
  return (
    <img
      src={image.src}
      alt={decorative ? '' : image.alt}
      width={size}
      height={size}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
      className={cn('aspect-square size-full rounded-lg object-cover', className)}
    />
  )
}
