import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { FiEye } from 'react-icons/fi';
import { orderApi } from '../../api/orderApi';
import OrderStatusBadge from '../../components/order/OrderStatusBadge';
import Modal from '../../components/common/Modal';
import OrderTracker from '../../components/order/OrderTracker';
import { PageLoader } from '../../components/common/Loader';
import { formatCurrency, formatDateTime } from '../../utils/format';

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const OrdersAdmin = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [updating, setUpdating] = useState(false);

  const load = async (status) => {
    setLoading(true);
    try {
      const data = await orderApi.getAll(status ? { status } : {});
      setOrders(data.orders);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(statusFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleStatusChange = async (orderId, status) => {
    setUpdating(true);
    try {
      const data = await orderApi.updateStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      if (selected?._id === orderId) setSelected(data.order);
      toast.success(`Order status updated to ${status}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading && orders.length === 0) return <PageLoader />;

  return (
    <div>
      <Helmet>
        <title>Manage Orders — Habijabi Admin</title>
      </Helmet>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-display font-semibold text-ink-50">Orders</h1>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input text-sm !w-auto">
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-700/60 text-ink-400 text-left">
              <th className="px-5 py-3 font-medium">Order</th>
              <th className="px-5 py-3 font-medium">Customer</th>
              <th className="px-5 py-3 font-medium">Date</th>
              <th className="px-5 py-3 font-medium">Total</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id} className="border-b border-ink-800 last:border-0 hover:bg-ink-800/40">
                <td className="px-5 py-3 text-ink-100 font-medium">#{order.orderNumber}</td>
                <td className="px-5 py-3 text-ink-300">
                  <div>{order.user?.name}</div>
                  <div className="text-xs text-ink-500">{order.user?.email}</div>
                </td>
                <td className="px-5 py-3 text-ink-400">{formatDateTime(order.createdAt)}</td>
                <td className="px-5 py-3 text-gold-300 font-medium">{formatCurrency(order.totalPrice)}</td>
                <td className="px-5 py-3">
                  <select
                    value={order.status}
                    disabled={order.status === 'Cancelled' || order.status === 'Delivered'}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    className="input text-xs !py-1.5 !w-auto disabled:opacity-60"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td className="px-5 py-3 text-right">
                  <button onClick={() => setSelected(order)} className="p-2 rounded-lg text-ink-400 hover:text-gold-300 hover:bg-ink-800">
                    <FiEye size={16} />
                  </button>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-10 text-ink-400">No orders found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={`Order #${selected?.orderNumber}`} maxWidth="max-w-2xl">
        {selected && (
          <div>
            <div className="mb-6">
              <OrderTracker status={selected.status} />
            </div>

            <div className="grid sm:grid-cols-2 gap-4 mb-6 text-sm">
              <div>
                <p className="text-ink-400">Customer</p>
                <p className="text-ink-100 font-medium">{selected.user?.name}</p>
                <p className="text-ink-400">{selected.user?.email}</p>
              </div>
              <div>
                <p className="text-ink-400">Shipping Address</p>
                <p className="text-ink-100">{selected.shippingAddress.fullName} · {selected.shippingAddress.phone}</p>
                <p className="text-ink-400">
                  {selected.shippingAddress.addressLine1}, {selected.shippingAddress.city}, {selected.shippingAddress.country}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 mb-5">
              {selected.items.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <img src={item.image} alt="" className="w-12 h-12 rounded-lg object-cover bg-ink-800" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink-100 line-clamp-1">{item.name}</p>
                    <p className="text-xs text-ink-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-medium text-ink-50">{formatCurrency(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>

            <div className="flex justify-between font-semibold text-ink-50 border-t border-ink-700/60 pt-4">
              <span>Total</span>
              <span className="text-gold-300">{formatCurrency(selected.totalPrice)}</span>
            </div>

            <div className="mt-6">
              <label className="label">Update status</label>
              <select
                value={selected.status}
                disabled={updating || selected.status === 'Cancelled' || selected.status === 'Delivered'}
                onChange={(e) => handleStatusChange(selected._id, e.target.value)}
                className="input"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default OrdersAdmin;
