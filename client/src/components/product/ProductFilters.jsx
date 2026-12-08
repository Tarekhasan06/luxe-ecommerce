import { useState, useEffect } from 'react';
import { FiX, FiSliders } from 'react-icons/fi';

const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest' },
  { value: 'price', label: 'Price: Low to High' },
  { value: '-price', label: 'Price: High to Low' },
  { value: '-rating', label: 'Top Rated' },
  { value: '-soldCount', label: 'Best Selling' },
];

const ProductFilters = ({ categories, filters, onChange, mobileOpen, onCloseMobile }) => {
  const [priceMin, setPriceMin] = useState(filters.priceMin || '');
  const [priceMax, setPriceMax] = useState(filters.priceMax || '');

  useEffect(() => {
    setPriceMin(filters.priceMin || '');
    setPriceMax(filters.priceMax || '');
  }, [filters.priceMin, filters.priceMax]);

  const applyPrice = () => {
    onChange({ priceMin, priceMax });
  };

  const content = (
    <div className="flex flex-col gap-7">
      <div>
        <h4 className="font-semibold text-ink-50 mb-3 text-sm uppercase tracking-wide">Sort by</h4>
        <select
          value={filters.sort}
          onChange={(e) => onChange({ sort: e.target.value })}
          className="input text-sm"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <h4 className="font-semibold text-ink-50 mb-3 text-sm uppercase tracking-wide">Category</h4>
        <div className="flex flex-col gap-1 max-h-56 overflow-y-auto scrollbar-thin pr-1">
          <button
            onClick={() => onChange({ category: '' })}
            className={`text-left px-3 py-2 rounded-lg text-sm transition-colors ${
              !filters.category ? 'bg-gold-gradient text-ink-950 font-medium' : 'text-ink-300 hover:bg-ink-800'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <div key={cat._id}>
              <button
                onClick={() => onChange({ category: cat.slug })}
                className={`text-left w-full px-3 py-2 rounded-lg text-sm transition-colors ${
                  filters.category === cat.slug
                    ? 'bg-gold-gradient text-ink-950 font-medium'
                    : 'text-ink-300 hover:bg-ink-800'
                }`}
              >
                {cat.name}
              </button>
              {cat.subcategories?.length > 0 &&
                cat.subcategories.map((sub) => (
                  <button
                    key={sub._id}
                    onClick={() => onChange({ category: sub.slug })}
                    className={`text-left w-full pl-6 pr-3 py-1.5 rounded-lg text-xs transition-colors ${
                      filters.category === sub.slug
                        ? 'bg-gold-400/20 text-gold-300 font-medium'
                        : 'text-ink-400 hover:bg-ink-800'
                    }`}
                  >
                    {sub.name}
                  </button>
                ))}
            </div>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-semibold text-ink-50 mb-3 text-sm uppercase tracking-wide">Price range</h4>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min"
            value={priceMin}
            onChange={(e) => setPriceMin(e.target.value)}
            className="input text-sm !py-2"
          />
          <span className="text-ink-500">–</span>
          <input
            type="number"
            placeholder="Max"
            value={priceMax}
            onChange={(e) => setPriceMax(e.target.value)}
            className="input text-sm !py-2"
          />
        </div>
        <button onClick={applyPrice} className="btn-secondary btn-sm w-full mt-3">
          Apply
        </button>
      </div>

      <div>
        <h4 className="font-semibold text-ink-50 mb-3 text-sm uppercase tracking-wide">Availability</h4>
        <label className="flex items-center gap-2.5 text-sm text-ink-300 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.inStockOnly || false}
            onChange={(e) => onChange({ inStockOnly: e.target.checked })}
            className="w-4 h-4 rounded accent-gold-400"
          />
          In stock only
        </label>
      </div>

      <button
        onClick={() =>
          onChange({ category: '', priceMin: '', priceMax: '', inStockOnly: false, sort: '-createdAt', search: '' })
        }
        className="btn-ghost btn-sm w-full"
      >
        Clear all filters
      </button>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="card p-5 sticky top-24">{content}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={onCloseMobile} />
          <div className="absolute left-0 top-0 bottom-0 w-80 bg-ink-900 p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-semibold text-lg flex items-center gap-2">
                <FiSliders /> Filters
              </h3>
              <button onClick={onCloseMobile} className="text-ink-300 p-2">
                <FiX size={20} />
              </button>
            </div>
            {content}
          </div>
        </div>
      )}
    </>
  );
};

export default ProductFilters;
