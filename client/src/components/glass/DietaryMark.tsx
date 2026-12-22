import React from 'react';

interface DietaryMarkProps {
  veg: boolean;
  size?: 'sm' | 'md';
}

export const DietaryMark: React.FC<DietaryMarkProps> = ({ veg, size = 'sm' }) => {
  const box = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const dot = size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2';
  const color = veg ? 'border-[var(--veg)]' : 'border-[var(--nonveg)]';
  const fill = veg ? 'bg-[var(--veg)]' : 'bg-[var(--nonveg)]';

  return (
    <span
      className={`inline-flex items-center justify-center ${box} rounded-[4px] border-[1.5px] ${color} bg-white/80 shrink-0`}
      title={veg ? 'Veg' : 'Non-veg'}
    >
      <span className={`${dot} rounded-full ${fill}`} />
    </span>
  );
};
