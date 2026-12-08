import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const EmptyState = ({ icon: Icon, title, description, actionLabel, actionTo, onAction }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col items-center justify-center text-center py-20 px-6"
  >
    {Icon && (
      <div className="w-20 h-20 rounded-full bg-ink-800 border border-ink-600 flex items-center justify-center mb-6 text-gold-400">
        <Icon size={32} />
      </div>
    )}
    <h3 className="text-xl font-display font-semibold text-ink-50 mb-2">{title}</h3>
    {description && <p className="text-ink-400 max-w-md mb-6">{description}</p>}
    {actionLabel && actionTo && (
      <Link to={actionTo} className="btn-primary">
        {actionLabel}
      </Link>
    )}
    {actionLabel && onAction && (
      <button onClick={onAction} className="btn-primary">
        {actionLabel}
      </button>
    )}
  </motion.div>
);

export default EmptyState;
