const STATUS_STYLES = {
  Pending: 'badge-neutral',
  Confirmed: 'badge-accent',
  Processing: 'badge-gold',
  Shipped: 'badge-gold',
  Delivered: 'badge bg-green-500/15 text-green-400 border border-green-500/25',
  Cancelled: 'badge-red',
};

const OrderStatusBadge = ({ status }) => (
  <span className={STATUS_STYLES[status] || 'badge-neutral'}>{status}</span>
);

export default OrderStatusBadge;
