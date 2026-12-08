import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { FiTrash2, FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import {
  fetchCart,
  updateCartItem,
  removeFromCart,
  selectCartSubtotal,
} from '../store/slices/cartSlice';
import { useAuth } from '../hooks/useAuth';
import QuantitySelector from '../components/common/QuantitySelector';
import EmptyState from '../components/common/EmptyState';
import { PageLoader } from '../components/common/Loader';
import { formatCurrency } from '../utils/format';

const FREE_SHIPPING_THRESHOLD = 2000;
const SHIPPING_FLAT_RATE = 60;

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, initialized } = useAuth();
  const { items, status } = useSelector((s) => s.cart);
  const subtotal = useSelector(selectCartSubtotal);

  useEffect(() => {
    if (isAuthenticated) dispatch(fetchCart());
  }, [dispatch, isAuthenticated]);

  if (!initialized || (isAuthenticated && status === 'loading' && items.length === 0)) {
    return <PageLoader />;
  }

  if (!isAuthenticated) {
    return (
      <div className="container-page py-10">
        <EmptyState
          icon={FiShoppingBag}
          title="Log in to view your cart"
          description="Sign in to see items you've added and continue checkout."
          actionLabel="Log In"
          actionTo="/login"
        />
      </div>
    );
  }

  const validItems = items.filter((i) => i.product);
  const needsReview = validItems.some(({ product }) => product.price == null || !product.isActive);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FLAT_RATE;
  const total = subtotal + shipping;

  return (
    <div className="container-page py-10">
      <Helmet>
        <title>Your Cart — Habijabi</title>
      </Helmet>
      <h1 className="text-3xl sm:text-4xl font-display font-semibold text-ink-50 mb-8">
        Shopping Cart
      </h1>

      {validItems.length === 0 ? (
        <EmptyState
          icon={FiShoppingBag}
          title="Your cart is empty"
          description="Looks like you haven't added anything yet. Explore our collection to find something you'll love."
          actionLabel="Start Shopping"
          actionTo="/shop"
        />
      ) : (
        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 flex flex-col gap-4">
            <AnimatePresence>
              {validItems.map((item) => {
                const p = item.product;
                const price = p.discountPrice && p.discountPrice < p.price ? p.discountPrice : p.price;
                return (
                  <motion.div
                    key={p._id}
                    layout
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    className="card p-4 flex gap-4 items-center"
                  >
                    <Link to={`/products/${p.slug}`} className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl overflow-hidden bg-ink-800">
                      <img src={p.images?.[0]} alt={p.name} className="w-full h-full object-cover" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link to={`/products/${p.slug}`} className="font-medium text-ink-50 hover:text-gold-300 line-clamp-1">
                        {p.name}
                      </Link>
                      <p className="text-gold-300 font-semibold mt-1">{price == null ? 'Price on request' : formatCurrency(price)}</p>
                      {p.price != null && p.stock < item.quantity && (
                        <p className="text-xs text-red-400 mt-1">Only {p.stock} left in stock</p>
                      )}
                      <div className="flex items-center justify-between mt-3 sm:hidden">
                        <QuantitySelector
                          value={item.quantity}
                          max={p.stock}
                          onChange={(q) => dispatch(updateCartItem({ productId: p._id, quantity: q }))}
                          size="sm"
                        />
                        <button
                          onClick={() => dispatch(removeFromCart(p._id))}
                          className="text-ink-400 hover:text-red-400 p-2"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </div>
                    <div className="hidden sm:flex items-center gap-5">
                      <QuantitySelector
                        value={item.quantity}
                        max={p.stock}
                        onChange={(q) => dispatch(updateCartItem({ productId: p._id, quantity: q }))}
                      />
                      <p className="w-20 text-right font-semibold text-ink-50">
                        {price == null ? '—' : formatCurrency(price * item.quantity)}
                      </p>
                      <button
                        onClick={() => dispatch(removeFromCart(p._id))}
                        className="text-ink-400 hover:text-red-400 p-2"
                      >
                        <FiTrash2 size={17} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              <h3 className="font-display font-semibold text-lg text-ink-50 mb-5">Order Summary</h3>
              {needsReview ? <p className="text-sm text-ink-400">Remove unavailable items or contact Habijabi for a price before checking out.</p> : <div className="flex flex-col gap-3 text-sm">
                <div className="flex justify-between text-ink-300">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-ink-300">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span>
                </div>
                {subtotal < FREE_SHIPPING_THRESHOLD && (
                  <p className="text-xs text-gold-400 bg-gold-400/10 rounded-lg px-3 py-2">
                    Add {formatCurrency(FREE_SHIPPING_THRESHOLD - subtotal)} more for free shipping
                  </p>
                )}
                <div className="border-t border-ink-700/60 pt-3 flex justify-between font-semibold text-ink-50 text-base">
                  <span>Total</span>
                  <span className="text-gold-300">{formatCurrency(total)}</span>
                </div>
              </div>}

              <button disabled={needsReview} onClick={() => navigate('/checkout')} className="btn-primary w-full mt-6">
                Proceed to Checkout <FiArrowRight />
              </button>
              <Link to="/shop" className="btn-ghost w-full mt-3">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
