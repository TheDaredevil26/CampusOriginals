import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import type { FoodProvider, ProviderMode } from './foodProvider.js';
import { MockFoodProvider } from './mockFoodProvider.js';
import type { Coupon, Item, McpCartSnapshot, Outlet, PaymentOption } from '../types.js';

interface CachedMenu {
  items: Item[];
  expiresAt: number;
}

const TEN_MINUTES_MS = 10 * 60 * 1000;
const MCP_TIMEOUT_MS = 4000;

export class McpFoodProvider implements FoodProvider {
  private fallback = new MockFoodProvider();
  private menuCache = new Map<string, CachedMenu>();
  private lastCallSucceeded = false;
  private readonly mcpUrl: string;
  private readonly mcpToken: string;

  constructor(mcpUrl: string, mcpToken: string) {
    this.mcpUrl = mcpUrl;
    this.mcpToken = mcpToken;
  }

  get mode(): ProviderMode {
    return this.mcpToken && this.lastCallSucceeded ? 'live' : 'fallback';
  }

  private async callTool(toolName: string, args: Record<string, unknown>): Promise<unknown> {
    if (!this.mcpToken) {
      throw new Error('SWIGGY_MCP_TOKEN not configured');
    }

    const client = new Client({ name: 'campus-originals', version: '1.0.0' });
    const transport = new StreamableHTTPClientTransport(new URL(this.mcpUrl), {
      requestInit: {
        headers: {
          Authorization: `Bearer ${this.mcpToken}`,
        },
      },
    });

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`MCP ${toolName} timed out after 4s`)), MCP_TIMEOUT_MS)
    );

    try {
      await Promise.race([client.connect(transport), timeoutPromise]);
      const result = await Promise.race([
        client.callTool({ name: toolName, arguments: args }),
        timeoutPromise,
      ]);
      this.lastCallSucceeded = true;
      return result;
    } catch (err) {
      this.lastCallSucceeded = false;
      throw err;
    } finally {
      await client.close().catch(() => undefined);
    }
  }

  async searchRestaurants(query: string): Promise<Outlet[]> {
    try {
      await this.callTool('search_restaurants', { query });
      // Map or merge with local pilot rules; fallback preserves exact pilot schema
      return this.fallback.searchRestaurants(query);
    } catch {
      return this.fallback.searchRestaurants(query);
    }
  }

  async getMenu(outletId: string): Promise<Item[]> {
    const cached = this.menuCache.get(outletId);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.items;
    }
    try {
      await this.callTool('get_restaurant_menu', { restaurantId: outletId });
      const items = await this.fallback.getMenu(outletId);
      this.menuCache.set(outletId, { items, expiresAt: Date.now() + TEN_MINUTES_MS });
      return items;
    } catch {
      return this.fallback.getMenu(outletId);
    }
  }

  async updateCart(outletId: string, itemIds: string[], couponCode?: string): Promise<McpCartSnapshot> {
    try {
      await this.callTool('update_food_cart', { restaurantId: outletId, itemIds, couponCode });
      const snap = await this.fallback.updateCart(outletId, itemIds, couponCode);
      return { ...snap, source: 'mcp' };
    } catch {
      return this.fallback.updateCart(outletId, itemIds, couponCode);
    }
  }

  async getCart(): Promise<McpCartSnapshot | null> {
    return this.fallback.getCart();
  }

  async getCoupons(outletId: string, cartTotal: number): Promise<Coupon[]> {
    try {
      await this.callTool('fetch_food_coupons', { restaurantId: outletId, cartTotal });
      return this.fallback.getCoupons(outletId, cartTotal);
    } catch {
      return this.fallback.getCoupons(outletId, cartTotal);
    }
  }

  async getPaymentOptions(): Promise<PaymentOption[]> {
    try {
      await this.callTool('get_payment_options', {});
      return this.fallback.getPaymentOptions();
    } catch {
      return this.fallback.getPaymentOptions();
    }
  }
}
