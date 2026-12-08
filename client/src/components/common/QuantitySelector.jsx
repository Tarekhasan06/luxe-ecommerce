import { FiMinus, FiPlus } from 'react-icons/fi';

const QuantitySelector = ({ value, onChange, min = 1, max = 99, size = 'md' }) => {
  const dec = () => onChange(Math.max(min, value - 1));
  const inc = () => onChange(Math.min(max, value + 1));
  const padding = size === 'sm' ? 'px-2 py-1' : 'px-3 py-2';

  return (
    <div className="inline-flex items-center rounded-full border border-ink-600 bg-ink-850 overflow-hidden">
      <button
        type="button"
        onClick={dec}
        disabled={value <= min}
        className={`${padding} text-ink-300 hover:text-gold-400 hover:bg-ink-700 transition-colors disabled:opacity-30 disabled:pointer-events-none`}
        aria-label="Decrease quantity"
      >
        <FiMinus size={14} />
      </button>
      <span className="w-8 text-center text-sm font-medium text-ink-50 select-none">{value}</span>
      <button
        type="button"
        onClick={inc}
        disabled={value >= max}
        className={`${padding} text-ink-300 hover:text-gold-400 hover:bg-ink-700 transition-colors disabled:opacity-30 disabled:pointer-events-none`}
        aria-label="Increase quantity"
      >
        <FiPlus size={14} />
      </button>
    </div>
  );
};

export default QuantitySelector;
