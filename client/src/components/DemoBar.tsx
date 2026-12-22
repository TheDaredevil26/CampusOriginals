import React from 'react';
import { Columns2, RotateCcw, Sparkles } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { SlidingSegmented } from './segmented/SlidingSegmented';
import type { RoleView } from '../types';

const ROLE_OPTIONS: Array<{ value: RoleView; label: string }> = [
  { value: 'student', label: 'Student' },
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'impact', label: 'Swiggy' },
  { value: 'gallery', label: 'Gallery' },
];

export const DemoBar: React.FC = () => {
  const role = useAppStore((s) => s.role);
  const setRole = useAppStore((s) => s.setRole);
  const splitView = useAppStore((s) => s.splitView);
  const setSplitView = useAppStore((s) => s.setSplitView);
  const providerMode = useAppStore((s) => s.providerMode);
  const resetDemo = useAppStore((s) => s.resetDemo);

  return (
    <header className="sticky top-3 z-40 mx-auto max-w-[1280px] px-4">
      <div className="glass-floating px-4 py-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--orange-500)] to-[var(--coral-500)] flex items-center justify-center text-white shadow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="font-display text-sm font-bold text-ink-900 leading-tight">
              Campus Originals
            </div>
            <div className="text-[10px] text-ink-500 font-medium">
              IIT Roorkee Pilot · Week 5
            </div>
          </div>
        </div>

        <SlidingSegmented
          layoutId="demo-role-pill"
          options={ROLE_OPTIONS}
          value={role}
          onChange={(next) => {
            setRole(next);
            if (next === 'gallery') setSplitView(false);
          }}
        />

        <div className="flex items-center gap-2.5">
          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/60 border border-white/80 text-[11px] font-semibold text-ink-900"
            title="Swiggy Food MCP connection status"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                providerMode === 'live' ? 'bg-[var(--success)]' : 'bg-[var(--warning)]'
              }`}
            />
            <span>MCP: {providerMode === 'live' ? 'Live' : 'Fallback'}</span>
          </div>

          <button
            type="button"
            onClick={() => setSplitView(!splitView)}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
              splitView
                ? 'bg-[var(--ink-900)] text-white border-transparent'
                : 'bg-white/60 text-ink-900 border-white/80 hover:bg-white/90'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            <span>Split view</span>
          </button>

          <button
            type="button"
            onClick={resetDemo}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/60 text-ink-900 border border-white/80 hover:bg-white/90 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset demo</span>
          </button>
        </div>
      </div>
    </header>
  );
};
