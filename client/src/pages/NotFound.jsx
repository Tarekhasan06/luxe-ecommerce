import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { FiHome } from 'react-icons/fi';

const NotFound = () => (
  <div className="min-h-[75vh] flex items-center justify-center container-page">
    <Helmet>
      <title>Page Not Found — Habijabi</title>
    </Helmet>
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center"
    >
      <h1 className="text-8xl sm:text-9xl font-display font-bold bg-gold-gradient bg-clip-text text-transparent">
        404
      </h1>
      <h2 className="text-2xl font-display font-semibold text-ink-50 mt-4">Page not found</h2>
      <p className="text-ink-400 mt-2 max-w-sm mx-auto">
        The page you're looking for doesn't exist or may have been moved.
      </p>
      <Link to="/" className="btn-primary mt-8 inline-flex">
        <FiHome /> Back to Home
      </Link>
    </motion.div>
  </div>
);

export default NotFound;
