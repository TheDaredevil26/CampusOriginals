import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Activity, BarChart3, Layers, Repeat, TrendingUp } from 'lucide-react';
import { GlassCard } from '../../components/glass/GlassCard';
import { useAppStore } from '../../store/useAppStore';

interface ImpactPayload {
  label: string;
  kpis: {
    comboOrders: number;
    repeatRate: number;
    ordersPerStudentWeek: number;
    contributionPerOrder: number;
  };
  unitEconomics: {
    comboName: string;
    comboPrice: number;
    foodCost: number;
    commission: number;
    packaging: number;
    creatorCredit: number;
    delivery: number;
    platformFee: number;
    swiggyContribution: number;
    restaurantMargin: number;
  };
  funnel: Array<{ stage: string; count: number; pct: number }>;
  campuses: Array<{
    campus: string;
    students: number;
    weeklyOrders: number;
    repeatRate: number;
    contribution: number;
  }>;
}

export const SwiggyImpactView: React.FC = () => {
  const ordersCount = useAppStore((s) => s.orders.length);
  const [data, setData] = useState<ImpactPayload | null>(null);

  useEffect(() => {
    fetch('/api/impact')
      .then((r) => r.json())
      .then(setData)
      .catch(() => undefined);
  }, [ordersCount]);

  if (!data) {
    return (
      <div className="mx-auto max-w-[1280px] grid grid-cols-12 gap-4">
        <div className="col-span-12 h-32 rounded-[20px] shimmer" />
      </div>
    );
  }

  const waterfallData = [
    { name: 'Combo Price', value: data.unitEconomics.comboPrice, fill: '#1B1E2B' },
    { name: 'Food Cost', value: -data.unitEconomics.foodCost, fill: '#E43B4F' },
    { name: 'Commission', value: data.unitEconomics.commission, fill: '#FC8019' },
    { name: 'Creator ₹3', value: -data.unitEconomics.creatorCredit, fill: '#F5A524' },
    { name: 'Delivery', value: -data.unitEconomics.delivery, fill: '#FF5E62' },
    { name: 'Contribution', value: data.unitEconomics.swiggyContribution, fill: '#1BA672' },
  ];

  return (
    <div className="mx-auto max-w-[1280px] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-xl font-bold text-ink-900">
            Swiggy Campus Impact View
          </h1>
          <p className="text-xs text-ink-500">
            Unit economics, adoption funnel & multi-campus scale projection
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[var(--orange-100)] text-[var(--orange-600)] text-xs font-bold">
          {data.label}
        </span>
      </div>

      {/* I1 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-500">
            <span>Combo Orders (Pilot)</span>
            <Activity className="w-4 h-4 text-[var(--orange-500)]" />
          </div>
          <div className="font-display text-2xl font-bold text-ink-900 tabular-nums mt-2">
            {data.kpis.comboOrders.toLocaleString()}
          </div>
          <div className="text-[11px] text-[var(--success)] font-semibold mt-1">
            +1 live demo order updates live
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-500">
            <span>Weekly Repeat Rate</span>
            <Repeat className="w-4 h-4 text-[var(--success)]" />
          </div>
          <div className="font-display text-2xl font-bold text-ink-900 tabular-nums mt-2">
            {data.kpis.repeatRate}%
          </div>
          <div className="text-[11px] text-ink-500 mt-1">Pilot simulation</div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-500">
            <span>Orders / Student / Wk</span>
            <TrendingUp className="w-4 h-4 text-[var(--orange-500)]" />
          </div>
          <div className="font-display text-2xl font-bold text-ink-900 tabular-nums mt-2">
            {data.kpis.ordersPerStudentWeek}x
          </div>
          <div className="text-[11px] text-ink-500 mt-1">Up from 1.9x baseline</div>
        </GlassCard>

        <GlassCard variant="dark" className="p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-white/70">
            <span>Contribution / Order</span>
            <BarChart3 className="w-4 h-4 text-[var(--orange-500)]" />
          </div>
          <div className="font-display text-2xl font-bold text-[#4ADE80] tabular-nums mt-2">
            ₹{data.kpis.contributionPerOrder}
          </div>
          <div className="text-[11px] text-white/65 mt-1">Illustrative unit economics</div>
        </GlassCard>
      </div>

      {/* I2 Unit economics waterfall + I3 Funnel */}
      <div className="grid grid-cols-12 gap-4">
        <GlassCard className="col-span-12 lg:col-span-7 p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-display text-sm font-bold text-ink-900">
                Unit Economics Waterfall — {data.unitEconomics.comboName}
              </h2>
              <p className="text-[11px] text-ink-500">
                Illustrative breakdown (₹{data.unitEconomics.comboPrice} combo · Restaurant margin ₹
                {data.unitEconomics.restaurantMargin})
              </p>
            </div>
          </div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={waterfallData}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#686B78' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#686B78' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="value" radius={[8, 8, 8, 8]}>
                  {waterfallData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="col-span-12 lg:col-span-5 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[var(--orange-500)]" />
            <h2 className="font-display text-sm font-bold text-ink-900">
              Student Adoption Funnel (Pilot simulation)
            </h2>
          </div>

          <div className="space-y-3 pt-1">
            {data.funnel.map((step) => (
              <div key={step.stage} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-ink-900">{step.stage}</span>
                  <span className="tabular-nums text-ink-500">
                    {step.count.toLocaleString()} ({step.pct}%)
                  </span>
                </div>
                <div className="h-3 rounded-full bg-white/70 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--orange-500)] to-[var(--coral-500)]"
                    style={{ width: `${step.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* I4 Campus comparison */}
      <GlassCard className="p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-sm font-bold text-ink-900">
            Multi-Campus Scale Projection (Pilot simulation)
          </h2>
          <span className="text-[11px] text-ink-500">3 target campuses</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-ink-500 border-b border-white/60">
                <th className="py-2 font-semibold">Campus</th>
                <th className="py-2 font-semibold">Active Students</th>
                <th className="py-2 font-semibold">Weekly Combo Orders</th>
                <th className="py-2 font-semibold">Repeat Rate</th>
                <th className="py-2 font-semibold">Contribution / Order</th>
              </tr>
            </thead>
            <tbody>
              {data.campuses.map((c) => (
                <tr key={c.campus} className="border-b border-white/40 last:border-0">
                  <td className="py-2.5 font-bold text-ink-900">{c.campus}</td>
                  <td className="py-2.5 tabular-nums">{c.students.toLocaleString()}</td>
                  <td className="py-2.5 tabular-nums font-semibold text-[var(--orange-600)]">
                    {c.weeklyOrders.toLocaleString()}
                  </td>
                  <td className="py-2.5 tabular-nums">{c.repeatRate}%</td>
                  <td className="py-2.5 tabular-nums font-bold text-[var(--success)]">
                    ₹{c.contribution}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
};
