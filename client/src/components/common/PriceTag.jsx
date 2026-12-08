import { formatCurrency } from '../../utils/format';

const PriceTag = ({ price, discountPrice, size = 'md' }) => {
  if (price == null) return <span className="text-sm font-semibold text-gold-300">Price on request</span>;
  const hasDiscount = discountPrice && discountPrice < price;
  const sizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
  };
  return (
    <div className="flex items-baseline gap-2 flex-wrap">
      <span className={`font-semibold text-gold-300 ${sizes[size]}`}>
        {formatCurrency(hasDiscount ? discountPrice : price)}
      </span>
      {hasDiscount && (
        <>
          <span className="text-ink-500 line-through text-sm">{formatCurrency(price)}</span>
          <span className="badge-accent text-[10px]">
            -{Math.round(((price - discountPrice) / price) * 100)}%
          </span>
        </>
      )}
    </div>
  );
};

export default PriceTag;
