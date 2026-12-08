import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const Pagination = ({ page, pages, onChange }) => {
  if (pages <= 1) return null;

  const nums = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(pages, start + 4);
  for (let i = start; i <= end; i++) nums.push(i);

  return (
    <div className="flex items-center justify-center gap-2 mt-10">
      <button
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="w-10 h-10 rounded-full flex items-center justify-center border border-ink-600 text-ink-300 hover:bg-ink-800 disabled:opacity-30 disabled:pointer-events-none"
      >
        <FiChevronLeft size={16} />
      </button>
      {nums.map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
            n === page ? 'bg-gold-gradient text-ink-950' : 'border border-ink-600 text-ink-300 hover:bg-ink-800'
          }`}
        >
          {n}
        </button>
      ))}
      <button
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
        className="w-10 h-10 rounded-full flex items-center justify-center border border-ink-600 text-ink-300 hover:bg-ink-800 disabled:opacity-30 disabled:pointer-events-none"
      >
        <FiChevronRight size={16} />
      </button>
    </div>
  );
};

export default Pagination;
