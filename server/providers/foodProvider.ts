import type { Coupon, Item, McpCartSnapshot, Outlet, PaymentOption } from '../types.js';

export type ProviderMode = 'live' | 'fallback';

export interface FoodProvider {
  readonly mode: ProviderMode;
  searchRestaurants(query: string): Promise<Outlet[]>;
  getMenu(outletId: string): Promise<Item[]>;
  updateCart(outletId: string, itemIds: string[], couponCode?: string): Promise<McpCartSnapshot>;
  getCart(): Promise<McpCartSnapshot | null>;
  getCoupons(outletId: string, cartTotal: number): Promise<Coupon[]>;
  getPaymentOptions(): Promise<PaymentOption[]>;
}
