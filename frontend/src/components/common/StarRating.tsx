import React, { useState } from 'react'
import { Star } from 'lucide-react'

interface StarRatingProps {
  value:      number
  onChange?:  (value: number) => void
  size?:      number
  readOnly?:  boolean
}

const StarRating: React.FC<StarRatingProps> = ({ value, onChange, size = 18, readOnly = false }) => {
  const [hover, setHover] = useState<number | null>(null)
  const display = hover ?? value

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={readOnly}
          onClick={() => onChange?.(n)}
          onMouseEnter={() => !readOnly && setHover(n)}
          onMouseLeave={() => !readOnly && setHover(null)}
          className={readOnly ? 'cursor-default' : 'cursor-pointer'}
          aria-label={`${n} estrella${n > 1 ? 's' : ''}`}
        >
          <Star
            width={size}
            height={size}
            className={display >= n ? 'text-amber-400 fill-amber-400' : 'text-neutral-300'}
          />
        </button>
      ))}
    </div>
  )
}

export default StarRating
