import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Check, ChefHat, Inbox, Settings2, TrendingUp, X } from 'lucide-react';
import { GlassCard } from '../../components/glass/GlassCard';
import { DietaryMark } from '../../components/glass/DietaryMark';
import { ToggleSwitch } from '../../components/toggle/ToggleSwitch';
import { useAppStore } from '../../store/useAppStore';

type ConsoleTab = 'inbox' | 'setup' | 'demand';

const HOURLY_SEED = [
  { hour: '12p', orders: 18 },
  { hour: '1p', orders: 34 },
  { hour: '4p', orders: 22 },
  { hour: '7p', orders: 41 },
  { hour: '9p', orders: 64 },
  { hour: '11p', orders: 82 },
  { hour: '1a', orders: 49 },
];

export const RestaurantConsole: React.FC = () => {
  const outlets = useAppStore((s) => s.outlets);
  const items = useAppStore((s) => s.items);
  const combos = useAppStore((s) => s.combos);
  const users = useAppStore((s) => s.users);
  const config = useAppStore((s) => s.config);
  const hydrate = useAppStore((s) => s.hydrate);
  const addToast = useAppStore((s) => s.addToast);

  const [tab, setTab] = useState<ConsoleTab>('inbox');
  const [outletId, setOutletId] = useState('o1');
  const [chainMode, setChainMode] = useState(false);
  const [counterDrafts, setCounterDrafts] = useState<Record<string, number>>({});

  const outlet = outlets.find((o) => o.id === outletId) ?? outlets[0];
  const outletItems = useMemo(
    () => items.filter((i) => i.outletId === (outlet?.id ?? 'o1')),
    [items, outlet]
  );

  const [minPriceDraft, setMinPriceDraft] = useState<number>(outlet?.minComboPrice ?? 99);
  const [weeklyCapDraft, setWeeklyCapDraft] = useState<number>(outlet?.weeklyComboCap ?? 3);

  const inboxCombos = useMemo(() => {
    return [...combos]
      .filter((c) => c.status === 'voting' || c.status === 'approved' || c.status === 'live')
      .sort((a, b) => b.votes - a.votes);
  }, [combos]);

  const liveCombos = useMemo(
    () => combos.filter((c) => c.status === 'live'),
    [combos]
  );

  const calcEconomics = (comboPrice: number, itemIds: string[]) => {
    const comboItems = items.filter((i) => itemIds.includes(i.id));
    const foodCost = comboItems.reduce((sum, i) => sum + i.cost, 0);
    const commission = Math.round(comboPrice * config.commissionRate);
    const margin = comboPrice - foodCost - commission - config.packaging;
    const marginPct = comboPrice > 0 ? Math.round((margin / comboPrice) * 100) : 0;
    const badge =
      marginPct >= 25
        ? { label: 'Healthy', cls: 'bg-[var(--success)]/15 text-[var(--success)]' }
        : marginPct >= 10
        ? { label: 'Thin', cls: 'bg-[var(--warning)]/20 text-[#9A5B00]' }
        : { label: 'Loss', cls: 'bg-[var(--nonveg)]/15 text-[var(--nonveg)]' };

    return { foodCost, commission, margin, marginPct, badge, comboItems };
  };

  const handleDecision = async (
    comboId: string,
    decision: 'approve' | 'counter' | 'reject',
    counterOfferPrice?: number
  ) => {
    try {
      const res = await fetch(`/api/combos/${comboId}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, counterOfferPrice }),
      });
      const data = await res.json();
      if (!res.ok) {
        addToast(data.error || 'Action failed', 'warning');
        return;
      }
      if (data.state) hydrate(data.state);
      addToast(
        decision === 'approve'
          ? 'Combo approved & live in Student App!'
          : decision === 'counter'
          ? `Counter-offer ₹${counterOfferPrice} sent & live!`
          : 'Combo rejected',
        decision === 'reject' ? 'info' : 'success'
      );
    } catch {
      addToast('Network error saving decision', 'warning');
    }
  };

  const handleToggleAllowed = async (itemId: string, nextAllowed: boolean) => {
    if (!outlet) return;
    try {
      const res = await fetch(`/api/outlets/${outlet.id}/rules`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemUpdates: [{ id: itemId, allowed: nextAllowed }],
        }),
      });
      const data = await res.json();
      if (data.state) hydrate(data.state);
    } catch {
      addToast('Could not update item rule', 'warning');
    }
  };

  const handleUpdateCost = async (itemId: string, cost: number) => {
    if (!outlet) return;
    try {
      const res = await fetch(`/api/outlets/${outlet.id}/rules`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemUpdates: [{ id: itemId, cost }],
        }),
      });
      const data = await res.json();
      if (data.state) hydrate(data.state);
    } catch {
      // ignore
    }
  };

  const handleSaveOutletRules = async () => {
    if (!outlet) return;
    try {
      const res = await fetch(`/api/outlets/${outlet.id}/rules`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          minComboPrice: minPriceDraft,
          weeklyComboCap: weeklyCapDraft,
          chainMode,
        }),
      });
      const data = await res.json();
      if (data.state) hydrate(data.state);
      addToast(chainMode ? 'Rules applied across chain outlets' : 'Outlet rules saved', 'success');
    } catch {
      addToast('Could not save rules', 'warning');
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] grid grid-cols-12 gap-5 items-start">
      {/* Left rail navigation */}
      <GlassCard className="col-span-12 md:col-span-3 p-4 space-y-2">
        <div className="flex items-center gap-2 px-2 pb-2 border-b border-white/60">
          <ChefHat className="w-5 h-5 text-[var(--orange-500)]" />
          <div>
            <div className="font-display text-sm font-bold text-ink-900">Meera · Partner</div>
            <div className="text-[11px] text-ink-500">{outlet?.name}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setTab('inbox')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[14px] text-xs font-bold transition-colors ${
            tab === 'inbox'
              ? 'bg-[var(--orange-500)] text-white shadow-sm'
              : 'text-ink-900 hover:bg-white/60'
          }`}
        >
          <Inbox className="w-4 h-4" />
          Combo Inbox
        </button>

        <button
          type="button"
          onClick={() => setTab('setup')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[14px] text-xs font-bold transition-colors ${
            tab === 'setup'
              ? 'bg-[var(--orange-500)] text-white shadow-sm'
              : 'text-ink-900 hover:bg-white/60'
          }`}
        >
          <Settings2 className="w-4 h-4" />
          Partner Setup
        </button>

        <button
          type="button"
          onClick={() => setTab('demand')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[14px] text-xs font-bold transition-colors ${
            tab === 'demand'
              ? 'bg-[var(--orange-500)] text-white shadow-sm'
              : 'text-ink-900 hover:bg-white/60'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          Demand & Prep
        </button>
      </GlassCard>

      {/* Main content */}
      <div className="col-span-12 md:col-span-9 space-y-4">
        {tab === 'inbox' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-ink-900">
                  Top Voted Combo Inbox
                </h2>
                <p className="text-xs text-ink-500">
                  Margin calculated after food cost, 22% commission & ₹{config.packaging} packaging (Illustrative)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {inboxCombos.map((c) => {
                const econ = calcEconomics(c.comboPrice, c.itemIds);
                const creator = users.find((u) => u.id === c.creatorId);
                const cOutlet = outlets.find((o) => o.id === c.outletId);
                const counterVal = counterDrafts[c.id] ?? Math.min(config.priceCap, c.comboPrice + 10);

                return (
                  <GlassCard key={c.id} className="p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display text-base font-bold text-ink-900">
                            {c.name}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${econ.badge.cls}`}>
                            {econ.badge.label} ({econ.marginPct}%)
                          </span>
                          {c.status === 'live' && (
                            <span className="px-2 py-0.5 rounded-full bg-[var(--ink-900)] text-white text-[10px] font-bold">
                              LIVE
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-ink-500 mt-0.5">
                          {cOutlet?.name} · {c.votes} votes · by {creator?.name}
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {econ.comboItems.map((it) => (
                            <span
                              key={it.id}
                              className="px-2 py-0.5 rounded-full bg-white/75 border border-white text-[11px] font-medium text-ink-900"
                            >
                              {it.name} (cost ₹{it.cost})
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="text-right tabular-nums">
                        <div className="font-display text-lg font-bold text-ink-900">
                          ₹{c.comboPrice}
                        </div>
                        <div className="text-[11px] text-ink-500">
                          Net margin: <strong className="text-ink-900">₹{econ.margin}</strong>/order
                        </div>
                      </div>
                    </div>

                    {c.status !== 'live' && (
                      <div className="flex flex-wrap items-center justify-end gap-2 mt-3 pt-3 border-t border-white/60">
                        <div className="flex items-center gap-1.5 mr-auto">
                          <span className="text-[11px] font-semibold text-ink-500">Counter ₹</span>
                          <input
                            type="number"
                            value={counterVal}
                            onChange={(e) =>
                              setCounterDrafts((d) => ({ ...d, [c.id]: Number(e.target.value) }))
                            }
                            className="w-16 px-2 py-1 rounded-full bg-white/80 border border-white text-xs font-bold tabular-nums"
                          />
                          <button
                            type="button"
                            onClick={() => handleDecision(c.id, 'counter', counterVal)}
                            className="px-3 py-1 rounded-full bg-white/80 border border-white text-xs font-bold text-ink-900 hover:bg-white"
                          >
                            Counter & Approve
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDecision(c.id, 'reject')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--nonveg)]/10 text-[var(--nonveg)] text-xs font-bold"
                        >
                          <X className="w-3.5 h-3.5" />
                          Reject
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDecision(c.id, 'approve')}
                          className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-[var(--success)] text-white text-xs font-bold shadow-sm"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Approve
                        </button>
                      </div>
                    )}
                  </GlassCard>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'setup' && outlet && (
          <div className="space-y-4">
            <GlassCard className="p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex gap-2">
                {outlets.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => {
                      setOutletId(o.id);
                      setMinPriceDraft(o.minComboPrice);
                      setWeeklyCapDraft(o.weeklyComboCap);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                      o.id === outlet.id
                        ? 'bg-[var(--ink-900)] text-white border-transparent'
                        : 'bg-white/60 text-ink-900 border-white'
                    }`}
                  >
                    {o.name}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-ink-900">Chain mode</span>
                <ToggleSwitch checked={chainMode} onChange={setChainMode} label="Chain mode" />
              </div>
            </GlassCard>

            <GlassCard className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-[11px] font-bold text-ink-500 mb-1">
                  Min Combo Price (₹)
                </label>
                <input
                  type="number"
                  value={minPriceDraft}
                  onChange={(e) => setMinPriceDraft(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-[12px] bg-white/80 border border-white text-sm font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-ink-500 mb-1">
                  Weekly Combo Cap
                </label>
                <input
                  type="number"
                  value={weeklyCapDraft}
                  onChange={(e) => setWeeklyCapDraft(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-[12px] bg-white/80 border border-white text-sm font-bold tabular-nums"
                />
              </div>
              <button
                type="button"
                onClick={handleSaveOutletRules}
                className="py-2.5 px-4 rounded-full bg-gradient-to-r from-[var(--orange-500)] to-[var(--coral-500)] text-white text-xs font-bold shadow-sm"
              >
                Save Partner Rules
              </button>
            </GlassCard>

            <GlassCard className="p-4 space-y-2">
              <div className="text-xs font-bold text-ink-900 mb-2">
                Allowed Menu Items & Food Cost (₹)
              </div>
              {outletItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-2 border-b border-white/50 last:border-0"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <DietaryMark veg={item.veg} />
                    <div className="truncate">
                      <div className="text-xs font-bold text-ink-900 truncate">{item.name}</div>
                      <div className="text-[10px] text-ink-500">
                        {item.category} · Menu ₹{item.menuPrice}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-ink-500">Cost ₹</span>
                      <input
                        type="number"
                        defaultValue={item.cost}
                        onBlur={(e) => handleUpdateCost(item.id, Number(e.target.value))}
                        className="w-14 px-2 py-1 rounded-[10px] bg-white/80 border border-white text-xs font-bold tabular-nums"
                      />
                    </div>
                    <ToggleSwitch
                      checked={item.allowed}
                      onChange={(val) => handleToggleAllowed(item.id, val)}
                      label={`Allow ${item.name}`}
                    />
                  </div>
                </div>
              ))}
            </GlassCard>
          </div>
        )}

        {tab === 'demand' && (
          <div className="grid grid-cols-12 gap-4">
            <GlassCard className="col-span-12 lg:col-span-7 p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-display text-sm font-bold text-ink-900">
                    Weekly Hourly Order Forecast
                  </h3>
                  <p className="text-[11px] text-ink-500">
                    Peak hostel demand 9 PM – 1 AM · Illustrative
                  </p>
                </div>
              </div>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={HOURLY_SEED}>
                    <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#686B78' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#686B78' }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="orders" fill="#FC8019" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            <div className="col-span-12 lg:col-span-5 space-y-4">
              <GlassCard className="p-4">
                <h3 className="font-display text-sm font-bold text-ink-900 mb-2">
                  Daily Batch Prep Summary
                </h3>
                <div className="space-y-2">
                  {liveCombos.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between text-xs py-1.5 border-b border-white/50 last:border-0"
                    >
                      <span className="font-semibold text-ink-900 truncate">{c.name}</span>
                      <span className="font-bold text-[var(--orange-600)] tabular-nums">
                        {Math.max(25, Math.round(c.votes * 0.8))} units/day
                      </span>
                    </div>
                  ))}
                </div>
              </GlassCard>

              <GlassCard variant="dark" className="p-4">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--orange-500)]">
                  Illustrative Kitchen Efficiency
                </div>
                <div className="font-display text-base font-bold mt-1">
                  3 Combos vs Full Menu
                </div>
                <div className="grid grid-cols-2 gap-3 mt-3 text-center">
                  <div className="p-2.5 rounded-[14px] bg-white/10">
                    <div className="font-display text-xl font-bold text-[#4ADE80] tabular-nums">
                      -38%
                    </div>
                    <div className="text-[10px] text-white/70">Prep time saved</div>
                  </div>
                  <div className="p-2.5 rounded-[14px] bg-white/10">
                    <div className="font-display text-xl font-bold text-white tabular-nums">
                      4.2 min
                    </div>
                    <div className="text-[10px] text-white/70">Avg ticket dispatch</div>
                  </div>
                </div>
              </GlassCard>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
