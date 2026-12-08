import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { FiMapPin, FiCreditCard, FiX, FiAlertCircle } from 'react-icons/fi';
import { orderApi } from '../api/orderApi';
import OrderStatusBadge from '../components/order/OrderStatusBadge';
import OrderTracker from '../components/order/OrderTracker';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { PageLoader } from '../components/common/Loader';
import { formatCurrency, formatDateTime } from '../utils/format';

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const load = () => {
    orderApi
      .getById(id)
      .then((d) => setOrder(d.order))
      .catch(() => toast.error('Order not found'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const data = await orderApi.cancel(id, 'Cancelled by customer');
      setOrder(data.order);
      toast.success('Order cancelled');
      setCancelOpen(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!order) {
    return (
      <div className="container-page py-10">
        <EmptyState
          icon={FiAlertCircle}
          title="Order not found"
          description="This order doesn't exist, or you don't have permission to view it."
          actionLabel="View My Orders"
          actionTo="/orders"
        />
      </div>
    );
  }

  return (
    <div className="container-page py-10 max-w-4xl">
      <Helmet>
        <title>Order #{order.orderNumber} — Habijabi</title>
      </Helmet>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-semibold text-ink-50">
            Order #{order.orderNumber}
          </h1>
          <p className="text-ink-400 text-sm mt-1">Placed on {formatDateTime(order.createdAt)}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="card p-6 sm:p-8 mb-8">
        <OrderTracker status={order.status} />
      </div>

      {order.isCancellable && order.status !== 'Cancelled' && (
        <div className="flex justify-end mb-6">
          <button onClick={() => setCancelOpen(true)} className="btn-danger btn-sm">
            <FiX size={14} /> Cancel Order
          </button>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-6 mb-8">
        <div className="card p-5">
          <h4 className="font-semibold text-ink-50 flex items-center gap-2 mb-3">
            <FiMapPin className="text-gold-400" /> Shipping Address
          </h4>
          <p className="text-sm text-ink-300">
            {order.shippingAddress.fullName} · {order.shippingAddress.phone}
          </p>
          <p className="text-sm text-ink-400 mt-1">
            {order.shippingAddress.addressLine1}
            {order.shippingAddress.addressLine2 ? `, ${order.shippingAddress.addressLine2}` : ''},{' '}
            {order.shippingAddress.city}
            {order.shippingAddress.state ? `, ${order.shippingAddress.state}` : ''}{' '}
            {order.shippingAddress.postalCode}, {order.shippingAddress.country}
          </p>
        </div>
        <div className="card p-5">
          <h4 className="font-semibold text-ink-50 flex items-center gap-2 mb-3">
            <FiCreditCard className="text-gold-400" /> Payment
          </h4>
          <p className="text-sm text-ink-300">
            {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online Payment'}
          </p>
          <p className="text-sm mt-1">
            <span className={order.isPaid ? 'text-accent-400' : 'text-gold-400'}>
              {order.isPaid ? 'Paid' : 'Payment pending'}
            </span>
          </p>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-display font-semibold text-lg text-ink-50 mb-5">Items</h3>
        <div className="flex flex-col gap-4 mb-5">
          {order.items.map((item, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-lg overflow-hidden bg-ink-800 shrink-0">
                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-ink-100 line-clamp-1">{item.name}</p>
                <p className="text-xs text-ink-500">Qty: {item.quantity} × {formatCurrency(item.price)}</p>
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
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={handleCancel}
        loading={cancelling}
        title="Cancel this order?"
        description="This action cannot be undone. Your items will be restocked and the order marked as cancelled."
        confirmLabel="Yes, Cancel Order"
      />
    </div>
  );
};

export default OrderDetail;
