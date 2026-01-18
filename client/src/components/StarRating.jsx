import { useState } from 'react'

export default function StarRating({ value, onChange, label }) {
  const [hover, setHover] = useState(0)

  return (
    <div className="mb-4">
      <label className="block text-gray-300 text-sm font-medium mb-2">{label}</label>
      <div className="star-rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            className={`star text-3xl ${
              star <= (hover || value) ? 'filled' : 'empty'
            }`}
          >
            ★
          </button>
        ))}
        <span className="ml-3 text-gray-400 text-sm self-center">
          {value > 0 ? `${value}/5` : ''}
        </span>
      </div>
    </div>
  )
}
