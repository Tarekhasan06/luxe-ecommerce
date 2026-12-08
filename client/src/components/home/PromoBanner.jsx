import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight } from 'react-icons/fi';

const PromoBanner = () => (
  <section className="container-page my-20">
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7 }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink-900 via-ink-850 to-ink-900 border border-ink-700/60 p-8 sm:p-14 grid lg:grid-cols-2 gap-8 items-center"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-gold-500/10 blur-3xl rounded-full" />
      <div className="relative">
        <span className="badge-accent mb-4 inline-block">Limited time offer</span>
        <h3 className="text-3xl sm:text-4xl font-display font-semibold text-ink-50 leading-tight">
          Get 10% off your first order
        </h3>
        <p className="text-ink-400 mt-4 max-w-md">
          Use code <span className="text-gold-300 font-semibold">WELCOME10</span> at checkout.
          Valid on all categories, no minimum purchase required.
        </p>
        <Link to="/shop" className="btn-primary mt-7 inline-flex">
          Start Shopping <FiArrowRight />
        </Link>
      </div>
      <div className="relative hidden lg:block aspect-[16/10] rounded-2xl overflow-hidden">
        <img
          src="https://picsum.photos/seed/luxe-promo/800/500"
          alt="Promotional offer"
          className="w-full h-full object-cover"
        />
      </div>
    </motion.div>
  </section>
);

export default PromoBanner;
