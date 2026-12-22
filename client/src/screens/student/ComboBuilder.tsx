import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Check, Lock, Plus, Sparkles } from 'lucide-react';
import { GlassCard } from '../../components/glass/GlassCard';
import { DietaryMark } from '../../components/glass/DietaryMark';
import { SlidingSegmented } from '../../components/segmented/SlidingSegmented';
import { PriceMeter } from '../../components/meter/PriceMeter';
import { PriceCapSlider } from '../../components/slider/PriceCapSlider';
import { ComboTray } from '../../components/tray/ComboTray';
import { useAppStore } from '../../store/useAppStore';
import type { ItemCategory } from '../../types';

interface ComboBuilderProps {
  selectedOutletId: string;
  onOutletChange: (id: string) => void;
}

const CATEGORIES: ItemCategory[] = ['Main', 'Side', 'Drink', 'Dessert'];

export const ComboBuilder: React.FC<ComboBuilderProps> = ({
  selectedOutletId,
  onOutletChange,
}) => {
  const outlets = useAppStore((s) => s.outlets);
  const allItems = useAppStore((s) => s.items);
  const config = useAppStore((s) => s.config);
  const hydrate = useAppStore((s) => s.hydrate);
  const addToast = useAppStore((s) => s.addToast);
  const setStudentTab = useAppStore((s) => s.setStudentTab);

  const [dietFilter, setDietFilter] = useState<'any' | 'veg' | 'nonveg'>('any');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [comboName, setComboName] = useState('');
  const [suggestedNames, setSuggestedNames] = useState<string[]>([]);
  const [riskFlags, setRiskFlags] = useState<Array<{ tag: string; itemName: string; message: string }>>([]);
  const [comboPrice, setComboPrice] = useState(129);
  const [submitting, setSubmitting] = useState(false);

  const outlet = outlets.find((o) => o.id === selectedOutletId) ?? outlets[0];

  const outletItems = useMemo(() => {
    if (!outlet) return [];
    return allItems.filter((item) => {
      if (item.outletId !== outlet.id) return false;
      if (dietFilter === 'veg') return item.veg;
      if (dietFilter === 'nonveg') return !item.veg;
      return true;
    });
  }, [allItems, outlet, dietFilter]);

  const selectedItems = useMemo(
    () => selectedIds.map((id) => allItems.find((i) => i.id === id)).filter((i): i is NonNullable<typeof i> => Boolean(i)),
    [selectedIds, allItems]
  );

  const usualPrice = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.menuPrice, 0),
    [selectedItems]
  );

  // Auto-update combo price when items change so adding a 4th item that exceeds cap turns meter red immediately
  useEffect(() => {
    if (!outlet) return;
    if (selectedItems.length === 0) {
      setComboPrice(outlet.minComboPrice);
      return;
    }
    const discounted = Math.round(usualPrice * 0.63);
    setComboPrice(Math.max(outlet.minComboPrice, discounted));
  }, [usualPrice, selectedItems.length, outlet]);

  // Fetch AI risk flags when items change
  useEffect(() => {
    if (selectedIds.length === 0) {
      setRiskFlags([]);
      return;
    }
    fetch('/api/ai/risk-flags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemIds: selectedIds }),
    })
      .then((r) => r.json())
      .then((d) => setRiskFlags(d.flags ?? []))
      .catch(() => setRiskFlags([]));
  }, [selectedIds]);

  const mainsCount = selectedItems.filter((i) => i.category === 'Main').length;
  const sideOrDrinkCount = selectedItems.filter(
    (i) => i.category === 'Side' || i.category === 'Drink'
  ).length;
  const underCap = comboPrice <= config.priceCap;
  const aboveMin = outlet ? comboPrice >= outlet.minComboPrice : true;

  let invalidReason = '';
  if (mainsCount !== 1) invalidReason = 'Pick exactly 1 Main';
  else if (sideOrDrinkCount < 1) invalidReason = 'Add at least 1 Side or Drink';
  else if (selectedItems.length > 4) invalidReason = 'Maximum 4 items allowed';
  else if (!underCap) invalidReason = `Over ₹${config.priceCap} campus cap`;
  else if (!aboveMin) invalidReason = `Below ₹${outlet?.minComboPrice} outlet minimum`;
  else if (comboName.trim().length < 2) invalidReason = 'Name your combo to submit';

  const canSubmit = invalidReason === '' && !submitting;

  const toggleItem = (id: string, allowed: boolean, category: ItemCategory) => {
    if (!allowed) return;
    if (selectedIds.includes(id)) {
      setSelectedIds((prev) => prev.filter((x) => x !== id));
      return;
    }
    if (selectedIds.length >= 4) {
      addToast('Maximum 4 items per combo', 'warning');
      return;
    }
    if (category === 'Main' && mainsCount >= 1) {
      addToast('Only 1 Main allowed — replace current Main first', 'warning');
      return;
    }
    setSelectedIds((prev) => [...prev, id]);
  };

  const handleSuggestNames = async () => {
    if (!outlet) return;
    try {
      const res = await fetch(`/api/ai/suggest-names?outletId=${outlet.id}`);
      const data = await res.json();
      setSuggestedNames(data.names ?? []);
      if (data.names?.[0] && !comboName) {
        setComboName(data.names[0]);
      }
    } catch {
      addToast('Could not fetch name ideas', 'warning');
    }
  };

  const handleSubmit = async () => {
    if (!canSubmit || !outlet) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/combos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          outletId: outlet.id,
          name: comboName.trim(),
          itemIds: selectedIds,
          comboPrice,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        addToast(data.error || 'Could not submit combo', 'warning');
        return;
      }
      if (data.state) hydrate(data.state);
      addToast(`"${comboName.trim()}" entered campus voting!`, 'success');
      setSelectedIds([]);
      setComboName('');
      setStudentTab('vote');
    } catch {
      addToast('Network error submitting combo', 'warning');
    } finally {
      setSubmitting(false);
    }
  };

  if (!outlet) return null;

  return (
    <div className="space-y-3 pb-4">
      {/* Outlet selector */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {outlets.map((o) => {
          const active = o.id === outlet.id;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => {
                onOutletChange(o.id);
                setSelectedIds([]);
                setSuggestedNames([]);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 border transition-all ${
                active
                  ? 'bg-[var(--ink-900)] text-white border-transparent shadow-sm'
                  : 'bg-white/65 text-ink-900 border-white/80'
              }`}
            >
              {o.name}
            </button>
          );
        })}
      </div>

      {/* Live Price Meter */}
      <PriceMeter comboPrice={comboPrice} usualPrice={usualPrice} cap={config.priceCap} />

      {/* Rules + Dietary filter */}
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] font-semibold text-ink-500">
          1 Main · 1+ Side/Drink · Max 4
        </div>
        <SlidingSegmented
          layoutId="builder-diet"
          size="sm"
          value={dietFilter}
          onChange={setDietFilter}
          options={[
            { value: 'any', label: 'Any' },
            { value: 'veg', label: 'Veg' },
            { value: 'nonveg', label: 'Non-veg' },
          ]}
        />
      </div>

      {/* Price slider when items selected */}
      {selectedItems.length > 0 && (
        <GlassCard className="px-3.5 py-2.5">
          <div className="flex items-center justify-between text-xs font-bold text-ink-900 mb-1">
            <span>Tune combo price</span>
            <span className="tabular-nums text-[var(--orange-600)]">₹{comboPrice}</span>
          </div>
          <PriceCapSlider
            min={outlet.minComboPrice}
            max={Math.max(config.priceCap + 30, comboPrice)}
            value={comboPrice}
            onChange={setComboPrice}
          />
        </GlassCard>
      )}

      {/* Name + AI suggest */}
      <GlassCard className="p-3 space-y-2">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={comboName}
            onChange={(e) => setComboName(e.target.value)}
            placeholder="Name your combo (e.g. Deadline Night)"
            className="flex-1 bg-white/75 border border-white rounded-full px-3 py-1.5 text-xs font-semibold text-ink-900 placeholder:text-ink-500/70 focus:outline-none focus:ring-2 focus:ring-[var(--orange-500)]"
          />
          <button
            type="button"
            onClick={handleSuggestNames}
            className="px-2.5 py-1.5 rounded-full bg-[var(--orange-100)] text-[var(--orange-600)] text-[11px] font-bold flex items-center gap-1 shrink-0"
          >
            <Sparkles className="w-3 h-3" />
            Suggest
          </button>
        </div>

        {suggestedNames.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {suggestedNames.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setComboName(n)}
                className="px-2 py-0.5 rounded-full bg-white/80 border border-white text-[10px] font-semibold text-ink-900 hover:bg-[var(--orange-100)]"
              >
                {n}
              </button>
            ))}
          </div>
        )}

        {riskFlags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {riskFlags.slice(0, 2).map((rf, idx) => (
              <span
                key={`${rf.tag}-${idx}`}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--warning)]/15 text-[#9A5B00] text-[10px] font-semibold"
              >
                <AlertTriangle className="w-3 h-3" />
                {rf.message}
              </span>
            ))}
          </div>
        )}
      </GlassCard>

      {/* Menu categories */}
      {CATEGORIES.map((cat) => {
        const catItems = outletItems.filter((i) => i.category === cat);
        if (catItems.length === 0) return null;
        return (
          <div key={cat} className="space-y-1.5">
            <div className="text-xs font-bold text-ink-900 uppercase tracking-wider px-1">
              {cat}
            </div>
            <div className="grid grid-cols-1 gap-2">
              {catItems.map((item) => {
                const picked = selectedIds.includes(item.id);
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileTap={item.allowed ? { scale: 0.98 } : undefined}
                    onClick={() => toggleItem(item.id, item.allowed, item.category)}
                    disabled={!item.allowed}
                    className={`w-full text-left p-3 rounded-[16px] border transition-all flex items-center justify-between gap-2 ${
                      !item.allowed
                        ? 'bg-white/30 border-white/40 opacity-55 cursor-not-allowed'
                        : picked
                        ? 'bg-[var(--orange-100)]/85 border-[var(--orange-500)] shadow-sm'
                        : 'glass-card hover:bg-white/75'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <DietaryMark veg={item.veg} />
                        <span className="text-xs font-bold text-ink-900 truncate">
                          {item.name}
                        </span>
                      </div>
                      {item.description && (
                        <div className="text-[10px] text-ink-500 truncate mt-0.5">
                          {item.description}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-bold text-ink-900 tabular-nums">
                        ₹{item.menuPrice}
                      </span>
                      {!item.allowed ? (
                        <span className="w-6 h-6 rounded-full bg-ink-500/15 flex items-center justify-center text-ink-500">
                          <Lock className="w-3 h-3" />
                        </span>
                      ) : picked ? (
                        <span className="w-6 h-6 rounded-full bg-[var(--orange-500)] flex items-center justify-center text-white">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="w-6 h-6 rounded-full bg-white/80 border border-white flex items-center justify-center text-[var(--orange-500)]">
                          <Plus className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Combo Tray */}
      <ComboTray
        items={selectedItems}
        comboPrice={comboPrice}
        onRemoveItem={(id) => setSelectedIds((prev) => prev.filter((x) => x !== id))}
        onProceed={handleSubmit}
        canProceed={canSubmit}
        reason={invalidReason}
      />
    </div>
  );
};
