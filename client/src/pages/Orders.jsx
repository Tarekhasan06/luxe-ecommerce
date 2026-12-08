import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { FiPackage, FiChevronRight } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { orderApi } from '../api/orderApi';
import EmptyState from '../components/common/EmptyState';
import OrderStatusBadge from '../components/order/OrderStatusBadge';
import { PageLoader } from '../components/common/Loader';
import { formatCurrency, formatDate } from '../utils/format';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderApi
      .getMine()
      .then((d) => setOrders(d.orders))
      .catch(() => toast.error('Could not load your orders. Please try again.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div className="container-page py-10">
      <Helmet>
        <title>My Orders — Habijabi</title>
      </Helmet>
      <h1 className="text-3xl sm:text-4xl font-display font-semibold text-ink-50 mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <EmptyState
          icon={FiPackage}
          title="No orders yet"
          description="Once you place an order, it will show up here for easy tracking."
          actionLabel="Start Shopping"
          actionTo="/shop"
        />
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((order, i) => (
            <motion.div
              key={order._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                to={`/orders/${order._id}`}
                className="card p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:border-gold-400/40 transition-colors"
              >
                <div className="flex -space-x-3">
                  {order.items.slice(0, 3).map((item, idx) => (
                    <div
                      key={idx}
                      className="w-14 h-14 rounded-xl overflow-hidden border-2 border-ink-900 bg-ink-800"
                    >
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <div className="w-14 h-14 rounded-xl border-2 border-ink-900 bg-ink-800 flex items-center justify-center text-xs text-ink-300 font-medium">
                      +{order.items.length - 3}
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-ink-50">#{order.orderNumber}</p>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="text-sm text-ink-400 mt-1">
                    {order.items.length} item{order.items.length !== 1 ? 's' : ''} · Placed on{' '}
                    {formatDate(order.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <p className="font-semibold text-gold-300 text-lg">{formatCurrency(order.totalPrice)}</p>
                  <FiChevronRight className="text-ink-500" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
