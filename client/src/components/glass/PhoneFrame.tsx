import React from 'react';
import { Award, Flame, Home, PlusCircle, User } from 'lucide-react';
import type { StudentTab } from '../../types';

interface PhoneFrameProps {
  activeTab: StudentTab;
  onTabChange: (tab: StudentTab) => void;
  children: React.ReactNode;
}

const TABS: Array<{ id: StudentTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'build', label: 'Build', icon: PlusCircle },
  { id: 'vote', label: 'Vote', icon: Flame },
  { id: 'rank', label: 'Rank', icon: Award },
  { id: 'me', label: 'Me', icon: User },
];

export const PhoneFrame: React.FC<PhoneFrameProps> = ({ activeTab, onTabChange, children }) => {
  return (
    <div className="relative w-[390px] h-[844px] rounded-[44px] p-[10px] bg-[#1B1E2B] shadow-[0_28px_70px_rgba(27,30,43,0.28)] border border-white/20 shrink-0 flex flex-col">
      {/* Inner screen */}
      <div className="relative flex-1 rounded-[34px] overflow-hidden bg-[var(--bg-base)] flex flex-col">
        {/* Subtle internal mesh inside phone */}
        <div
          className="absolute inset-0 pointer-events-none opacity-80"
          style={{
            background:
              'radial-gradient(circle at 12% 8%, rgba(252,128,25,0.18), transparent 45%), radial-gradient(circle at 88% 85%, rgba(255,94,98,0.15), transparent 45%), radial-gradient(circle at 50% 45%, rgba(167,139,250,0.12), transparent 50%)',
          }}
        />
        {/* Status bar */}
        <div className="relative z-10 flex items-center justify-between px-6 pt-3 pb-1.5 text-[11px] font-semibold text-ink-900">
          <span className="tabular-nums">9:41</span>
          <div className="w-20 h-4 rounded-full bg-[#1B1E2B]/90" />
          <span className="text-[10px] tracking-tight text-ink-500">5G · 92%</span>
        </div>

        {/* Scrollable screen body */}
        <div className="relative z-10 flex-1 overflow-y-auto px-4 pb-24 pt-2 scroll-smooth">
          {children}
        </div>

        {/* Bottom navigation */}
        <nav className="absolute bottom-3 left-3 right-3 z-20 glass-floating px-2 py-1.5 flex items-center justify-around">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-full transition-colors duration-200 ${
                  active ? 'text-[var(--orange-500)] bg-[var(--orange-100)]/80' : 'text-ink-500 hover:text-ink-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-semibold mt-0.5">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
