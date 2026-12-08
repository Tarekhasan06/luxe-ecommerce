import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const CategoryShowcase = ({ categories }) => {
  if (!categories?.length) return null;

  return (
    <section className="container-page my-20">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-10 text-center"
      >
        <span className="text-xs font-semibold tracking-[0.2em] uppercase text-gold-400">
          Browse
        </span>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-semibold text-ink-50 mt-2">
          Shop by Category
        </h2>
      </motion.div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
        {categories.slice(0, 5).map((cat, i) => (
          <motion.div
            key={cat._id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
          >
            <Link
              to={`/shop?category=${cat.slug}`}
              className="group relative block aspect-square rounded-2xl overflow-hidden border border-ink-700/60"
            >
              <img
                src={cat.image || `https://picsum.photos/seed/${cat.slug}/400/400`}
                alt={cat.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="font-display font-semibold text-ink-50 group-hover:text-gold-300 transition-colors">
                  {cat.name}
                </p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default CategoryShowcase;
