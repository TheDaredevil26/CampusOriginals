import { create } from 'zustand';
import type {
  Combo,
  Config,
  Item,
  Order,
  Outlet,
  RoleView,
  StudentTab,
  ToastMessage,
  User,
  Vote,
  WeeklyHistoryPoint,
} from '../types';

interface AppState {
  loading: boolean;
  role: RoleView;
  splitView: boolean;
  studentTab: StudentTab;
  orderComboId: string | null;
  providerMode: 'live' | 'fallback';
  outlets: Outlet[];
  items: Item[];
  combos: Combo[];
  votes: Vote[];
  orders: Order[];
  users: User[];
  config: Config;
  weeklyHistory: WeeklyHistoryPoint[];
  currentUserId: string;
  voteWindowEndsAt: string;
  toasts: ToastMessage[];

  setRole: (role: RoleView) => void;
  setSplitView: (split: boolean) => void;
  setStudentTab: (tab: StudentTab) => void;
  openOrderCombo: (comboId: string | null) => void;
  addToast: (title: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  hydrate: (payload: Partial<AppState> & { providerMode?: 'live' | 'fallback' }) => void;
  fetchState: () => Promise<void>;
  resetDemo: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  loading: true,
  role: 'student',
  splitView: false,
  studentTab: 'home',
  orderComboId: null,
  providerMode: 'fallback',
  outlets: [],
  items: [],
  combos: [],
  votes: [],
  orders: [],
  users: [],
  config: {
    commissionRate: 0.22,
    packaging: 7,
    deliveryCost: 32,
    creatorCredit: 3,
    creatorCap: 300,
    priceCap: 149,
    allowLiveOrders: false,
  },
  weeklyHistory: [],
  currentUserId: 'u1',
  voteWindowEndsAt: new Date(Date.now() + 18 * 3600 * 1000).toISOString(),
  toasts: [],

  setRole: (role) => set({ role }),
  setSplitView: (splitView) => set({ splitView }),
  setStudentTab: (studentTab) => set({ studentTab }),
  openOrderCombo: (orderComboId) => set({ orderComboId }),

  addToast: (title, tone = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((s) => ({ toasts: [...s.toasts, { id, title, tone }] }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 3000);
  },

  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  hydrate: (payload) =>
    set((s) => ({
      ...s,
      ...payload,
      loading: false,
    })),

  fetchState: async () => {
    try {
      const res = await fetch('/api/state');
      if (!res.ok) throw new Error('Failed to load state');
      const data = await res.json();
      get().hydrate(data);
    } catch {
      set({ loading: false });
    }
  },

  resetDemo: async () => {
    try {
      const res = await fetch('/api/demo/reset', { method: 'POST' });
      if (!res.ok) throw new Error('Reset failed');
      const data = await res.json();
      get().hydrate(data);
      get().addToast('Demo state restored to fresh seed', 'success');
    } catch {
      get().addToast('Could not reset demo state', 'warning');
    }
  },
}));
