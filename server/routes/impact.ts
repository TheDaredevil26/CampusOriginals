import { Router } from 'express';
import { store } from '../store.js';
import { SEED_CAMPUS_COMPARISON, SEED_IMPACT_FUNNEL } from '../seed.js';

export const impactRouter = Router();

impactRouter.get('/', (_req, res) => {
  const state = store.getState();
  const liveComboOrders = state.combos.reduce((sum, c) => sum + c.orders, 0);
  const sampleCombo = state.combos.find((c) => c.status === 'live') ?? state.combos[0];
  const sampleItems = state.items.filter((i) => sampleCombo?.itemIds.includes(i.id));

  const comboPrice = sampleCombo?.comboPrice ?? 139;
  const foodCost = sampleItems.reduce((s, i) => s + i.cost, 0);
  const commission = Math.round(comboPrice * state.config.commissionRate);
  const creatorCredit = state.config.creatorCredit;
  const delivery = state.config.deliveryCost;
  const platformFee = 12; // illustrative platform & packaging fee share
  const swiggyContribution = commission + platformFee - creatorCredit - delivery;

  res.json({
    label: 'Pilot simulation',
    kpis: {
      comboOrders: 1156 + liveComboOrders,
      repeatRate: 64,
      ordersPerStudentWeek: 3.4,
      contributionPerOrder: swiggyContribution,
    },
    unitEconomics: {
      comboName: sampleCombo?.name ?? 'Hostel Crunch Box',
      comboPrice,
      foodCost,
      commission,
      packaging: state.config.packaging,
      creatorCredit,
      delivery,
      platformFee,
      swiggyContribution,
      restaurantMargin: comboPrice - foodCost - commission - state.config.packaging,
    },
    funnel: SEED_IMPACT_FUNNEL,
    campuses: SEED_CAMPUS_COMPARISON,
  });
});
