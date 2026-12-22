import React from 'react';
import { Area, AreaChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Award, Coins, Flame, ShoppingBag } from 'lucide-react';
import { GlassCard } from '../../components/glass/GlassCard';
import { useAppStore } from '../../store/useAppStore';

const ALL_BADGES = ['First Combo', 'Top 3', '50 Orders'];

export const CreatorProfile: React.FC = () => {
  const users = useAppStore((s) => s.users);
  const currentUserId = useAppStore((s) => s.currentUserId);
  const combos = useAppStore((s) => s.combos);
  const weeklyHistory = useAppStore((s) => s.weeklyHistory);

  const user = users.find((u) => u.id === currentUserId) ?? users[0];
  const myCombos = combos.filter((c) => c.creatorId === user?.id);
  const totalOrders = myCombos.reduce((s, c) => s + c.orders, 0);

  if (!user) return null;

  return (
    <div className="space-y-4 pb-4">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
          {user.hostel} Hostel · Creator Studio
        </div>
        <h1 className="font-display text-lg font-bold text-ink-900">{user.name}</h1>
      </div>

      {/* S6.1 Creator earnings + sparkline */}
      <GlassCard variant="dark" className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] text-white/70">Creator Credit Earned</div>
            <div className="font-display text-2xl font-bold tabular-nums flex items-center gap-1.5 mt-0.5">
              <Coins className="w-5 h-5 text-[var(--orange-500)]" />
              ₹{user.creditBalance}
            </div>
          </div>
          <div className="text-right text-[11px] text-white/70 tabular-nums">
            <div>{myCombos.length} combos built</div>
            <div>{totalOrders} orders placed</div>
          </div>
        </div>

        <div className="h-[72px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyHistory}>
              <defs>
                <linearGradient id="creditGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FC8019" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="#FC8019" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Tooltip />
              <Area
                type="monotone"
                dataKey="creatorCredit"
                stroke="#FC8019"
                strokeWidth={2}
                fill="url(#creditGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* S6.2 Badge shelf */}
      <GlassCard className="p-3.5 space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-ink-900">
          <Award className="w-4 h-4 text-[var(--orange-500)]" />
          Badge Shelf
        </div>
        <div className="grid grid-cols-3 gap-2">
          {ALL_BADGES.map((badge) => {
            const unlocked = user.badges.includes(badge);
            return (
              <div
                key={badge}
                className={`p-2.5 rounded-[14px] text-center border ${
                  unlocked
                    ? 'bg-[var(--orange-100)]/90 border-[var(--orange-500)]/50 text-ink-900'
                    : 'bg-white/40 border-white/50 text-ink-500 opacity-55'
                }`}
              >
                <Flame
                  className={`w-4 h-4 mx-auto mb-1 ${
                    unlocked ? 'text-[var(--orange-500)]' : 'text-ink-500'
                  }`}
                />
                <div className="text-[10px] font-bold leading-tight">{badge}</div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* My combos */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-ink-900 px-1">My Combos</div>
        {myCombos.length === 0 ? (
          <GlassCard className="p-4 text-xs text-ink-500">
            No combos created yet — head to Build to create your first!
          </GlassCard>
        ) : (
          myCombos.map((c) => (
            <GlassCard key={c.id} className="p-3 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-ink-900">{c.name}</div>
                <div className="text-[10px] text-ink-500 capitalize">
                  Status: {c.status} · {c.votes} votes
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-ink-900 tabular-nums">
                <ShoppingBag className="w-3.5 h-3.5 text-[var(--orange-500)]" />
                {c.orders}
              </div>
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
};
