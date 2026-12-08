import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight, FiMapPin } from 'react-icons/fi';
import { facebookPage } from '../../utils/shop';

export default function HeroSection() {
  return (
    <section className="container-page pt-3 sm:pt-6">
      <div className="habijabi-hero">
        <div className="hero-copy">
          <span className="inline-flex items-center gap-2 text-sm font-medium text-[#9be2d7]">
            <FiMapPin aria-hidden="true" /> Dhaka, Bangladesh
          </span>
          <h1>Everyday tech.<br /><span>Little wonders.</span></h1>
          <p>Clip on a mic, set up your desk, or light up a corner. Explore audio gear and gifts from Habijabi.</p>
          <div className="flex items-center flex-wrap gap-x-6 gap-y-4 mt-8">
            <Link to="/shop" className="hero-action">Shop the collection <FiArrowRight /></Link>
            <a href={facebookPage} className="inline-flex items-center gap-1 text-sm font-medium text-white hover:underline">Facebook <FiArrowUpRight /></a>
          </div>
        </div>
        <Link className="hero-photo group" to="/products/3d-crystal-globe-lamp">
          <img src="/habijabi/globe.jpg" alt="Illuminated crystal globe on a wooden base" fetchPriority="high" />
          <span className="hero-caption"><span>3D Crystal Globe Lamp</span><FiArrowUpRight size={22} /></span>
        </Link>
      </div>
    </section>
  );
}

