import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';

const SectionHeader = ({ eyebrow, title, description, viewAllTo }) => (
  <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8 sm:mb-10">
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      {eyebrow && (
        <span className="inline-block text-xs font-semibold tracking-[0.2em] uppercase text-gold-400 mb-2">
          {eyebrow}
        </span>
      )}
      <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-semibold text-ink-50">
        {title}
      </h2>
      {description && <p className="text-ink-400 mt-2 max-w-xl">{description}</p>}
    </motion.div>
    {viewAllTo && (
      <Link
        to={viewAllTo}
        className="group inline-flex items-center gap-2 text-sm font-medium text-ink-200 hover:text-gold-300 transition-colors shrink-0"
      >
        View all
        <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
      </Link>
    )}
  </div>
);

export default SectionHeader;
