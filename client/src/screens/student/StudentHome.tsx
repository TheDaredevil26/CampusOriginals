import React, { useEffect, useState } from 'react';
import { Clock, Coins, Flame, Plus, Star } from 'lucide-react';
import { GlassCard } from '../../components/glass/GlassCard';
import { useAppStore } from '../../store/useAppStore';

interface StudentHomeProps {
  onSelectOutletForBuild: (outletId: string) => void;
}

export const StudentHome: React.FC<StudentHomeProps> = ({ onSelectOutletForBuild }) => {
  const users = useAppStore((s) => s.users);
  const currentUserId = useAppStore((s) => s.currentUserId);
  const outlets = useAppStore((s) => s.outlets);
  const combos = useAppStore((s) => s.combos);
  const voteWindowEndsAt = useAppStore((s) => s.voteWindowEndsAt);
  const setStudentTab = useAppStore((s) => s.setStudentTab);
  const openOrderCombo = useAppStore((s) => s.openOrderCombo);

  const [countdown, setCountdown] = useState('18h 00m');

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, new Date(voteWindowEndsAt).getTime() - Date.now());
      const hrs = Math.floor(diff / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      setCountdown(`${hrs}h ${String(mins).padStart(2, '0')}m`);
    };
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, [voteWindowEndsAt]);

  const user = users.find((u) => u.id === currentUserId) ?? {
    name: 'Aarav Sharma',
    hostel: 'Nilgiri',
    creditBalance: 42,
  };

  const liveCombos = combos.filter((c) => c.status === 'live');

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
            IIT Roorkee · {user.hostel} Hostel
          </div>
          <h1 className="font-display text-xl font-bold text-ink-900 mt-0.5">
            Hey {user.name.split(' ')[0]} 👋
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setStudentTab('me')}
          className="glass-raised px-3 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-bold text-ink-900"
        >
          <Coins className="w-3.5 h-3.5 text-[var(--orange-500)]" />
          <span className="tabular-nums">₹{user.creditBalance}</span>
        </button>
      </div>

      {/* Countdown strip (S1.3) */}
      <GlassCard variant="dark" className="px-3.5 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[var(--orange-500)]" />
          <div>
            <div className="text-xs font-bold">Week 5 voting closes in {countdown}</div>
            <div className="text-[10px] text-white/70">Top 3 combos go live across campus</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setStudentTab('build')}
          className="px-2.5 py-1 rounded-full bg-[var(--orange-500)] text-white text-[11px] font-bold flex items-center gap-1 shrink-0"
        >
          <Plus className="w-3 h-3" />
          Build
        </button>
      </GlassCard>

      {/* Partner outlets (S1.1) */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-display text-sm font-bold text-ink-900">
            This week’s partner outlets
          </h2>
          <span className="text-[11px] text-ink-500 font-medium">Tap to build</span>
        </div>
        <div className="flex gap-2.5 overflow-x-auto pb-1 -mx-1 px-1">
          {outlets.map((outlet) => (
            <button
              key={outlet.id}
              type="button"
              onClick={() => onSelectOutletForBuild(outlet.id)}
              className="glass-card p-3 w-[168px] shrink-0 text-left hover:scale-[1.01] transition-transform"
            >
              <div className="flex items-center justify-between">
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                  style={{ backgroundColor: outlet.accentColor }}
                >
                  {outlet.type === 'chain' ? 'MCP Chain' : 'Local'}
                </span>
                <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-ink-900 tabular-nums">
                  <Star className="w-3 h-3 fill-[var(--warning)] text-[var(--warning)]" />
                  {outlet.rating}
                </span>
              </div>
              <div className="font-display text-sm font-bold text-ink-900 mt-2 truncate">
                {outlet.name}
              </div>
              <div className="text-[11px] text-ink-500 truncate">{outlet.cuisine}</div>
              <div className="text-[10px] font-semibold text-ink-900 mt-2 tabular-nums">
                {outlet.etaMins} mins · Min ₹{outlet.minComboPrice}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* This week's live combos (S1.2) */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-display text-sm font-bold text-ink-900 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-[var(--orange-500)]" />
            This week’s live combos
          </h2>
          <span className="text-[11px] font-semibold text-[var(--success)]">
            {liveCombos.length} live
          </span>
        </div>

        <div className="space-y-2.5">
          {liveCombos.map((combo) => {
            const creator = users.find((u) => u.id === combo.creatorId);
            const outlet = outlets.find((o) => o.id === combo.outletId);
            const saving = Math.max(0, combo.usualPrice - combo.comboPrice);
            return (
              <GlassCard key={combo.id} className="p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-display text-sm font-bold text-ink-900">
                      {combo.name}
                    </div>
                    <div className="text-[11px] text-ink-500 mt-0.5">
                      {outlet?.name} · by {creator?.name.split(' ')[0] ?? 'Student'} ({creator?.hostel})
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-display text-base font-bold text-ink-900 tabular-nums">
                      ₹{combo.comboPrice}
                    </div>
                    <div className="text-[10px] text-[var(--success)] font-bold tabular-nums">
                      Save ₹{saving}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/60">
                  <span className="text-[11px] text-ink-500 tabular-nums">
                    {combo.orders} orders · {combo.votes} votes
                  </span>
                  <button
                    type="button"
                    onClick={() => openOrderCombo(combo.id)}
                    className="px-3.5 py-1 rounded-full bg-gradient-to-r from-[var(--orange-500)] to-[var(--coral-500)] text-white text-xs font-bold shadow-sm"
                  >
                    Order
                  </button>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>
    </div>
  );
};
