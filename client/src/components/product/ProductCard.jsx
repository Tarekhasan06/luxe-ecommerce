import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHeart, FiShoppingBag, FiEye } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../../hooks/useAuth';
import { addToCart } from '../../store/slices/cartSlice';
import { toggleWishlist, selectIsInWishlist } from '../../store/slices/wishlistSlice';
import RatingStars from '../common/RatingStars';
import PriceTag from '../common/PriceTag';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const ProductCard = ({ product, index = 0 }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const isWishlisted = useSelector(selectIsInWishlist(product._id));

  const inquiryOnly = product.price == null;
  const outOfStock = !inquiryOnly && product.stock <= 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast('Please log in to add items to your cart', { icon: '🔒' });
      navigate('/login');
      return;
    }
    if (outOfStock) return;
    dispatch(addToCart({ productId: product._id, quantity: 1 }));
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast('Please log in to use your wishlist', { icon: '🔒' });
      navigate('/login');
      return;
    }
    dispatch(toggleWishlist({ productId: product._id, isInWishlist: isWishlisted }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.05, 0.3) }}
      className="group"
    >
      <Link
        to={`/products/${product.slug}`}
        className="card relative flex flex-col overflow-hidden hover:border-gold-400/40 hover:shadow-lift transition-all duration-500 h-full"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-ink-800">
          <img
            src={product.images?.[0]}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-contain bg-white transition-transform duration-700 group-hover:scale-110"
          />
          {product.images?.[1] && (
            <img
              src={product.images[1]}
              alt=""
              loading="lazy"
              className="absolute inset-0 w-full h-full object-contain bg-white opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            />
          )}

          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {product.discountPrice && product.discountPrice < product.price && (
              <span className="badge bg-red-500 text-white text-[10px] shadow">
                -{Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
              </span>
            )}
            {product.isNewArrival && <span className="badge-accent text-[10px]">NEW</span>}
            {outOfStock && <span className="badge bg-ink-900/90 text-ink-300 text-[10px]">Sold out</span>}
          </div>

          <button
            onClick={handleWishlist}
            className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-300 ${
              isWishlisted
                ? 'bg-red-500/90 border-red-400 text-white'
                : 'bg-ink-950/50 border-ink-600/50 text-ink-100 hover:bg-ink-950/80'
            }`}
            aria-label="Toggle wishlist"
          >
            <FiHeart size={15} className={isWishlisted ? 'fill-current' : ''} />
          </button>

          {!inquiryOnly && <div className="absolute inset-x-3 bottom-3 translate-y-16 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-400 flex gap-2">
            <button
              onClick={handleAddToCart}
              disabled={outOfStock}
              className="flex-1 btn-primary !py-2.5 !px-3 text-sm disabled:opacity-40"
            >
              <FiShoppingBag size={15} />
              {outOfStock ? 'Unavailable' : 'Add to cart'}
            </button>
            <span className="w-10 h-10 shrink-0 rounded-full bg-ink-950/60 backdrop-blur-md border border-ink-600/50 flex items-center justify-center text-ink-100">
              <FiEye size={16} />
            </span>
          </div>}
        </div>

        <div className="p-4 flex flex-col gap-1.5 flex-1">
          <span className="text-[11px] uppercase tracking-wider text-ink-400">
            {product.category?.name || product.brand}
          </span>
          <h3 className="font-medium text-ink-50 line-clamp-2 leading-snug group-hover:text-gold-300 transition-colors">
            {product.name}
          </h3>
          <div className="flex items-center justify-between mt-auto pt-1">
            <PriceTag price={product.price} discountPrice={product.discountPrice} size="sm" />
          </div>
          {product.numReviews > 0 && (
            <RatingStars rating={product.rating} count={product.numReviews} size={11} />
          )}
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;
