import React from 'react';

interface PriceCapSliderProps {
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
  step?: number;
}

export const PriceCapSlider: React.FC<PriceCapSliderProps> = ({
  min,
  max,
  value,
  onChange,
  step = 1,
}) => {
  const safeMax = Math.max(max, min + 1);
  const pct = Math.min(100, Math.max(0, ((value - min) / (safeMax - min)) * 100));

  const ticks: number[] = [];
  const firstTick = Math.ceil(min / 10) * 10;
  for (let t = firstTick; t <= safeMax; t += 10) {
    ticks.push(t);
  }

  return (
    <div className="w-full select-none">
      <div className="relative h-8 flex items-center">
        {/* Track */}
        <div className="w-full h-2 rounded-full bg-white/70 border border-white/80 overflow-hidden shadow-inner">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--orange-500)] to-[var(--coral-500)]"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Tick marks every ₹10 */}
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 pointer-events-none flex justify-between px-1">
          {ticks.map((t) => {
            const tickPct = ((t - min) / (safeMax - min)) * 100;
            return (
              <span
                key={t}
                style={{ left: `${tickPct}%` }}
                className="absolute w-0.5 h-2.5 bg-ink-900/15 rounded-full -translate-x-1/2"
              />
            );
          })}
        </div>

        {/* Glass thumb visual */}
        <div
          style={{ left: `${pct}%` }}
          className="pointer-events-none absolute -translate-x-1/2 w-6 h-6 rounded-full bg-white/90 border-2 border-[var(--orange-500)] shadow-[0_4px_12px_rgba(252,128,25,0.3)] backdrop-blur-md"
        />

        {/* Native range input */}
        <input
          type="range"
          min={min}
          max={safeMax}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer"
          aria-label="Combo price"
        />
      </div>
      <div className="flex justify-between text-[10px] font-medium text-ink-500 tabular-nums mt-0.5">
        <span>Min ₹{min}</span>
        <span>Cap ₹{safeMax}</span>
      </div>
    </div>
  );
};
