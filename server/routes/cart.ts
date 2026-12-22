import { Router } from 'express';
import { foodProvider } from '../index.js';

export const cartRouter = Router();

cartRouter.post('/', async (req, res) => {
  const { outletId, itemIds, couponCode } = req.body ?? {};
  if (!outletId || !Array.isArray(itemIds)) {
    res.status(400).json({ error: 'outletId and itemIds are required' });
    return;
  }
  const cart = await foodProvider.updateCart(String(outletId), itemIds.map(String), couponCode);
  res.json({ cart, providerMode: foodProvider.mode });
});

cartRouter.get('/coupons', async (req, res) => {
  const outletId = String(req.query.outletId ?? 'o1');
  const cartTotal = Number(req.query.cartTotal ?? 0);
  const coupons = await foodProvider.getCoupons(outletId, cartTotal);
  res.json({ coupons, providerMode: foodProvider.mode });
});
