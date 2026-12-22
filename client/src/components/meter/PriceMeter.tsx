import React from 'react';

interface PriceMeterProps {
  comboPrice: number;
  usualPrice: number;
  cap: number;
}

export const PriceMeter: React.FC<PriceMeterProps> = ({ comboPrice, usualPrice, cap }) => {
  const ratio = cap > 0 ? Math.min(1.25, comboPrice / cap) : 0;
  const arcTotal = 188.5; // pi * 60
  const dashOffset = arcTotal * (1 - Math.min(1, ratio));

  const isOver = comboPrice > cap;
  const isNear = !isOver && comboPrice >= cap * 0.85;
  const strokeColor = isOver
    ? 'var(--nonveg)'
    : isNear
    ? 'var(--warning)'
    : 'var(--success)';

  const saving = Math.max(0, usualPrice - comboPrice);
  const savingPct = usualPrice > 0 ? Math.round((saving / usualPrice) * 100) : 0;

  return (
    <div className="glass-dark px-4 py-3 flex items-center justify-between gap-3">
      <div className="relative w-[132px] h-[74px] flex items-end justify-center shrink-0">
        <svg viewBox="0 0 140 78" className="w-full h-full overflow-visible">
          <path
            d="M 10 70 A 60 60 0 0 1 130 70"
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M 10 70 A 60 60 0 0 1 130 70"
            fill="none"
            stroke={strokeColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={arcTotal}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 180ms ease-out, stroke 150ms ease-out' }}
          />
        </svg>
        <div className="absolute bottom-0 text-center">
          <div className="font-display text-xl font-bold tabular-nums leading-none">
            ₹{comboPrice}
          </div>
          <div className="text-[10px] text-white/65 tabular-nums mt-0.5">of ₹{cap} cap</div>
        </div>
      </div>

      <div className="flex-1 text-right">
        <div className="text-[11px] text-white/65 tabular-nums">
          Usual <span className="line-through">₹{usualPrice}</span>
        </div>
        <div
          className={`font-display text-sm font-bold tabular-nums mt-0.5 ${
            isOver ? 'text-[#FF7A85]' : 'text-[#4ADE80]'
          }`}
        >
          {isOver ? `₹${comboPrice - cap} over cap` : `Save ₹${saving} (${savingPct}%)`}
        </div>
        <div className="text-[10px] text-white/60 mt-1">
          {isOver ? 'Remove an item or lower price' : isNear ? 'Near campus cap' : 'Healthy student deal'}
        </div>
      </div>
    </div>
  );
};
