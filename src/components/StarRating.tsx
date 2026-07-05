import { Star, StarHalf } from 'lucide-react';

interface StarRatingProps {
  id?: string;
  rating: number;
  maxStars?: number;
  size?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

export default function StarRating({
  id = 'star-rating',
  rating,
  maxStars = 5,
  size = 16,
  interactive = false,
  onChange,
}: StarRatingProps) {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.4 && rating % 1 < 0.8;
  const roundFull = rating % 1 >= 0.8 ? fullStars + 1 : fullStars;

  for (let i = 1; i <= maxStars; i++) {
    if (interactive) {
      const isSelected = i <= rating;
      stars.push(
        <button
          key={i}
          id={`${id}-button-${i}`}
          type="button"
          onClick={() => onChange && onChange(i)}
          className="hover:scale-110 transition-transform focus:outline-none"
        >
          <Star
            className={`transition-colors`}
            size={size}
            fill={isSelected ? '#F59E0B' : 'none'}
            stroke={isSelected ? '#F59E0B' : '#9CA3AF'}
          />
        </button>
      );
    } else {
      if (i <= roundFull) {
        stars.push(
          <Star
            key={i}
            id={`${id}-star-full-${i}`}
            size={size}
            fill="#F59E0B"
            stroke="#F59E0B"
            className="shrink-0"
          />
        );
      } else if (i === roundFull + 1 && hasHalfStar) {
        stars.push(
          <StarHalf
            key={i}
            id={`${id}-star-half`}
            size={size}
            fill="#F59E0B"
            stroke="#F59E0B"
            className="shrink-0"
          />
        );
      } else {
        stars.push(
          <Star
            key={i}
            id={`${id}-star-empty-${i}`}
            size={size}
            fill="none"
            stroke="#D1D5DB"
            className="dark:stroke-zinc-600 shrink-0"
          />
        );
      }
    }
  }

  return <div id={id} className="flex items-center gap-0.5">{stars}</div>;
}
