import { Router } from 'express';
import { store } from '../store.js';
import type { Combo, ComboStatus } from '../types.js';

export const combosRouter = Router();

combosRouter.get('/', (req, res) => {
  const status = req.query.status ? String(req.query.status) : null;
  const { combos } = store.getState();
  const filtered = status ? combos.filter((c) => c.status === status) : combos;
  res.json({ combos: filtered });
});

combosRouter.post('/', (req, res) => {
  const { outletId, name, itemIds, comboPrice } = req.body ?? {};
  const state = store.getState();

  const outlet = state.outlets.find((o) => o.id === outletId);
  if (!outlet) {
    res.status(400).json({ error: 'Outlet not found' });
    return;
  }

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    res.status(400).json({ error: 'Please enter a combo name' });
    return;
  }

  if (!Array.isArray(itemIds) || itemIds.length < 2 || itemIds.length > 4) {
    res.status(400).json({ error: 'Combo must have 2 to 4 items' });
    return;
  }

  const selectedItems = itemIds
    .map((id) => state.items.find((i) => i.id === id && i.outletId === outletId))
    .filter((i): i is NonNullable<typeof i> => Boolean(i));

  if (selectedItems.length !== itemIds.length) {
    res.status(400).json({ error: 'Invalid item selection for this outlet' });
    return;
  }

  if (selectedItems.some((i) => !i.allowed)) {
    res.status(400).json({ error: 'One or more items are locked by the partner' });
    return;
  }

  const mains = selectedItems.filter((i) => i.category === 'Main');
  const sidesOrDrinks = selectedItems.filter(
    (i) => i.category === 'Side' || i.category === 'Drink'
  );

  if (mains.length !== 1) {
    res.status(400).json({ error: 'Combo must include exactly 1 Main' });
    return;
  }

  if (sidesOrDrinks.length < 1) {
    res.status(400).json({ error: 'Add at least 1 Side or Drink' });
    return;
  }

  const priceNum = Number(comboPrice);
  if (!Number.isFinite(priceNum) || priceNum < outlet.minComboPrice || priceNum > state.config.priceCap) {
    res.status(400).json({
      error: `Combo price must be between ₹${outlet.minComboPrice} and ₹${state.config.priceCap}`,
    });
    return;
  }

  const usualPrice = selectedItems.reduce((sum, i) => sum + i.menuPrice, 0);
  const newCombo: Combo = {
    id: `c-${Date.now()}`,
    outletId,
    name: name.trim(),
    creatorId: state.currentUserId,
    itemIds,
    comboPrice: Math.round(priceNum),
    usualPrice,
    status: 'voting' as ComboStatus,
    votes: 1,
    orders: 0,
    week: state.currentWeek,
    createdAt: new Date().toISOString(),
  };

  const nextState = store.update((draft) => {
    draft.combos.unshift(newCombo);
    draft.votes.push({
      id: `v-${Date.now()}`,
      comboId: newCombo.id,
      userId: draft.currentUserId,
      createdAt: new Date().toISOString(),
    });
  });

  res.status(201).json({ combo: newCombo, state: nextState });
});

combosRouter.post('/:id/vote', (req, res) => {
  const comboId = req.params.id;
  const state = store.getState();
  const target = state.combos.find((c) => c.id === comboId);
  if (!target) {
    res.status(404).json({ error: 'Combo not found' });
    return;
  }

  const prevTop3Ids = [...state.combos]
    .filter((c) => c.status === 'voting')
    .sort((a, b) => b.votes - a.votes)
    .slice(0, 3)
    .map((c) => c.id);

  let voted = false;
  const nextState = store.update((draft) => {
    const combo = draft.combos.find((c) => c.id === comboId);
    if (!combo) return;

    const existingIdx = draft.votes.findIndex(
      (v) => v.comboId === comboId && v.userId === draft.currentUserId
    );

    if (existingIdx >= 0) {
      draft.votes.splice(existingIdx, 1);
      combo.votes = Math.max(0, combo.votes - 1);
      voted = false;
    } else {
      draft.votes.push({
        id: `v-${Date.now()}`,
        comboId,
        userId: draft.currentUserId,
        createdAt: new Date().toISOString(),
      });
      combo.votes += 1;
      voted = true;
    }
  });

  const nextTop3Ids = [...nextState.combos]
    .filter((c) => c.status === 'voting')
    .sort((a, b) => b.votes - a.votes)
    .slice(0, 3)
    .map((c) => c.id);

  const enteredTopThree = voted && !prevTop3Ids.includes(comboId) && nextTop3Ids.includes(comboId);
  const updatedCombo = nextState.combos.find((c) => c.id === comboId);

  res.json({ combo: updatedCombo, voted, enteredTopThree, state: nextState });
});

combosRouter.post('/:id/decision', (req, res) => {
  const comboId = req.params.id;
  const { decision, counterOfferPrice, reason } = req.body ?? {};

  if (!['approve', 'counter', 'reject'].includes(decision)) {
    res.status(400).json({ error: 'Invalid decision' });
    return;
  }

  const state = store.getState();
  const exists = state.combos.find((c) => c.id === comboId);
  if (!exists) {
    res.status(404).json({ error: 'Combo not found' });
    return;
  }

  const nextState = store.update((draft) => {
    const combo = draft.combos.find((c) => c.id === comboId);
    if (!combo) return;

    if (decision === 'approve') {
      combo.status = 'live';
    } else if (decision === 'counter') {
      const nextPrice = Number(counterOfferPrice);
      if (Number.isFinite(nextPrice) && nextPrice > 0) {
        combo.counterOfferPrice = Math.round(nextPrice);
        combo.comboPrice = Math.round(nextPrice);
      }
      combo.status = 'live';
    } else if (decision === 'reject') {
      combo.status = 'rejected';
      combo.rejectionReason = typeof reason === 'string' ? reason : 'Margin below threshold';
    }
  });

  const updated = nextState.combos.find((c) => c.id === comboId);
  res.json({ combo: updated, state: nextState });
});
