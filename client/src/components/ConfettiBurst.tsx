import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ConfettiBurstProps {
  triggerKey: number;
}

const COLORS = ['#FC8019', '#FF5E62', '#F5A524', '#1BA672', '#A78BFA'];

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ triggerKey }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (triggerKey === 0) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    setVisible(true);
    const t = setTimeout(() => setVisible(false), 1100);
    return () => clearTimeout(t);
  }, [triggerKey]);

  const pieces = Array.from({ length: 22 }, (_, i) => {
    const angle = (i / 22) * Math.PI * 2;
    const dist = 65 + (i % 4) * 26;
    return {
      id: i,
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist - 20,
      rotate: (i * 47) % 360,
      color: COLORS[i % COLORS.length],
    };
  });

  return (
    <AnimatePresence>
      {visible && (
        <div
          className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
          aria-hidden="true"
        >
          {pieces.map((p) => (
            <motion.span
              key={p.id}
              initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
              animate={{ x: p.x, y: p.y, scale: 1, opacity: 0, rotate: p.rotate }}
              transition={{ duration: 0.95, ease: 'easeOut' }}
              style={{ backgroundColor: p.color }}
              className="absolute w-2.5 h-2.5 rounded-[3px]"
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
};
