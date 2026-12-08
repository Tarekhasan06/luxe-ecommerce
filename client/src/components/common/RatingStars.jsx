import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

const RatingStars = ({ rating = 0, size = 14, showValue = false, count }) => {
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.5;
  const empty = 5 - full - (hasHalf ? 1 : 0);

  return (
    <div className="flex items-center gap-1">
      <div className="flex text-gold-400">
        {Array.from({ length: full }).map((_, i) => (
          <FaStar key={`f${i}`} size={size} />
        ))}
        {hasHalf && <FaStarHalfAlt size={size} />}
        {Array.from({ length: empty }).map((_, i) => (
          <FaRegStar key={`e${i}`} size={size} className="text-ink-600" />
        ))}
      </div>
      {showValue && <span className="text-xs text-ink-400">{rating.toFixed(1)}</span>}
      {typeof count === 'number' && <span className="text-xs text-ink-500">({count})</span>}
    </div>
  );
};

export default RatingStars;
