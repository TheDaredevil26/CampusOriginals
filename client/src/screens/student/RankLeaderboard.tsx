import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Crown } from 'lucide-react';
import { GlassCard } from '../../components/glass/GlassCard';
import { SlidingSegmented } from '../../components/segmented/SlidingSegmented';
import { useAppStore } from '../../store/useAppStore';

type RankTab = 'votes' | 'orders' | 'hostels';

export const RankLeaderboard: React.FC = () => {
  const combos = useAppStore((s) => s.combos);
  const users = useAppStore((s) => s.users);
  const outlets = useAppStore((s) => s.outlets);
  const [tab, setTab] = useState<RankTab>('votes');

  const liveWinners = useMemo(
    () => combos.filter((c) => c.status === 'live').slice(0, 3),
    [combos]
  );

  const sortedCombos = useMemo(() => {
    return [...combos]
      .filter((c) => c.status === 'voting' || c.status === 'live' || c.status === 'approved')
      .sort((a, b) => (tab === 'orders' ? b.orders - a.orders : b.votes - a.votes));
  }, [combos, tab]);

  const hostelStats = useMemo(() => {
    const map = new Map<string, { hostel: string; votes: number; orders: number }>();
    for (const u of users) {
      if (!map.has(u.hostel)) {
        map.set(u.hostel, { hostel: u.hostel, votes: 0, orders: 0 });
      }
    }
    for (const c of combos) {
      const creator = users.find((u) => u.id === c.creatorId);
      if (creator) {
        const entry = map.get(creator.hostel);
        if (entry) {
          entry.votes += c.votes;
          entry.orders += c.orders;
        }
      }
    }
    return [...map.values()].sort((a, b) => b.votes + b.orders * 2 - (a.votes + a.orders * 2));
  }, [combos, users]);

  const maxComboMetric = Math.max(
    1,
    ...sortedCombos.map((c) => (tab === 'orders' ? c.orders : c.votes))
  );
  const maxHostelScore = Math.max(
    1,
    ...hostelStats.map((h) => h.votes + h.orders * 2)
  );

  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="space-y-4 pb-4">
      <div>
        <h1 className="font-display text-lg font-bold text-ink-900">Campus Leaderboard</h1>
        <p className="text-[11px] text-ink-500">Top combos & hostel league standings</p>
      </div>

      {/* Weekly winners strip (S4.3) */}
      {liveWinners.length > 0 && (
        <GlassCard variant="dark" className="p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--orange-500)] mb-2">
            <Crown className="w-3.5 h-3.5" />
            <span>Week 5 Live Winners</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-0.5">
            {liveWinners.map((w) => (
              <div
                key={w.id}
                className="px-2.5 py-1.5 rounded-[12px] bg-white/10 border border-white/15 shrink-0"
              >
                <div className="text-xs font-bold text-white">{w.name}</div>
                <div className="text-[10px] text-white/70 tabular-nums">
                  ₹{w.comboPrice} · {w.orders} orders
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      <SlidingSegmented
        layoutId="rank-tab"
        size="sm"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'votes', label: 'By Votes' },
          { value: 'orders', label: 'By Orders' },
          { value: 'hostels', label: 'Hostel League' },
        ]}
      />

      {tab !== 'hostels' ? (
        <div className="space-y-2">
          {sortedCombos.map((c, idx) => {
            const val = tab === 'orders' ? c.orders : c.votes;
            const pct = Math.round((val / maxComboMetric) * 100);
            const outlet = outlets.find((o) => o.id === c.outletId);
            return (
              <GlassCard key={c.id} className="p-3">
                <div className="flex items-center justify-between text-xs font-bold text-ink-900">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="w-5 text-center">{medals[idx] ?? `#${idx + 1}`}</span>
                    <span className="truncate">{c.name}</span>
                  </div>
                  <span className="tabular-nums text-[var(--orange-600)]">
                    {val} {tab}
                  </span>
                </div>
                <div className="text-[10px] text-ink-500 ml-6 mb-1.5">{outlet?.name}</div>
                <div className="h-2 rounded-full bg-white/70 overflow-hidden ml-6">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(6, pct)}%` }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-[var(--orange-500)] to-[var(--coral-500)]"
                  />
                </div>
              </GlassCard>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2.5">
          {hostelStats.map((h, idx) => {
            const score = h.votes + h.orders * 2;
            const pct = Math.round((score / maxHostelScore) * 100);
            return (
              <GlassCard key={h.hostel} className="p-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-[var(--orange-500)]" />
                    <span className="font-display text-sm font-bold text-ink-900">
                      {medals[idx] ?? `#${idx + 1}`} {h.hostel}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-ink-900 tabular-nums">
                    {h.votes} votes · {h.orders} orders
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-white/70 overflow-hidden mt-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(8, pct)}%` }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-[var(--success)] to-[var(--orange-500)]"
                  />
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
