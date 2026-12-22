import type { FoodProvider, ProviderMode } from './foodProvider.js';
import { SEED_COUPONS, SEED_PAYMENT_OPTIONS } from '../seed.js';
import { store } from '../store.js';
import type { Coupon, Item, McpCartLine, McpCartSnapshot, Outlet, PaymentOption } from '../types.js';

export class MockFoodProvider implements FoodProvider {
  readonly mode: ProviderMode = 'fallback';
  private activeCart: McpCartSnapshot | null = null;

  async searchRestaurants(query: string): Promise<Outlet[]> {
    const { outlets } = store.getState();
    const q = query.trim().toLowerCase();
    if (!q) return outlets;
    return outlets.filter(
      (o) => o.name.toLowerCase().includes(q) || o.cuisine.toLowerCase().includes(q)
    );
  }

  async getMenu(outletId: string): Promise<Item[]> {
    const { items } = store.getState();
    return items.filter((item) => item.outletId === outletId);
  }

  async updateCart(outletId: string, itemIds: string[], couponCode?: string): Promise<McpCartSnapshot> {
    const { items } = store.getState();
    const outletItems = items.filter((i) => i.outletId === outletId);

    const counts = new Map<string, number>();
    for (const id of itemIds) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }

    const lines: McpCartLine[] = [];
    for (const [id, qty] of counts.entries()) {
      const found = outletItems.find((i) => i.id === id);
      if (found) {
        lines.push({
          itemId: found.id,
          name: found.name,
          qty,
          unitPrice: found.menuPrice,
          lineTotal: found.menuPrice * qty,
        });
      }
    }

    const itemTotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
    const deliveryFee = itemTotal > 0 ? 25 : 0;
    const taxes = Math.round(itemTotal * 0.05);

    let couponDiscount = 0;
    let appliedCode: string | undefined;
    if (couponCode) {
      const coupon = SEED_COUPONS.find((c) => c.code === couponCode && itemTotal >= c.minOrder);
      if (coupon) {
        couponDiscount = coupon.discount;
        appliedCode = coupon.code;
      }
    }

    const billTotal = Math.max(0, itemTotal + deliveryFee + taxes - couponDiscount);
    this.activeCart = {
      outletId,
      items: lines,
      itemTotal,
      deliveryFee,
      taxes,
      billTotal,
      couponCode: appliedCode,
      couponDiscount,
      source: 'mock',
    };

    return this.activeCart;
  }

  async getCart(): Promise<McpCartSnapshot | null> {
    return this.activeCart;
  }

  async getCoupons(_outletId: string, cartTotal: number): Promise<Coupon[]> {
    return SEED_COUPONS.map((c) => ({
      ...c,
      description: cartTotal >= c.minOrder ? c.description : `Add ₹${c.minOrder - cartTotal} more to unlock`,
    }));
  }

  async getPaymentOptions(): Promise<PaymentOption[]> {
    return SEED_PAYMENT_OPTIONS;
  }
}
