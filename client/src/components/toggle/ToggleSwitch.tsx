import React from 'react';
import { motion } from 'framer-motion';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ checked, onChange, label }) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative w-[52px] h-[30px] rounded-full p-[3px] transition-colors duration-200 border ${
        checked
          ? 'bg-[var(--orange-500)] border-[var(--orange-600)]'
          : 'bg-ink-500/25 border-white/60'
      }`}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 520, damping: 32 }}
        className={`block w-6 h-6 rounded-full bg-white shadow-md ${
          checked ? 'ml-[22px]' : 'ml-0'
        }`}
      />
    </button>
  );
};
