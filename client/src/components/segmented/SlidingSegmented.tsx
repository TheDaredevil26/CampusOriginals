import { motion } from 'framer-motion';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SlidingSegmentedProps<T extends string> {
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function SlidingSegmented<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  size = 'md',
  className = '',
}: SlidingSegmentedProps<T>) {
  const pad = size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-xs';

  return (
    <div
      className={`inline-flex items-center p-1 rounded-full bg-white/50 border border-white/70 shadow-sm backdrop-blur-md ${className}`}
      role="tablist"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`relative z-10 ${pad} font-semibold rounded-full transition-colors duration-150 ${
              active ? 'text-white' : 'text-ink-500 hover:text-ink-900'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-[var(--orange-500)] to-[var(--coral-500)] shadow-[0_4px_14px_rgba(252,128,25,0.35)]"
              />
            )}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
