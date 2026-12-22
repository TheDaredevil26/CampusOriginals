import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { store } from './store.js';
import { MockFoodProvider } from './providers/mockFoodProvider.js';
import { McpFoodProvider } from './providers/mcpFoodProvider.js';
import type { FoodProvider } from './providers/foodProvider.js';
import { SEED_AI_NAMES, SEED_RISK_RULES } from './seed.js';
import { combosRouter } from './routes/combos.js';
import { cartRouter } from './routes/cart.js';
import { ordersRouter } from './routes/orders.js';
import { impactRouter } from './routes/impact.js';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = Number(process.env.PORT ?? 4000);
const useMcp = process.env.FOOD_PROVIDER === 'mcp';

export const foodProvider: FoodProvider = useMcp
  ? new McpFoodProvider(
      process.env.SWIGGY_MCP_URL ?? 'https://mcp.swiggy.com/food',
      process.env.SWIGGY_MCP_TOKEN ?? ''
    )
  : new MockFoodProvider();

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    providerMode: foodProvider.mode,
    allowLiveOrders: process.env.ALLOW_LIVE_ORDERS === 'true',
  });
});

app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const onUpdate = (state: unknown) => {
    res.write(`event: state\ndata: ${JSON.stringify(state)}\n\n`);
  };

  store.on('state:updated', onUpdate);
  const keepAlive = setInterval(() => {
    res.write(': ping\n\n');
  }, 15000);

  req.on('close', () => {
    clearInterval(keepAlive);
    store.off('state:updated', onUpdate);
  });
});

app.get('/api/state', (_req, res) => {
  res.json({
    ...store.getState(),
    providerMode: foodProvider.mode,
  });
});

app.get('/api/outlets', async (req, res) => {
  const q = String(req.query.q ?? '');
  const outlets = await foodProvider.searchRestaurants(q);
  res.json({ outlets, providerMode: foodProvider.mode });
});

app.get('/api/outlets/:id/menu', async (req, res) => {
  const items = await foodProvider.getMenu(req.params.id);
  res.json({ items, providerMode: foodProvider.mode });
});

app.put('/api/outlets/:id/rules', (req, res) => {
  const outletId = req.params.id;
  const { minComboPrice, weeklyComboCap, itemUpdates, chainMode } = req.body ?? {};
  const state = store.getState();
  const outlet = state.outlets.find((o) => o.id === outletId);
  if (!outlet) {
    res.status(404).json({ error: 'Outlet not found' });
    return;
  }

  const nextState = store.update((draft) => {
    const targets = chainMode
      ? draft.outlets
      : draft.outlets.filter((o) => o.id === outletId);

    for (const o of targets) {
      if (Number.isFinite(Number(minComboPrice))) {
        o.minComboPrice = Math.max(49, Math.round(Number(minComboPrice)));
      }
      if (Number.isFinite(Number(weeklyComboCap))) {
        o.weeklyComboCap = Math.max(1, Math.round(Number(weeklyComboCap)));
      }
    }

    if (Array.isArray(itemUpdates)) {
      for (const upd of itemUpdates) {
        const item = draft.items.find((i) => i.id === upd.id);
        if (item) {
          if (typeof upd.allowed === 'boolean') item.allowed = upd.allowed;
          if (Number.isFinite(Number(upd.cost))) item.cost = Math.max(1, Math.round(Number(upd.cost)));
        }
      }
    }
  });

  res.json({ state: nextState });
});

app.get('/api/ai/suggest-names', (req, res) => {
  const outletId = String(req.query.outletId ?? 'o1');
  const outlet = store.getState().outlets.find((o) => o.id === outletId);
  const names = (outlet && SEED_AI_NAMES[outlet.name]) || SEED_AI_NAMES['Flame & Bun Co.'];
  res.json({ names, source: 'fallback' });
});

app.post('/api/ai/risk-flags', (req, res) => {
  const itemIds: string[] = Array.isArray(req.body?.itemIds) ? req.body.itemIds : [];
  const items = store.getState().items.filter((i) => itemIds.includes(i.id));
  const flags: Array<{ tag: string; itemName: string; message: string }> = [];
  for (const item of items) {
    for (const rule of SEED_RISK_RULES) {
      if (item.tags.includes(rule.tag)) {
        flags.push({ tag: rule.tag, itemName: item.name, message: rule.message });
      }
    }
  }
  res.json({ flags });
});

app.use('/api/combos', combosRouter);
app.use('/api/cart', cartRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/impact', impactRouter);

app.get('/api/payment-options', async (_req, res) => {
  const paymentOptions = await foodProvider.getPaymentOptions();
  res.json({ paymentOptions, providerMode: foodProvider.mode });
});

app.post('/api/demo/reset', (_req, res) => {
  const next = store.reset();
  res.json({ ...next, providerMode: foodProvider.mode });
});

app.listen(PORT, () => {
  console.log(`Campus Originals API listening on http://localhost:${PORT} (provider: ${foodProvider.mode})`);
});
