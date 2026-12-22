import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export const ToastContainer: React.FC = () => {
  const toasts = useAppStore((s) => s.toasts);

  return (
    <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon =
            t.tone === 'success' ? CheckCircle2 : t.tone === 'warning' ? AlertTriangle : Info;
          const iconColor =
            t.tone === 'success'
              ? 'text-[var(--success)]'
              : t.tone === 'warning'
              ? 'text-[var(--warning)]'
              : 'text-[var(--orange-500)]';
          return (
            <motion.div
              key={t.id}
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="glass-floating px-4 py-2 flex items-center gap-2 text-xs font-semibold text-ink-900 pointer-events-auto"
            >
              <Icon className={`w-4 h-4 ${iconColor}`} />
              <span>{t.title}</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
