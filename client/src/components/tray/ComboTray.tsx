import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, X } from 'lucide-react';
import type { Item } from '../../types';

interface ComboTrayProps {
  items: Item[];
  comboPrice: number;
  onRemoveItem: (id: string) => void;
  onProceed?: () => void;
  canProceed?: boolean;
  reason?: string;
}

export const ComboTray: React.FC<ComboTrayProps> = ({
  items,
  comboPrice,
  onRemoveItem,
  onProceed,
  canProceed = true,
  reason,
}) => {
  return (
    <AnimatePresence>
      {items.length > 0 && (
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="glass-raised rounded-[24px] p-3 border border-white/85"
        >
          <div className="w-8 h-1 rounded-full bg-ink-500/25 mx-auto mb-2" />
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-900">
              <ShoppingBag className="w-3.5 h-3.5 text-[var(--orange-500)]" />
              <span>{items.length}/4 items selected</span>
            </div>
            <span className="font-display text-sm font-bold tabular-nums text-ink-900">
              ₹{comboPrice}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-2.5">
            {items.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/80 border border-white text-[11px] font-medium text-ink-900"
              >
                {item.name}
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.id)}
                  className="text-ink-500 hover:text-[var(--nonveg)]"
                  aria-label={`Remove ${item.name}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          {onProceed && (
            <button
              type="button"
              disabled={!canProceed}
              onClick={onProceed}
              className={`w-full py-2 rounded-full text-xs font-bold transition-all ${
                canProceed
                  ? 'bg-gradient-to-r from-[var(--orange-500)] to-[var(--coral-500)] text-white shadow-[0_6px_18px_rgba(252,128,25,0.32)]'
                  : 'bg-ink-500/20 text-ink-500 cursor-not-allowed'
              }`}
            >
              {canProceed ? 'Submit Combo for Voting' : reason || 'Complete combo rules'}
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
