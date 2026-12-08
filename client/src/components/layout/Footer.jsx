import { Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';
import { facebookPage } from '../../utils/shop';

export default function Footer() {
  return (
    <footer className="bg-ink-900 border-t border-ink-700/60 mt-16">
      <div className="container-page py-9 flex flex-wrap items-center justify-between gap-7">
        <div>
          <Link to="/" className="font-display text-2xl font-bold text-ink-50">Habijabi</Link>
          <p className="text-sm text-ink-400 mt-1">Dhaka, Bangladesh</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium">
          <Link to="/shop">Shop</Link><Link to="/contact">Contact</Link><Link to="/faq">FAQ</Link>
          <a className="inline-flex items-center gap-1 text-gold-400" href={facebookPage}>@ShopHabijabi <FiArrowUpRight /></a>
        </nav>
      </div>
    </footer>
  );
}

