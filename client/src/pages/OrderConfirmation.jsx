import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { FiCheckCircle, FiPackage, FiAlertCircle } from 'react-icons/fi';
import { orderApi } from '../api/orderApi';
import { PageLoader } from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import { formatCurrency } from '../utils/format';

const OrderConfirmation = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    orderApi
      .getById(id)
      .then((d) => setOrder(d.order))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader />;
  if (!order || error) {
    return (
      <div className="container-page py-10">
        <EmptyState
          icon={FiAlertCircle}
          title="We couldn't load this order"
          description="The order may not exist, or there was a problem reaching the server. Check your order history instead."
          actionLabel="View My Orders"
          actionTo="/orders"
        />
      </div>
    );
  }

  return (
    <div className="container-page py-16 max-w-2xl">
      <Helmet>
        <title>Order Confirmed — Habijabi</title>
      </Helmet>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <div className="w-20 h-20 rounded-full bg-accent-500/15 border border-accent-500/30 text-accent-400 flex items-center justify-center mx-auto mb-6">
          <FiCheckCircle size={38} />
        </div>
        <h1 className="text-3xl font-display font-semibold text-ink-50">Order Confirmed!</h1>
        <p className="text-ink-400 mt-2">
          Thank you for your purchase. Your order number is{' '}
          <span className="text-gold-300 font-semibold">{order.orderNumber}</span>
        </p>
      </motion.div>

      <div className="card p-6 mt-10">
        <div className="flex items-center justify-between mb-5 pb-5 border-b border-ink-700/60">
          <div className="flex items-center gap-2 text-ink-200 font-medium">
            <FiPackage className="text-gold-400" /> Order Summary
          </div>
          <span className="badge-gold">{order.status}</span>
        </div>

        <div className="flex flex-col gap-4 mb-5">
          {order.items.map((item, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-lg overflow-hidden bg-ink-800 shrink-0">
                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-ink-100 line-clamp-1">{item.name}</p>
                <p className="text-xs text-ink-500">Qty: {item.quantity}</p>
              </div>
              <p className="text-sm font-medium text-ink-50">{formatCurrency(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2 text-sm border-t border-ink-700/60 pt-4">
          <div className="flex justify-between text-ink-300">
            <span>Subtotal</span>
            <span>{formatCurrency(order.itemsPrice)}</span>
          </div>
          <div className="flex justify-between text-ink-300">
            <span>Shipping</span>
            <span>{order.shippingPrice === 0 ? 'Free' : formatCurrency(order.shippingPrice)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-accent-400">
              <span>Discount{order.couponCode ? ` (${order.couponCode})` : ''}</span>
              <span>-{formatCurrency(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between font-semibold text-ink-50 text-base pt-2 border-t border-ink-700/60">
            <span>Total</span>
            <span className="text-gold-300">{formatCurrency(order.totalPrice)}</span>
          </div>
        </div>

        <div className="mt-5 pt-5 border-t border-ink-700/60 text-sm text-ink-400">
          <p className="text-ink-200 font-medium mb-1">Shipping to:</p>
          <p>{order.shippingAddress.fullName} · {order.shippingAddress.phone}</p>
          <p>
            {order.shippingAddress.addressLine1}, {order.shippingAddress.city}, {order.shippingAddress.country}
          </p>
          <p className="mt-2">Payment method: {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online Payment'}</p>
        </div>
      </div>

      <div className="flex gap-4 mt-8 justify-center">
        <Link to={`/orders/${order._id}`} className="btn-primary">
          Track Order
        </Link>
        <Link to="/shop" className="btn-ghost">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default OrderConfirmation;
