import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { FiTrash2, FiCheck, FiX } from 'react-icons/fi';
import { reviewApi } from '../../api/orderApi';
import RatingStars from '../../components/common/RatingStars';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { PageLoader } from '../../components/common/Loader';
import { formatDate } from '../../utils/format';

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await reviewApi.getAll();
      setReviews(data.reviews);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleModerate = async (id, isApproved) => {
    try {
      const data = await reviewApi.moderate(id, isApproved);
      setReviews((prev) => prev.map((r) => (r._id === id ? { ...r, isApproved: data.review.isApproved } : r)));
      toast.success(isApproved ? 'Review approved' : 'Review hidden');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    try {
      await reviewApi.remove(deleteTarget._id);
      toast.success('Review deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <Helmet>
        <title>Manage Reviews — Habijabi Admin</title>
      </Helmet>

      <h1 className="text-2xl sm:text-3xl font-display font-semibold text-ink-50 mb-6">Reviews</h1>

      <div className="flex flex-col gap-4">
        {reviews.map((review) => (
          <div key={review._id} className="card p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
            <div className="flex items-center gap-3 sm:w-48 shrink-0">
              <img src={review.product?.images?.[0]} alt="" className="w-12 h-12 rounded-lg object-cover bg-ink-800" />
              <div className="min-w-0">
                <p className="text-sm text-ink-100 line-clamp-2">{review.product?.name}</p>
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <RatingStars rating={review.rating} size={13} />
                <span className="text-xs text-ink-500">by {review.user?.name} · {formatDate(review.createdAt)}</span>
                {review.isApproved ? (
                  <span className="badge bg-green-500/15 text-green-400 border border-green-500/25 text-[10px]">Visible</span>
                ) : (
                  <span className="badge-red text-[10px]">Hidden</span>
                )}
              </div>
              {review.title && <p className="font-medium text-ink-100 mt-1.5 text-sm">{review.title}</p>}
              <p className="text-sm text-ink-400 mt-1 line-clamp-2">{review.comment}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {review.isApproved ? (
                <button onClick={() => handleModerate(review._id, false)} className="btn-secondary btn-sm !py-1.5">
                  <FiX size={13} /> Hide
                </button>
              ) : (
                <button onClick={() => handleModerate(review._id, true)} className="btn-secondary btn-sm !py-1.5">
                  <FiCheck size={13} /> Approve
                </button>
              )}
              <button onClick={() => setDeleteTarget(review)} className="p-2 rounded-lg text-ink-400 hover:text-red-400 hover:bg-ink-800">
                <FiTrash2 size={15} />
              </button>
            </div>
          </div>
        ))}
        {reviews.length === 0 && <p className="text-ink-400 text-center py-10">No reviews yet</p>}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete this review?"
        description="This will permanently remove the review and update the product's average rating."
        confirmLabel="Delete"
      />
    </div>
  );
};

export default Reviews;
