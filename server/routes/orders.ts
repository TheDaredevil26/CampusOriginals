import { Router } from 'express';
import { store } from '../store.js';
import { foodProvider } from '../index.js';
import type { Order } from '../types.js';

export const ordersRouter = Router();

ordersRouter.post('/', async (req, res) => {
  const { comboId, paymentMethod, couponCode, isLiveOrder } = req.body ?? {};
  const state = store.getState();

  const combo = state.combos.find((c) => c.id === comboId);
  if (!combo) {
    res.status(404).json({ error: 'Combo not found' });
    return;
  }

  const liveAllowed = process.env.ALLOW_LIVE_ORDERS === 'true' && state.config.allowLiveOrders;
  const effectiveLive = Boolean(isLiveOrder) && liveAllowed;

  const snapshot = await foodProvider.updateCart(combo.outletId, combo.itemIds, couponCode);
  const creditPerOrder = state.config.creatorCredit;

  let actualCredit = 0;
  let newOrder: Order | null = null;

  const nextState = store.update((draft) => {
    const targetCombo = draft.combos.find((c) => c.id === comboId);
    if (!targetCombo) return;

    targetCombo.orders += 1;

    const creator = draft.users.find((u) => u.id === targetCombo.creatorId);
    if (creator) {
      const remainingCap = Math.max(0, draft.config.creatorCap - creator.creditBalance);
      actualCredit = Math.min(creditPerOrder, remainingCap);
      creator.creditBalance += actualCredit;
    }

    newOrder = {
      id: `ord-${Date.now()}`,
      comboId: targetCombo.id,
      userId: draft.currentUserId,
      total: targetCombo.comboPrice,
      creatorCredit: actualCredit,
      createdAt: new Date().toISOString(),
      paymentMethod: String(paymentMethod || 'upi-gpay'),
      isLiveOrder: effectiveLive,
      mcpCartSnapshot: snapshot,
    };

    draft.orders.unshift(newOrder);
  });

  res.status(201).json({ order: newOrder, state: nextState });
});
