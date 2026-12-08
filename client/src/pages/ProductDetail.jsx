import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { FiHeart, FiShoppingBag, FiCheck, FiMessageCircle, FiChevronRight } from 'react-icons/fi';
import toast from 'react-hot-toast';

import { productApi } from '../api/productApi';
import { useAuth } from '../hooks/useAuth';
import { addToCart } from '../store/slices/cartSlice';
import { toggleWishlist, selectIsInWishlist } from '../store/slices/wishlistSlice';
import RatingStars from '../components/common/RatingStars';
import PriceTag from '../components/common/PriceTag';
import QuantitySelector from '../components/common/QuantitySelector';
import ReviewForm from '../components/product/ReviewForm';
import ReviewList from '../components/product/ReviewList';
import ProductGrid from '../components/product/ProductGrid';
import { PageLoader } from '../components/common/Loader';

import { messenger } from '../utils/shop';

const TABS = ['Description', 'Reviews'];

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [eligibility, setEligibility] = useState(null);
  const [activeTab, setActiveTab] = useState('Description');
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  const isWishlisted = useSelector(product ? selectIsInWishlist(product._id) : () => false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setProduct(null);
    setActiveImage(0);
    setQuantity(1);

    productApi
      .getBySlug(slug)
      .then(async (data) => {
        if (cancelled) return;
        setProduct(data.product);
        const [reviewData, relatedData] = await Promise.all([
          productApi.getReviews(data.product._id),
          productApi.getRelated(data.product._id),
        ]);
        if (cancelled) return;
        setReviews(reviewData.reviews);
        setRelated(relatedData.related);

        if (isAuthenticated) {
          productApi
            .getReviewEligibility(data.product._id)
            .then((e) => !cancelled && setEligibility(e))
            .catch(() => {});
        }
      })
      .catch(() => toast.error('Product not found'))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, isAuthenticated]);

  if (loading) return <PageLoader />;
  if (!product) {
    return (
      <div className="container-page py-20 text-center">
        <h2 className="text-2xl font-display">Product not found</h2>
        <Link to="/shop" className="btn-primary mt-6 inline-flex">
          Back to Shop
        </Link>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast('Please log in to add items to your cart', { icon: '🔒' });
      navigate('/login');
      return;
    }
    setAddingToCart(true);
    await dispatch(addToCart({ productId: product._id, quantity }));
    setAddingToCart(false);
  };

  const handleWishlist = () => {
    if (!isAuthenticated) {
      toast('Please log in to use your wishlist', { icon: '🔒' });
      navigate('/login');
      return;
    }
    dispatch(toggleWishlist({ productId: product._id, isInWishlist: isWishlisted }));
  };

  return (
    <div className="container-page py-10">
      <Helmet>
        <title>{product.name} — Habijabi</title>
      </Helmet>

      <div className="flex items-center gap-2 text-sm text-ink-400 mb-8 flex-wrap">
        <Link to="/" className="hover:text-gold-300">Home</Link>
        <FiChevronRight size={14} />
        <Link to="/shop" className="hover:text-gold-300">Shop</Link>
        <FiChevronRight size={14} />
        {product.category?.name && (
          <>
            <Link to={`/shop?category=${product.category.slug}`} className="hover:text-gold-300">
              {product.category.name}
            </Link>
            <FiChevronRight size={14} />
          </>
        )}
        <span className="text-ink-200 truncate">{product.name}</span>
      </div>

      <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
        {/* Gallery */}
        <div>
          <motion.div
            key={activeImage}
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 1 }}
            className="aspect-square rounded-2xl overflow-hidden border border-ink-700/60 bg-ink-800"
          >
            <img
              src={product.images[activeImage]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </motion.div>
          {product.images.length > 1 && (
            <div className="flex gap-3 mt-4 overflow-x-auto scrollbar-thin pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`w-20 h-20 shrink-0 rounded-xl overflow-hidden border-2 transition-colors ${
                    activeImage === idx ? 'border-gold-400' : 'border-ink-700 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <span className="text-xs uppercase tracking-wider text-ink-400">
            {product.brand}
          </span>
          <h1 className="text-3xl sm:text-4xl font-display font-semibold text-ink-50 mt-2">
            {product.name}
          </h1>

          <div className="flex items-center gap-3 mt-3">
            <RatingStars rating={product.rating} size={16} />
            <span className="text-sm text-ink-400">
              {product.numReviews} review{product.numReviews !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="mt-6">
            <PriceTag price={product.price} discountPrice={product.discountPrice} size="lg" />
          </div>

          <p className="text-ink-300 mt-5 leading-relaxed">{product.shortDescription || product.description}</p>

          {product.price != null && <div className="mt-5 flex items-center gap-2">
            {outOfStock ? (
              <span className="badge-red">Out of stock</span>
            ) : product.stock <= 10 ? (
              <span className="badge-gold">Only {product.stock} left in stock</span>
            ) : (
              <span className="badge bg-green-500/15 text-green-400 border border-green-500/25">
                <FiCheck size={12} /> In Stock
              </span>
            )}
          </div>}

          {product.attributes?.length > 0 && (
            <div className="mt-6 flex flex-col gap-2">
              {product.attributes.map((attr, i) => (
                <p key={i} className="text-sm text-ink-400">
                  <span className="text-ink-200 font-medium">{attr.name}:</span> {attr.value}
                </p>
              ))}
            </div>
          )}

          <div className="flex items-center gap-4 mt-8">
            {product.price == null ? (
              <a href={messenger} className="btn-primary"><FiMessageCircle /> Ask Habijabi for a price</a>
            ) : (<>
            <QuantitySelector value={quantity} onChange={setQuantity} max={product.stock || 1} />
            <button
              onClick={handleAddToCart}
              disabled={outOfStock || addingToCart}
              className="btn-primary flex-1 sm:flex-initial sm:px-10"
            >
              <FiShoppingBag />
              {outOfStock ? 'Out of Stock' : addingToCart ? 'Adding…' : 'Add to Cart'}
            </button>
            </>)}
            <button aria-label="Toggle wishlist"
              onClick={handleWishlist}
              className={`w-12 h-12 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
                isWishlisted
                  ? 'bg-red-500/90 border-red-400 text-white'
                  : 'border-ink-600 text-ink-300 hover:text-red-400 hover:border-red-400/50'
              }`}
            >
              <FiHeart className={isWishlisted ? 'fill-current' : ''} />
            </button>
          </div>

        </div>
      </div>

      {/* Tabs */}
      <div className="mt-16">
        <div className="flex gap-8 border-b border-ink-700/60">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-4 font-medium text-sm relative transition-colors ${
                activeTab === tab ? 'text-gold-300' : 'text-ink-400 hover:text-ink-200'
              }`}
            >
              {tab === 'Reviews' ? `Reviews (${reviews.length})` : tab}
              {activeTab === tab && (
                <motion.div layoutId="tab-underline" className="absolute -bottom-px left-0 right-0 h-0.5 bg-gold-gradient" />
              )}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="py-8 max-w-3xl"
          >
            {activeTab === 'Description' ? (
              <p className="text-ink-300 leading-relaxed whitespace-pre-line">{product.description}</p>
            ) : (
              <div className="flex flex-col gap-8">
                {isAuthenticated && eligibility?.eligible && (
                  <ReviewForm
                    productId={product._id}
                    onSubmitted={(review) => {
                      setReviews((prev) => [review, ...prev]);
                      setEligibility({ eligible: false, reason: 'already_reviewed' });
                    }}
                  />
                )}
                {isAuthenticated && eligibility && !eligibility.eligible && eligibility.reason === 'no_delivered_purchase' && (
                  <p className="text-sm text-ink-400 bg-ink-900 border border-ink-700 rounded-xl p-4">
                    Only customers who have purchased and received this product can leave a review.
                  </p>
                )}
                <ReviewList reviews={reviews} />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <div className="mt-16">
          <h3 className="text-2xl font-display font-semibold text-ink-50 mb-8">You may also like</h3>
          <ProductGrid products={related} />
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
