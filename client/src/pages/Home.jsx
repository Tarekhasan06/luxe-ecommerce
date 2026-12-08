import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiMessageCircle } from 'react-icons/fi';
import HeroSection from '../components/home/HeroSection';
import SectionHeader from '../components/home/SectionHeader';
import ProductGrid from '../components/product/ProductGrid';
import { ProductGridSkeleton } from '../components/common/Loader';
import { productApi } from '../api/productApi';
import { messenger } from '../utils/shop';

export default function Home() {
  const [products, setProducts] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    productApi.getHomeCollections()
      .then(({ featured }) => { if (active) setProducts(featured); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);

  return (
    <>
      <Helmet><title>Habijabi | Everyday tech, lighting &amp; gifts</title></Helmet>
      <HeroSection />
      <section className="container-page mt-12 sm:mt-16">
        <SectionHeader title="From the shop" viewAllTo="/shop" />
        {failed ? <p>We couldn’t load the collection. <Link className="underline" to="/shop">Visit the shop</Link></p>
          : products ? <ProductGrid products={products} /> : <ProductGridSkeleton count={3} />}
      </section>
      <section className="container-page mt-12">
        <div className="flex flex-wrap gap-5 items-center justify-between rounded-2xl bg-[#ddf2ec] px-6 py-7 sm:px-10">
          <div className="flex items-center gap-4"><FiMessageCircle size={26} /><div>
            <h2 className="font-semibold text-xl">Ask Habijabi</h2>
            <p className="text-ink-400 text-sm mt-1">Check a price, product fit, or availability.</p>
          </div></div>
          <a className="btn-secondary btn-sm" href={messenger}>Message the shop <FiArrowRight /></a>
        </div>
      </section>
    </>
  );
}

