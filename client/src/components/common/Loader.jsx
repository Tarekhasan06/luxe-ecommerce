export const Spinner = ({ size = 24, className = '' }) => (
  <svg
    className={`animate-spin text-gold-400 ${className}`}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
  >
    <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
    <path
      d="M22 12c0-5.523-4.477-10-10-10"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

export const PageLoader = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
    <Spinner size={36} />
    <p className="text-ink-400 text-sm tracking-wide">Loading your experience…</p>
  </div>
);

export const ProductCardSkeleton = () => (
  <div className="card p-3">
    <div className="skeleton aspect-square w-full mb-3" />
    <div className="skeleton h-4 w-3/4 mb-2" />
    <div className="skeleton h-4 w-1/2 mb-3" />
    <div className="skeleton h-9 w-full" />
  </div>
);

export const ProductGridSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <ProductCardSkeleton key={i} />
    ))}
  </div>
);
