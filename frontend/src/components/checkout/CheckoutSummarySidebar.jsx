import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { money } from '../../utils/display';

export const CheckoutSummarySidebar = ({ activeOrder, selectedTickets, ticketCount, subtotal, discountAmount, promoCode, total }) => {
  const { t } = useLanguage();

  return (
    <aside className="checkout-summary-sidebar">
      <div className="card ticket-stub">
        <div className="stub-invoice-header">
          <h2 className="panel-title m-0">{t('checkout.summary_title', 'Tóm tắt đơn hàng')}</h2>
          {activeOrder?.event_title && <p className="stub-event-name">{activeOrder.event_title}</p>}
        </div>

        <div className="stub-invoice-table-wrap">
          <table className="stub-invoice-table">
            <thead>
              <tr>
                <th scope="col">Hạng vé</th>
                <th scope="col" className="is-num">SL × Đơn giá</th>
                <th scope="col" className="is-num">Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {selectedTickets.map((it) => {
                const unitPrice = Number(it.tier.price || 0);
                const lineTotal = unitPrice * Number(it.quantity || 0);
                return (
                  <tr key={it.tier.id}>
                    <td className="stub-inv-name">{it.tier.name || it.tier.title}</td>
                    <td className="stub-inv-unit">{it.quantity} × {unitPrice === 0 ? '0 ₫' : money(unitPrice)}</td>
                    <td className="stub-inv-total">{lineTotal === 0 ? 'Miễn phí' : money(lineTotal)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="stub-rule" />

        <div className="stub-summary-rows">
          <div className="stub-line">
            <span className="muted">Tổng số vé:</span>
            <span>{ticketCount} vé</span>
          </div>
          <div className="stub-line">
            <span className="muted">{t('checkout.subtotal', 'Tạm tính:')}</span>
            <span>{money(subtotal)}</span>
          </div>
          {discountAmount > 0 && (
            <div className="stub-line note good">
              <span>{t('event.summary_discount', 'Mã giảm giá')}{promoCode ? ` (${promoCode})` : ''}:</span>
              <span>−{money(discountAmount)}</span>
            </div>
          )}
        </div>

        <div className="total-due-row">
          <div className="total-label">{t('checkout.total_due', 'Tổng thanh toán:')}</div>
          <div className="total-amount">{money(total)}</div>
        </div>
      </div>
    </aside>
  );
};

export default CheckoutSummarySidebar;
