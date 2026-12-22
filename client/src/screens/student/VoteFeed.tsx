import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Trophy } from 'lucide-react';
import { GlassCard } from '../../components/glass/GlassCard';
import { SlidingSegmented } from '../../components/segmented/SlidingSegmented';
import { ConfettiBurst } from '../../components/ConfettiBurst';
import { useAppStore } from '../../store/useAppStore';

type HostelFilter = 'all' | 'Nilgiri' | 'Vindhya' | 'Aravali' | 'Satpura';

const HOSTEL_OPTIONS: Array<{ value: HostelFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'Nilgiri', label: 'Nilgiri' },
  { value: 'Vindhya', label: 'Vindhya' },
  { value: 'Aravali', label: 'Aravali' },
  { value: 'Satpura', label: 'Satpura' },
];

export const VoteFeed: React.FC = () => {
  const combos = useAppStore((s) => s.combos);
  const items = useAppStore((s) => s.items);
  const outlets = useAppStore((s) => s.outlets);
  const users = useAppStore((s) => s.users);
  const votes = useAppStore((s) => s.votes);
  const currentUserId = useAppStore((s) => s.currentUserId);
  const hydrate = useAppStore((s) => s.hydrate);
  const addToast = useAppStore((s) => s.addToast);

  const [hostel, setHostel] = useState<HostelFilter>('all');
  const [confettiKey, setConfettiKey] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);

  const votingCombos = useMemo(() => {
    return [...combos]
      .filter((c) => c.status === 'voting')
      .filter((c) => {
        if (hostel === 'all') return true;
        const creator = users.find((u) => u.id === c.creatorId);
        return creator?.hostel === hostel;
      })
      .sort((a, b) => b.votes - a.votes);
  }, [combos, hostel, users]);

  const handleToggleVote = async (comboId: string) => {
    if (busyId) return;
    setBusyId(comboId);
    try {
      const res = await fetch(`/api/combos/${comboId}/vote`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        addToast(data.error || 'Could not vote', 'warning');
        return;
      }
      if (data.state) hydrate(data.state);
      if (data.enteredTopThree) {
        setConfettiKey((k) => k + 1);
        addToast(`"${data.combo.name}" entered the Top 3!`, 'success');
      }
    } catch {
      addToast('Network error while voting', 'warning');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-3 pb-4">
      <ConfettiBurst triggerKey={confettiKey} />

      <div>
        <h1 className="font-display text-lg font-bold text-ink-900">Campus Vote Feed</h1>
        <p className="text-[11px] text-ink-500">
          Top 3 combos go to partner approval for Week 5
        </p>
      </div>

      <div className="overflow-x-auto pb-1">
        <SlidingSegmented
          layoutId="vote-hostel-filter"
          size="sm"
          value={hostel}
          onChange={setHostel}
          options={HOSTEL_OPTIONS}
        />
      </div>

      <div className="space-y-2.5">
        <AnimatePresence initial={false}>
          {votingCombos.map((combo, idx) => {
            const creator = users.find((u) => u.id === combo.creatorId);
            const outlet = outlets.find((o) => o.id === combo.outletId);
            const comboItems = items.filter((i) => combo.itemIds.includes(i.id));
            const saving = Math.max(0, combo.usualPrice - combo.comboPrice);
            const hasVoted = votes.some(
              (v) => v.comboId === combo.id && v.userId === currentUserId
            );
            const isTop3 = idx < 3;

            return (
              <motion.div
                key={combo.id}
                layout
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              >
                <GlassCard
                  variant={isTop3 ? 'raised' : 'card'}
                  className={`p-3.5 ${isTop3 ? 'border-[var(--orange-500)]/40' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                            isTop3
                              ? 'bg-[var(--orange-500)] text-white'
                              : 'bg-white/80 text-ink-500'
                          }`}
                        >
                          #{idx + 1}
                        </span>
                        <span className="font-display text-sm font-bold text-ink-900 truncate">
                          {combo.name}
                        </span>
                        {isTop3 && <Trophy className="w-3.5 h-3.5 text-[var(--warning)] shrink-0" />}
                      </div>
                      <div className="text-[11px] text-ink-500 mt-0.5">
                        {outlet?.name} · by {creator?.name.split(' ')[0]} ({creator?.hostel})
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-display text-sm font-bold text-ink-900 tabular-nums">
                        ₹{combo.comboPrice}
                      </div>
                      <div className="text-[10px] font-bold text-[var(--success)] tabular-nums">
                        Save ₹{saving}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-2">
                    {comboItems.map((it) => (
                      <span
                        key={it.id}
                        className="px-2 py-0.5 rounded-full bg-white/70 border border-white text-[10px] font-medium text-ink-900"
                      >
                        {it.name}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/60">
                    <span className="text-[10px] text-ink-500 font-medium">
                      {isTop3 ? 'In Top 3 cut' : 'Needs votes for Top 3'}
                    </span>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      onClick={() => handleToggleVote(combo.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                        hasVoted
                          ? 'bg-gradient-to-r from-[var(--orange-500)] to-[var(--coral-500)] text-white shadow-sm'
                          : 'bg-white/80 text-ink-900 border border-white'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${hasVoted ? 'fill-white text-white' : 'text-[var(--coral-500)]'}`}
                      />
                      <span className="tabular-nums">{combo.votes}</span>
                    </motion.button>
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};
