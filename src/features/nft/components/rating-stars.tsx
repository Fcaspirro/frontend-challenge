import emptyStar from '@/assets/icons/empty-star.svg'
import fillStar from '@/assets/icons/fill-star.svg'

export function RatingStars({ rating }: { rating: number }) {
  const rounded = Math.round(rating)

  return (
    <span className="inline-flex items-center gap-1" role="img" aria-label={`Nota ${rating.toFixed(1)} de 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <img key={index} src={index < rounded ? fillStar : emptyStar} alt="" width={13} height={12} />
      ))}
    </span>
  )
}
