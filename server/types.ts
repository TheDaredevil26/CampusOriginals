export type OutletType = 'chain' | 'local';
export type ItemCategory = 'Main' | 'Side' | 'Drink' | 'Dessert';
export type ComboStatus = 'draft' | 'voting' | 'approved' | 'live' | 'rejected';

export interface Outlet {
  id: string;
  name: string;
  type: OutletType;
  cuisine: string;
  etaMins: number;
  rating: number;
  mcpRestaurantId: string;
  minComboPrice: number;
  weeklyComboCap: number;
  accentColor: string;
}

export interface Item {
  id: string;
  outletId: string;
  name: string;
  category: ItemCategory;
  veg: boolean;
  menuPrice: number;
  cost: number;
  allowed: boolean;
  tags: string[];
  description?: string;
}

export interface Combo {
  id: string;
  outletId: string;
  name: string;
  creatorId: string;
  itemIds: string[];
  comboPrice: number;
  usualPrice: number;
  status: ComboStatus;
  votes: number;
  orders: number;
  week: number;
  counterOfferPrice?: number;
  rejectionReason?: string;
  createdAt: string;
}

export interface Vote {
  id: string;
  comboId: string;
  userId: string;
  createdAt: string;
}

export interface McpCartLine {
  itemId: string;
  name: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

export interface McpCartSnapshot {
  outletId: string;
  items: McpCartLine[];
  itemTotal: number;
  deliveryFee: number;
  taxes: number;
  billTotal: number;
  couponCode?: string;
  couponDiscount: number;
  source: 'mcp' | 'mock';
}

export interface Order {
  id: string;
  comboId: string;
  userId: string;
  total: number;
  creatorCredit: number;
  createdAt: string;
  paymentMethod: string;
  isLiveOrder: boolean;
  mcpCartSnapshot: McpCartSnapshot;
}

export interface User {
  id: string;
  name: string;
  hostel: string;
  creditBalance: number;
  badges: string[];
}

export interface Config {
  commissionRate: number;
  packaging: number;
  deliveryCost: number;
  creatorCredit: number;
  creatorCap: number;
  priceCap: number;
  allowLiveOrders: boolean;
}

export interface WeeklyHistoryPoint {
  week: number;
  label: string;
  votes: number;
  orders: number;
  creatorCredit: number;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  discount: number;
  minOrder: number;
}

export interface PaymentOption {
  id: string;
  label: string;
  sublabel: string;
  type: 'upi' | 'card' | 'wallet' | 'cod';
}

export interface StoreState {
  outlets: Outlet[];
  items: Item[];
  combos: Combo[];
  votes: Vote[];
  orders: Order[];
  users: User[];
  config: Config;
  weeklyHistory: WeeklyHistoryPoint[];
  currentUserId: string;
  currentWeek: number;
  voteWindowEndsAt: string;
}
