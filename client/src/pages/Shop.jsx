import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FiSliders } from 'react-icons/fi';
import { productApi, categoryApi } from '../api/productApi';
import ProductFilters from '../components/product/ProductFilters';
import ProductGrid from '../components/product/ProductGrid';
import Pagination from '../components/common/Pagination';
import { ProductGridSkeleton } from '../components/common/Loader';
import toast from 'react-hot-toast';

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filters = {
    category: searchParams.get('category') || '',
    search: searchParams.get('search') || '',
    sort: searchParams.get('sort') === 'new' ? '-createdAt' : searchParams.get('sort') || '-createdAt',
    priceMin: searchParams.get('priceMin') || '',
    priceMax: searchParams.get('priceMax') || '',
    inStockOnly: searchParams.get('inStockOnly') === 'true',
    filter: searchParams.get('filter') || '',
    page: parseInt(searchParams.get('page'), 10) || 1,
  };

  useEffect(() => {
    categoryApi
      .getAll()
      .then((d) => setCategories(d.categories || []))
      .catch(() => {
        /* categories are a non-critical enhancement for filtering; fail silently */
      });
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: filters.page,
        limit: 12,
        sort: filters.sort,
      };
      if (filters.search) params.search = filters.search;
      if (filters.priceMin) params['price[gte]'] = filters.priceMin;
      if (filters.priceMax) params['price[lte]'] = filters.priceMax;
      if (filters.inStockOnly) params['stock[gt]'] = 0;
      if (filters.filter === 'trending') params.isTrending = true;
      if (filters.filter === 'featured') params.isFeatured = true;

      if (filters.category) {
        // resolve slug to id from flattened category list
        const flatten = (list) => list.flatMap((c) => [c, ...(c.subcategories || [])]);
        const match = flatten(categories).find((c) => c.slug === filters.category);
        if (match) params.category = match._id;
      }

      const data = await productApi.getAll(params);
      setProducts(data.products);
      setMeta({ page: data.page, pages: data.pages, total: data.total });
    } catch (err) {
      toast.error(err.message || 'Could not load products. Please try again.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString(), categories.length]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateFilters = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === '' || value === false || value === undefined || value === null) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    });
    if (!('page' in updates)) next.delete('page');
    setSearchParams(next);
  };

  return (
    <div className="container-page py-10">
      <Helmet>
        <title>Shop All Products — Habijabi</title>
      </Helmet>

      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-display font-semibold text-ink-50">
          {filters.search ? `Results for "${filters.search}"` : 'Shop All Products'}
        </h1>
        <p className="text-ink-400 mt-2">{meta.total} {meta.total === 1 ? 'product' : 'products'} found</p>
      </div>

      <button
        onClick={() => setMobileFiltersOpen(true)}
        className="btn-secondary btn-sm lg:hidden mb-6 w-full"
      >
        <FiSliders size={15} /> Filters & Sort
      </button>

      <div className="flex gap-8">
        <ProductFilters
          categories={categories}
          filters={filters}
          onChange={updateFilters}
          mobileOpen={mobileFiltersOpen}
          onCloseMobile={() => setMobileFiltersOpen(false)}
        />

        <div className="flex-1 min-w-0">
          {loading ? (
            <ProductGridSkeleton count={12} />
          ) : (
            <>
              <ProductGrid
                products={products}
                emptyTitle="No products match your filters"
                emptyDescription="Try adjusting your filters or search terms."
              />
              <Pagination page={meta.page} pages={meta.pages} onChange={(p) => updateFilters({ page: p })} />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;
