import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { FiHeart, FiShoppingBag, FiTrash2 } from 'react-icons/fi';
import { fetchWishlist, toggleWishlist, moveWishlistItemToCart } from '../store/slices/wishlistSlice';
import { useAuth } from '../hooks/useAuth';
import EmptyState from '../components/common/EmptyState';
import PriceTag from '../components/common/PriceTag';
import { PageLoader } from '../components/common/Loader';

const Wishlist = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, initialized } = useAuth();
  const { items, status } = useSelector((s) => s.wishlist);

  useEffect(() => {
    if (isAuthenticated) dispatch(fetchWishlist());
  }, [dispatch, isAuthenticated]);

  if (!initialized || (isAuthenticated && status === 'idle')) return <PageLoader />;

  if (!isAuthenticated) {
    return (
      <div className="container-page py-10">
        <EmptyState
          icon={FiHeart}
          title="Log in to view your wishlist"
          description="Sign in to save and track products you love."
          actionLabel="Log In"
          actionTo="/login"
        />
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <Helmet>
        <title>Your Wishlist — Habijabi</title>
      </Helmet>
      <h1 className="text-3xl sm:text-4xl font-display font-semibold text-ink-50 mb-8">My Wishlist</h1>

      {items.length === 0 ? (
        <EmptyState
          icon={FiHeart}
          title="Your wishlist is empty"
          description="Save products you love here so you can find them easily later."
          actionLabel="Discover Products"
          actionTo="/shop"
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence>
            {items.map((p) => (
              <motion.div
                key={p._id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="card p-4 flex gap-4"
              >
                <Link to={`/products/${p.slug}`} className="w-24 h-24 shrink-0 rounded-xl overflow-hidden bg-ink-800">
                  <img src={p.images?.[0]} alt={p.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col">
                  <Link to={`/products/${p.slug}`} className="font-medium text-ink-50 hover:text-gold-300 line-clamp-2 text-sm">
                    {p.name}
                  </Link>
                  <div className="mt-1">
                    <PriceTag price={p.price} discountPrice={p.discountPrice} size="sm" />
                  </div>
                  {p.price != null && p.stock <= 0 && <span className="badge-red mt-1 w-fit text-[10px]">Out of stock</span>}
                  <div className="flex items-center gap-2 mt-auto pt-2">
                    {p.price == null ? <Link to={`/products/${p.slug}`} className="btn-secondary btn-sm text-xs">Ask for price</Link> : <button
                      onClick={() => dispatch(moveWishlistItemToCart(p._id))}
                      disabled={p.price == null || p.stock <= 0}
                      className="btn-primary btn-sm !py-1.5 !px-3 text-xs flex-1 disabled:opacity-40"
                    >
                      <FiShoppingBag size={13} /> Move to cart
                    </button>}
                    <button
                      onClick={() => dispatch(toggleWishlist({ productId: p._id, isInWishlist: true }))}
                      className="p-2 rounded-full text-ink-400 hover:text-red-400 hover:bg-ink-800"
                    >
                      <FiTrash2 size={15} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default Wishlist;
