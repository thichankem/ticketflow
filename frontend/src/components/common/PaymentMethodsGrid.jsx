import React from 'react';
import { money } from '../../utils/display';

export const PAYMENT_PROVIDER_META = {
  VIETQR: { label: 'Chuyển khoản VietQR', badgeClass: 'badge-primary' },
  VNPAY: { label: 'Cổng VNPay', badgeClass: 'badge-info' },
  FREE: { label: 'Vé miễn phí (0 ₫)', badgeClass: 'badge-secondary' },
};

/**
 * Group completed orders into VietQR, VNPay, and Free summary buckets.
 */
export const summarizeOrdersByProvider = (orders = []) => {
  const buckets = {
    VIETQR: { provider: 'VIETQR', count: 0, amount: 0 },
    VNPAY: { provider: 'VNPAY', count: 0, amount: 0 },
    FREE: { provider: 'FREE', count: 0, amount: 0 },
  };
  for (const o of orders) {
    const status = String(o.status || '').toUpperCase();
    if (!['COMPLETED', 'PAID', 'CONFIRMED'].includes(status)) continue;
    const amt = Number(o.total_gross ?? o.total ?? 0);
    const gw = String(o.payment_gateway || o.payment_method || (amt === 0 ? 'FREE' : 'VNPAY')).toUpperCase();
    const key = buckets[gw] ? gw : (amt === 0 ? 'FREE' : 'VNPAY');
    buckets[key].count += 1;
    buckets[key].amount += amt;
  }
  return Object.values(buckets).map((b) => ({
    ...b,
    label: PAYMENT_PROVIDER_META[b.provider].label,
  }));
};

/**
 * Shared 3-column summary grid for organizer payment channels.
 */
export const PaymentMethodsGrid = ({ methods = [] }) => (
  <div className="org-finance-methods-grid">
    {methods.map((m) => (
      <div key={m.provider} className="card org-finance-method-card">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-bold text-main">{m.label}</span>
          <span className={`badge ${PAYMENT_PROVIDER_META[m.provider]?.badgeClass || 'badge-secondary'}`}>
            {m.count} đơn
          </span>
        </div>
        <div className="org-finance-method-amount">{money(m.amount, 'VND')}</div>
      </div>
    ))}
  </div>
);
