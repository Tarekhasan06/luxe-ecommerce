import ProductCard from './ProductCard';
import EmptyState from '../common/EmptyState';
import { FiPackage } from 'react-icons/fi';

const ProductGrid = ({ products, emptyTitle = 'No products found', emptyDescription }) => {
  if (!products?.length) {
    return (
      <EmptyState icon={FiPackage} title={emptyTitle} description={emptyDescription} />
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-4 sm:gap-6">
      {products.map((product, i) => (
        <ProductCard key={product._id} product={product} index={i} />
      ))}
    </div>
  );
};

export default ProductGrid;
