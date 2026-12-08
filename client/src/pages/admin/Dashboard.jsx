import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  FiDollarSign,
  FiShoppingBag,
  FiUsers,
  FiBox,
  FiArrowRight,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { orderApi } from '../../api/orderApi';
import OrderStatusBadge from '../../components/order/OrderStatusBadge';
import { PageLoader } from '../../components/common/Loader';
import { formatCurrency, formatDate } from '../../utils/format';

const StatCard = ({ icon: Icon, label, value, accent, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.07 }}
    className="card p-5 flex items-center gap-4"
  >
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
      <Icon size={20} />
    </div>
    <div className="min-w-0">
      <p className="text-xs text-ink-400">{label}</p>
      <p className="text-xl font-display font-semibold text-ink-50 truncate">{value}</p>
    </div>
  </motion.div>
);

const RevenueChart = ({ data }) => {
  if (!data?.length) return <p className="text-ink-400 text-sm">No revenue data for the last 7 days yet.</p>;
  const max = Math.max(...data.map((d) => d.revenue), 1);

  return (
    <div className="flex items-end gap-3 h-48 mt-4">
      {data.map((d) => (
        <div key={d._id} className="flex-1 flex flex-col items-center gap-2 group">
          <span className="text-xs text-gold-300 opacity-0 group-hover:opacity-100 transition-opacity font-medium">
            {formatCurrency(d.revenue)}
          </span>
          <div
            className="w-full bg-gold-gradient rounded-t-lg transition-all duration-500 min-h-[4px]"
            style={{ height: `${(d.revenue / max) * 140}px` }}
          />
          <span className="text-[10px] text-ink-500">
            {new Date(d._id).toLocaleDateString('en-US', { weekday: 'short' })}
          </span>
        </div>
      ))}
    </div>
  );
};

const STATUS_COLORS = {
  Pending: 'bg-ink-600',
  Confirmed: 'bg-accent-500',
  Processing: 'bg-gold-500',
  Shipped: 'bg-gold-400',
  Delivered: 'bg-green-500',
  Cancelled: 'bg-red-500',
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderApi
      .getDashboardStats()
      .then((d) => setStats(d.stats))
      .catch(() => toast.error('Could not load dashboard statistics.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  if (!stats) return null;

  const totalStatusCount = stats.statusBreakdown.reduce((s, b) => s + b.count, 0) || 1;

  return (
    <div>
      <Helmet>
        <title>Admin Dashboard — Habijabi</title>
      </Helmet>
      <h1 className="text-2xl sm:text-3xl font-display font-semibold text-ink-50 mb-8">Dashboard</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          index={0}
          icon={FiDollarSign}
          label="Total Revenue"
          value={formatCurrency(stats.totalRevenue)}
          accent="bg-gold-400/15 text-gold-400"
        />
        <StatCard
          index={1}
          icon={FiShoppingBag}
          label="Total Orders"
          value={stats.totalOrders}
          accent="bg-accent-400/15 text-accent-400"
        />
        <StatCard
          index={2}
          icon={FiUsers}
          label="Customers"
          value={stats.userCount}
          accent="bg-ink-700 text-ink-100"
        />
        <StatCard
          index={3}
          icon={FiBox}
          label="Active Products"
          value={stats.productCount}
          accent="bg-ink-700 text-ink-100"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 card p-6">
          <h3 className="font-display font-semibold text-lg text-ink-50">Revenue — Last 7 Days</h3>
          <RevenueChart data={stats.revenueTrend} />
        </div>

        <div className="card p-6">
          <h3 className="font-display font-semibold text-lg text-ink-50 mb-4">Order Status</h3>
          <div className="flex flex-col gap-3">
            {stats.statusBreakdown.map((s) => (
              <div key={s._id}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-ink-300">{s._id}</span>
                  <span className="text-ink-400">{s.count}</span>
                </div>
                <div className="h-1.5 bg-ink-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${STATUS_COLORS[s._id] || 'bg-ink-600'}`}
                    style={{ width: `${(s.count / totalStatusCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-lg text-ink-50">Recent Orders</h3>
            <Link to="/admin/orders" className="text-sm text-gold-300 hover:underline flex items-center gap-1">
              View all <FiArrowRight size={13} />
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {stats.recentOrders.map((order) => (
              <div key={order._id} className="flex items-center justify-between gap-3 py-2 border-b border-ink-700/50 last:border-0">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink-100 truncate">#{order.orderNumber}</p>
                  <p className="text-xs text-ink-500">{order.user?.name} · {formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-medium text-gold-300">{formatCurrency(order.totalPrice)}</span>
                  <OrderStatusBadge status={order.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-display font-semibold text-lg text-ink-50 mb-4">Top Selling Products</h3>
          <div className="flex flex-col gap-3">
            {stats.topProducts.map((p) => (
              <div key={p._id} className="flex items-center gap-3 py-2 border-b border-ink-700/50 last:border-0">
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-ink-800 shrink-0">
                  <img src={p.images?.[0]} alt={p.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-ink-100 truncate">{p.name}</p>
                  <p className="text-xs text-ink-500">{p.soldCount} sold</p>
                </div>
                <span className="text-sm font-medium text-gold-300 shrink-0">{formatCurrency(p.price)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
