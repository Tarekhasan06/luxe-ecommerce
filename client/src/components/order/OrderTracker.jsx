import { FiCheck, FiClock, FiPackage, FiTruck, FiHome, FiX } from 'react-icons/fi';

const STEPS = [
  { key: 'Pending', label: 'Pending', icon: FiClock },
  { key: 'Confirmed', label: 'Confirmed', icon: FiCheck },
  { key: 'Processing', label: 'Processing', icon: FiPackage },
  { key: 'Shipped', label: 'Shipped', icon: FiTruck },
  { key: 'Delivered', label: 'Delivered', icon: FiHome },
];

const OrderTracker = ({ status }) => {
  if (status === 'Cancelled') {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400">
        <FiX size={20} />
        <span className="font-medium">This order was cancelled</span>
      </div>
    );
  }

  const currentIdx = STEPS.findIndex((s) => s.key === status);

  return (
    <div className="flex items-start justify-between relative pt-2">
      <div className="absolute top-7 left-0 right-0 h-0.5 bg-ink-700 mx-6" />
      <div
        className="absolute top-7 left-0 h-0.5 bg-gold-gradient mx-6 transition-all duration-700"
        style={{
          width: `calc(${(currentIdx / (STEPS.length - 1)) * 100}% - ${
            currentIdx === STEPS.length - 1 ? 0 : 0
          }px)`,
          maxWidth: 'calc(100% - 3rem)',
        }}
      />
      {STEPS.map((step, idx) => {
        const Icon = step.icon;
        const done = idx <= currentIdx;
        const isCurrent = idx === currentIdx;
        return (
          <div key={step.key} className="relative z-10 flex flex-col items-center flex-1">
            <div
              className={`w-11 h-11 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                done
                  ? 'bg-gold-gradient border-gold-400 text-ink-950 shadow-glow'
                  : 'bg-ink-850 border-ink-600 text-ink-500'
              } ${isCurrent ? 'scale-110' : ''}`}
            >
              <Icon size={16} />
            </div>
            <span
              className={`mt-2 text-xs text-center ${done ? 'text-ink-100 font-medium' : 'text-ink-500'}`}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default OrderTracker;
