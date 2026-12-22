import React, { useState } from 'react';
import { GlassCard } from '../components/glass/GlassCard';
import { DietaryMark } from '../components/glass/DietaryMark';
import { SlidingSegmented } from '../components/segmented/SlidingSegmented';
import { ToggleSwitch } from '../components/toggle/ToggleSwitch';
import { PriceCapSlider } from '../components/slider/PriceCapSlider';
import { PriceMeter } from '../components/meter/PriceMeter';
import { ComboTray } from '../components/tray/ComboTray';
import { useAppStore } from '../store/useAppStore';

export const ComponentGallery: React.FC = () => {
  const [diet, setDiet] = useState<'any' | 'veg' | 'nonveg'>('any');
  const [toggleOn, setToggleOn] = useState(true);
  const [price, setPrice] = useState(139);
  const addToast = useAppStore((s) => s.addToast);
  const items = useAppStore((s) => s.items);
  const [trayIds, setTrayIds] = useState<string[]>(['i1', 'i5', 'i7']);

  const trayItems = items.filter((i) => trayIds.includes(i.id));

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900">
            Phase 1 · Design Tokens & Component Gallery
          </h1>
          <p className="text-sm text-ink-500 mt-1">
            Glassmorphism surfaces, sliding controls, price meter, and tactile tokens for Campus Originals.
          </p>
        </div>
        <button
          type="button"
          onClick={() => addToast('Glass toast notification · 3s auto-dismiss', 'success')}
          className="px-4 py-2 rounded-full bg-gradient-to-r from-[var(--orange-500)] to-[var(--coral-500)] text-white text-xs font-bold shadow-[0_6px_18px_rgba(252,128,25,0.3)]"
        >
          Trigger Glass Toast
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <GlassCard variant="card" className="p-5 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-ink-500">
            Glass Surfaces & Tokens
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-[12px] bg-[var(--orange-500)] text-white text-xs font-semibold">
              #FC8019
            </span>
            <span className="px-3 py-1 rounded-[12px] bg-[var(--coral-500)] text-white text-xs font-semibold">
              #FF5E62
            </span>
            <span className="px-3 py-1 rounded-[12px] bg-[var(--ink-900)] text-white text-xs font-semibold">
              #1B1E2B
            </span>
            <span className="px-3 py-1 rounded-[12px] bg-[var(--success)] text-white text-xs font-semibold">
              #1BA672
            </span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <DietaryMark veg={true} size="md" />
            <span className="text-xs font-medium text-ink-900">Veg mark</span>
            <DietaryMark veg={false} size="md" />
            <span className="text-xs font-medium text-ink-900">Non-veg mark</span>
          </div>
          <div className="h-10 rounded-[12px] shimmer border border-white/60 flex items-center px-3 text-xs text-ink-500 font-medium">
            Skeleton shimmer placeholder
          </div>
        </GlassCard>

        <GlassCard variant="raised" className="p-5 space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-ink-500">
            Sliding Controls & Toggle
          </div>
          <SlidingSegmented
            layoutId="gallery-diet"
            value={diet}
            onChange={setDiet}
            options={[
              { value: 'any', label: 'Any' },
              { value: 'veg', label: 'Veg' },
              { value: 'nonveg', label: 'Non-veg' },
            ]}
          />
          <div className="flex items-center justify-between pt-2">
            <span className="text-sm font-semibold text-ink-900">
              Item allowed in combos
            </span>
            <ToggleSwitch checked={toggleOn} onChange={setToggleOn} label="Toggle demo" />
          </div>
          <PriceCapSlider min={99} max={169} value={price} onChange={setPrice} />
        </GlassCard>

        <div className="space-y-4">
          <PriceMeter comboPrice={price} usualPrice={227} cap={149} />
          <ComboTray
            items={trayItems}
            comboPrice={price}
            onRemoveItem={(id) => setTrayIds((prev) => prev.filter((x) => x !== id))}
            onProceed={() => addToast('Combo tray ready for Phase 2!', 'info')}
            canProceed={price <= 149}
            reason="Over ₹149 campus cap"
          />
        </div>
      </div>
    </div>
  );
};
