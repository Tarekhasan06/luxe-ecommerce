import RatingStars from '../common/RatingStars';
import { formatDate } from '../../utils/format';
import { FiCheckCircle } from 'react-icons/fi';

const ReviewList = ({ reviews }) => {
  if (!reviews?.length) {
    return (
      <div className="text-center py-10 text-ink-400">
        No reviews yet. Be the first to share your experience!
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {reviews.map((review) => (
        <div key={review._id} className="card p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gold-gradient flex items-center justify-center text-ink-950 font-semibold">
                {review.user?.name?.[0]?.toUpperCase() || '?'}
              </div>
              <div>
                <p className="font-medium text-ink-50 flex items-center gap-1.5">
                  {review.user?.name || 'Anonymous'}
                  {review.isVerifiedPurchase && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-accent-400">
                      <FiCheckCircle size={11} /> Verified Purchase
                    </span>
                  )}
                </p>
                <p className="text-xs text-ink-500">{formatDate(review.createdAt)}</p>
              </div>
            </div>
            <RatingStars rating={review.rating} size={13} />
          </div>
          {review.title && <p className="font-medium text-ink-100 mt-3">{review.title}</p>}
          <p className="text-ink-300 mt-1.5 leading-relaxed text-sm">{review.comment}</p>
        </div>
      ))}
    </div>
  );
};

export default ReviewList;
