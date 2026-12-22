import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, CreditCard, ShieldAlert, ShoppingBag, Tag } from 'lucide-react';
import { GlassCard } from '../../components/glass/GlassCard';
import { ToggleSwitch } from '../../components/toggle/ToggleSwitch';
import { useAppStore } from '../../store/useAppStore';
import type { Coupon, McpCartSnapshot, Order, PaymentOption } from '../../types';

export const OrderCheckout: React.FC = () => {
  const orderComboId = useAppStore((s) => s.orderComboId);
  const openOrderCombo = useAppStore((s) => s.openOrderCombo);
  const combos = useAppStore((s) => s.combos);
  const outlets = useAppStore((s) => s.outlets);
  const items = useAppStore((s) => s.items);
  const users = useAppStore((s) => s.users);
  const config = useAppStore((s) => s.config);
  const hydrate = useAppStore((s) => s.hydrate);
  const addToast = useAppStore((s) => s.addToast);

  const combo = combos.find((c) => c.id === orderComboId);
  const outlet = outlets.find((o) => o.id === combo?.outletId);
  const creator = users.find((u) => u.id === combo?.creatorId);
  const comboItems = items.filter((i) => combo?.itemIds.includes(i.id));

  const [cart, setCart] = useState<McpCartSnapshot | null>(null);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [selectedCoupon, setSelectedCoupon] = useState<string | undefined>(undefined);
  const [paymentOptions, setPaymentOptions] = useState<PaymentOption[]>([]);
  const [paymentId, setPaymentId] = useState<string>('upi-gpay');
  const [liveMode, setLiveMode] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setCart(null);
    setSelectedCoupon(undefined);
    setPlacedOrder(null);
  }, [orderComboId]);

  const handleAddToCart = async (couponCode?: string) => {
    if (!combo) return;
    setBusy(true);
    try {
      const cartRes = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          outletId: combo.outletId,
          itemIds: combo.itemIds,
          couponCode,
        }),
      });
      const cartData = await cartRes.json();
      setCart(cartData.cart);

      const [cpRes, payRes] = await Promise.all([
        fetch(`/api/cart/coupons?outletId=${combo.outletId}&cartTotal=${cartData.cart.itemTotal}`),
        fetch('/api/payment-options'),
      ]);
      const cpData = await cpRes.json();
      const payData = await payRes.json();
      setCoupons(cpData.coupons ?? []);
      setPaymentOptions(payData.paymentOptions ?? []);
    } catch {
      addToast('Could not sync with MCP cart', 'warning');
    } finally {
      setBusy(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!combo) return;
    setBusy(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          comboId: combo.id,
          paymentMethod: paymentId,
          couponCode: selectedCoupon,
          isLiveOrder: liveMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        addToast(data.error || 'Order failed', 'warning');
        return;
      }
      if (data.state) hydrate(data.state);
      setPlacedOrder(data.order);
      addToast(`Demo order placed! Creator earned ₹${config.creatorCredit}`, 'success');
    } catch {
      addToast('Network error placing order', 'warning');
    } finally {
      setBusy(false);
    }
  };

  if (!combo) return null;

  if (placedOrder) {
    return (
      <div className="space-y-4 pb-4">
        <GlassCard variant="raised" className="p-5 text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-[var(--success)] mx-auto" />
          <div>
            <div className="font-display text-lg font-bold text-ink-900">
              Demo Order Confirmed!
            </div>
            <div className="text-xs text-ink-500 mt-0.5">
              {outlet?.name} · Arriving in {outlet?.etaMins ?? 20} mins
            </div>
          </div>

          <div className="p-3 rounded-[16px] bg-[var(--orange-100)] text-[var(--orange-600)] text-xs font-bold">
            You earned ₹{placedOrder.creatorCredit} for the creator ({creator?.name.split(' ')[0]})!
          </div>

          <div className="text-left text-xs space-y-1.5 pt-2 border-t border-white/60">
            <div className="flex justify-between">
              <span className="text-ink-500">Combo</span>
              <span className="font-bold text-ink-900">{combo.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-500">Student Combo Price</span>
              <span className="font-bold text-ink-900 tabular-nums">₹{combo.comboPrice}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-500">Order ID</span>
              <span className="font-mono text-[11px] text-ink-900">{placedOrder.id}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openOrderCombo(null)}
            className="w-full py-2.5 rounded-full bg-[var(--ink-900)] text-white text-xs font-bold"
          >
            Back to Campus Originals
          </button>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-3 pb-4">
      <button
        type="button"
        onClick={() => openOrderCombo(null)}
        className="inline-flex items-center gap-1 text-xs font-bold text-ink-500 hover:text-ink-900"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back
      </button>

      {/* S5.1 Combo Detail */}
      <GlassCard className="p-4 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-ink-900">{combo.name}</h2>
            <div className="text-[11px] text-ink-500">
              {outlet?.name} · Created by {creator?.name} ({creator?.hostel})
            </div>
          </div>
          <div className="text-right tabular-nums">
            <div className="font-display text-lg font-bold text-ink-900">₹{combo.comboPrice}</div>
            <div className="text-[10px] line-through text-ink-500">₹{combo.usualPrice}</div>
          </div>
        </div>

        <div className="space-y-1 pt-2 border-t border-white/60">
          {comboItems.map((it) => (
            <div key={it.id} className="flex justify-between text-xs">
              <span className="text-ink-900 font-medium">{it.name}</span>
              <span className="text-ink-500 tabular-nums">₹{it.menuPrice}</span>
            </div>
          ))}
        </div>

        {!cart && (
          <button
            type="button"
            disabled={busy}
            onClick={() => handleAddToCart()}
            className="w-full py-2.5 rounded-full bg-gradient-to-r from-[var(--orange-500)] to-[var(--coral-500)] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {busy ? 'Syncing MCP Cart...' : 'Add to cart'}
          </button>
        )}
      </GlassCard>

      {/* S5.2 MCP Cart Bill vs Combo Price */}
      {cart && (
        <>
          <GlassCard variant="dark" className="p-3.5 space-y-1.5 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-white/75">Campus Originals Price</span>
              <span className="font-display text-base font-bold text-[#4ADE80] tabular-nums">
                ₹{combo.comboPrice}
              </span>
            </div>
            <div className="flex justify-between items-center text-[11px] text-white/70">
              <span>MCP Item-Level Cart Bill ({cart.source.toUpperCase()})</span>
              <span className="tabular-nums">₹{cart.billTotal}</span>
            </div>
            <div className="text-[10px] text-white/55 pt-1 border-t border-white/10">
              Note: MCP cart prices individual SKUs; production uses a native combo SKU.
            </div>
          </GlassCard>

          {/* S5.3 Coupons */}
          <GlassCard className="p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-ink-900">
              <Tag className="w-3.5 h-3.5 text-[var(--orange-500)]" />
              MCP Coupons
            </div>
            <div className="space-y-1.5">
              {coupons.map((cp) => {
                const applied = selectedCoupon === cp.code;
                return (
                  <button
                    key={cp.code}
                    type="button"
                    onClick={() => {
                      const next = applied ? undefined : cp.code;
                      setSelectedCoupon(next);
                      handleAddToCart(next);
                    }}
                    className={`w-full text-left p-2 rounded-[12px] border text-xs transition-colors flex items-center justify-between ${
                      applied
                        ? 'bg-[var(--orange-100)] border-[var(--orange-500)]'
                        : 'bg-white/60 border-white'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-ink-900">{cp.code}</div>
                      <div className="text-[10px] text-ink-500">{cp.description}</div>
                    </div>
                    <span className="text-[11px] font-bold text-[var(--orange-600)]">
                      {applied ? 'Applied' : 'Apply'}
                    </span>
                  </button>
                );
              })}
            </div>
          </GlassCard>

          {/* S5.4 Payment options */}
          <GlassCard className="p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-ink-900">
              <CreditCard className="w-3.5 h-3.5 text-[var(--orange-500)]" />
              Payment Options (MCP)
            </div>
            <div className="space-y-1.5">
              {paymentOptions.map((po) => (
                <button
                  key={po.id}
                  type="button"
                  onClick={() => setPaymentId(po.id)}
                  className={`w-full text-left p-2 rounded-[12px] border text-xs flex items-center justify-between ${
                    paymentId === po.id
                      ? 'bg-[var(--orange-100)] border-[var(--orange-500)]'
                      : 'bg-white/60 border-white'
                  }`}
                >
                  <div>
                    <div className="font-bold text-ink-900">{po.label}</div>
                    <div className="text-[10px] text-ink-500">{po.sublabel}</div>
                  </div>
                  <span
                    className={`w-3.5 h-3.5 rounded-full border-2 ${
                      paymentId === po.id
                        ? 'border-[var(--orange-500)] bg-[var(--orange-500)]'
                        : 'border-ink-500/40'
                    }`}
                  />
                </button>
              ))}
            </div>
          </GlassCard>

          {/* S5.6 Live order safety toggle */}
          <GlassCard className="p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-ink-500" />
              <div>
                <div className="text-xs font-bold text-ink-900">Live-order mode</div>
                <div className="text-[10px] text-ink-500">
                  {config.allowLiveOrders ? 'Requires confirmation' : 'Disabled in demo (safe)'}
                </div>
              </div>
            </div>
            <ToggleSwitch
              checked={liveMode}
              onChange={(v) => {
                if (v && !config.allowLiveOrders) {
                  addToast('ALLOW_LIVE_ORDERS is false — staying in demo mode', 'info');
                  return;
                }
                setLiveMode(v);
              }}
              label="Live order mode"
            />
          </GlassCard>

          <button
            type="button"
            disabled={busy}
            onClick={handlePlaceOrder}
            className="w-full py-3 rounded-full bg-gradient-to-r from-[var(--orange-500)] to-[var(--coral-500)] text-white text-xs font-bold shadow-[0_8px_22px_rgba(252,128,25,0.35)]"
          >
            {busy ? 'Placing...' : `Place demo order · ₹${combo.comboPrice}`}
          </button>
        </>
      )}
    </div>
  );
};
