import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { FiMapPin, FiCreditCard, FiTag, FiCheck, FiPlus } from 'react-icons/fi';
import { fetchCart, selectCartSubtotal } from '../store/slices/cartSlice';
import { authApi } from '../api/authApi';
import { couponApi } from '../api/orderApi';
import { orderApi } from '../api/orderApi';
import { fetchMe } from '../store/slices/authSlice';
import { formatCurrency } from '../utils/format';
import { PageLoader } from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import { FiShoppingBag } from 'react-icons/fi';

const FREE_SHIPPING_THRESHOLD = 2000;
const SHIPPING_FLAT_RATE = 60;

const emptyAddress = {
  label: 'Home',
  fullName: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'Bangladesh',
};

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { items, status } = useSelector((s) => s.cart);
  const subtotal = useSelector(selectCartSubtotal);

  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState(emptyAddress);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [couponCode, setCouponCode] = useState('');
  const [couponResult, setCouponResult] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  useEffect(() => {
    if (user?.addresses?.length) {
      const def = user.addresses.find((a) => a.isDefault) || user.addresses[0];
      setSelectedAddressId(def._id);
    } else if (user) {
      setShowNewAddress(true);
    }
  }, [user]);

  const validItems = items.filter((i) => i.product);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FLAT_RATE;
  const discount = couponResult?.discountAmount || 0;
  const total = Math.max(subtotal + shipping - discount, 0);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setSavingAddress(true);
    try {
      const data = await authApi.addAddress(newAddress);
      await dispatch(fetchMe());
      const created = data.addresses[data.addresses.length - 1];
      setSelectedAddressId(created._id);
      setShowNewAddress(false);
      setNewAddress(emptyAddress);
      toast.success('Address added');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingAddress(false);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setValidatingCoupon(true);
    setCouponError('');
    try {
      const data = await couponApi.validate(couponCode.trim(), subtotal);
      setCouponResult(data);
      toast.success(`Coupon applied: -${formatCurrency(data.discountAmount)}`);
    } catch (err) {
      setCouponError(err.message);
      setCouponResult(null);
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handlePlaceOrder = async () => {
    const address = user.addresses.find((a) => a._id === selectedAddressId);
    if (!address) {
      toast.error('Please select or add a shipping address');
      return;
    }
    setPlacingOrder(true);
    try {
      const { fullName, phone, addressLine1, addressLine2, city, state, postalCode, country } = address;
      const data = await orderApi.place({
        shippingAddress: { fullName, phone, addressLine1, addressLine2, city, state, postalCode, country },
        paymentMethod,
        couponCode: couponResult ? couponCode.trim() : undefined,
      });
      toast.success('Order placed successfully!');
      navigate(`/order-confirmation/${data.order._id}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPlacingOrder(false);
    }
  };

  if (status === 'loading' && items.length === 0) return <PageLoader />;

  if (validItems.some(({ product }) => product.price == null || !product.isActive)) {
    return <div className="container-page py-10"><EmptyState
      icon={FiShoppingBag} title="Review your cart"
      description="An item needs a price or is no longer available."
      actionLabel="Return to cart" actionTo="/cart"
    /></div>;
  }

  if (validItems.length === 0) {
    return (
      <div className="container-page py-10">
        <EmptyState
          icon={FiShoppingBag}
          title="Your cart is empty"
          description="Add some products before proceeding to checkout."
          actionLabel="Start Shopping"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <Helmet>
        <title>Checkout — Habijabi</title>
      </Helmet>
      <h1 className="text-3xl sm:text-4xl font-display font-semibold text-ink-50 mb-8">Checkout</h1>

      <div className="grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 flex flex-col gap-8">
          {/* Shipping Address */}
          <section className="card p-6">
            <h3 className="font-display font-semibold text-lg text-ink-50 mb-5 flex items-center gap-2">
              <FiMapPin className="text-gold-400" /> Shipping Address
            </h3>

            <div className="flex flex-col gap-3">
              {user?.addresses?.map((addr) => (
                <label
                  key={addr._id}
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                    selectedAddressId === addr._id
                      ? 'border-gold-400 bg-gold-400/5'
                      : 'border-ink-700 hover:border-ink-500'
                  }`}
                >
                  <input
                    type="radio"
                    name="address"
                    checked={selectedAddressId === addr._id}
                    onChange={() => setSelectedAddressId(addr._id)}
                    className="mt-1 accent-gold-400"
                  />
                  <div className="text-sm">
                    <p className="font-medium text-ink-50">
                      {addr.fullName} <span className="text-ink-500 font-normal">· {addr.phone}</span>
                    </p>
                    <p className="text-ink-400 mt-0.5">
                      {addr.addressLine1}
                      {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}, {addr.city}
                      {addr.state ? `, ${addr.state}` : ''} {addr.postalCode}, {addr.country}
                    </p>
                  </div>
                </label>
              ))}

              {!showNewAddress && (
                <button
                  onClick={() => setShowNewAddress(true)}
                  className="btn-ghost btn-sm self-start"
                >
                  <FiPlus size={14} /> Add new address
                </button>
              )}

              {showNewAddress && (
                <form onSubmit={handleAddAddress} className="grid sm:grid-cols-2 gap-3 p-4 rounded-xl border border-ink-700 mt-1">
                  <input required placeholder="Full name" className="input text-sm" value={newAddress.fullName} onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} />
                  <input required placeholder="Phone number" className="input text-sm" value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} />
                  <input required placeholder="Address line 1" className="input text-sm sm:col-span-2" value={newAddress.addressLine1} onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })} />
                  <input placeholder="Address line 2 (optional)" className="input text-sm sm:col-span-2" value={newAddress.addressLine2} onChange={(e) => setNewAddress({ ...newAddress, addressLine2: e.target.value })} />
                  <input required placeholder="City" className="input text-sm" value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} />
                  <input placeholder="State/Division" className="input text-sm" value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} />
                  <input required placeholder="Postal code" className="input text-sm" value={newAddress.postalCode} onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })} />
                  <input required placeholder="Country" className="input text-sm" value={newAddress.country} onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })} />
                  <div className="sm:col-span-2 flex gap-3 mt-1">
                    <button type="submit" disabled={savingAddress} className="btn-primary btn-sm">
                      {savingAddress ? 'Saving…' : 'Save Address'}
                    </button>
                    {user?.addresses?.length > 0 && (
                      <button type="button" onClick={() => setShowNewAddress(false)} className="btn-ghost btn-sm">
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          </section>

          {/* Payment Method */}
          <section className="card p-6">
            <h3 className="font-display font-semibold text-lg text-ink-50 mb-5 flex items-center gap-2">
              <FiCreditCard className="text-gold-400" /> Payment Method
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <label
                className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                  paymentMethod === 'COD' ? 'border-gold-400 bg-gold-400/5' : 'border-ink-700 hover:border-ink-500'
                }`}
              >
                <input type="radio" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} className="accent-gold-400" />
                <div>
                  <p className="font-medium text-ink-50 text-sm">Cash on Delivery</p>
                  <p className="text-xs text-ink-400">Pay when your order arrives</p>
                </div>
              </label>
              <label
                className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                  paymentMethod === 'Online' ? 'border-gold-400 bg-gold-400/5' : 'border-ink-700 hover:border-ink-500'
                }`}
              >
                <input type="radio" checked={paymentMethod === 'Online'} onChange={() => setPaymentMethod('Online')} className="accent-gold-400" />
                <div>
                  <p className="font-medium text-ink-50 text-sm">Online Payment</p>
                  <p className="text-xs text-ink-400">Card / mobile banking (secure checkout)</p>
                </div>
              </label>
            </div>
          </section>

          {/* Order items */}
          <section className="card p-6">
            <h3 className="font-display font-semibold text-lg text-ink-50 mb-5">
              Order Items ({validItems.length})
            </h3>
            <div className="flex flex-col gap-4">
              {validItems.map((item) => {
                const p = item.product;
                const price = p.discountPrice && p.discountPrice < p.price ? p.discountPrice : p.price;
                return (
                  <div key={p._id} className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-lg overflow-hidden bg-ink-800 shrink-0">
                      <img src={p.images?.[0]} alt={p.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-ink-100 line-clamp-1">{p.name}</p>
                      <p className="text-xs text-ink-500">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-medium text-ink-50">{formatCurrency(price * item.quantity)}</p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h3 className="font-display font-semibold text-lg text-ink-50 mb-5">Order Summary</h3>

            <div className="mb-5">
              <label className="label flex items-center gap-1.5">
                <FiTag size={13} /> Coupon code
              </label>
              <div className="flex gap-2">
                <input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="e.g. WELCOME10"
                  className="input text-sm"
                />
                <button
                  onClick={handleApplyCoupon}
                  disabled={validatingCoupon}
                  className="btn-secondary btn-sm shrink-0"
                >
                  {validatingCoupon ? '...' : 'Apply'}
                </button>
              </div>
              {couponError && <p className="text-xs text-red-400 mt-1.5">{couponError}</p>}
              {couponResult && (
                <p className="text-xs text-accent-400 mt-1.5 flex items-center gap-1">
                  <FiCheck size={12} /> Coupon applied successfully
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 text-sm">
              <div className="flex justify-between text-ink-300">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-300">
                <span>Shipping</span>
                <span>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-accent-400">
                  <span>Discount ({couponCode})</span>
                  <span>-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="border-t border-ink-700/60 pt-3 flex justify-between font-semibold text-ink-50 text-base">
                <span>Total</span>
                <span className="text-gold-300">{formatCurrency(total)}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={placingOrder || !selectedAddressId}
              className="btn-primary w-full mt-6"
            >
              {placingOrder ? 'Placing Order…' : `Place Order · ${formatCurrency(total)}`}
            </button>
            <p className="text-xs text-ink-500 text-center mt-3">
              By placing your order, you agree to our{' '}
              <Link to="/faq" className="text-gold-400 hover:underline">
                terms & policies
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
