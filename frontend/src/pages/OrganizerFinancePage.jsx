import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { money, formatDateTime } from '../utils/display';
import { Icon } from '../components/ui/Icon';
import { VectorSpinner } from '../components/ui/VectorAnimation';

const POPULAR_VN_BANKS = [
  { code: 'VCB', bin: '970436', name: 'Vietcombank (TMCP Ngoại thương Việt Nam)' },
  { code: 'MB', bin: '970422', name: 'MB Bank (TMCP Quân Đội)' },
  { code: 'TCB', bin: '970407', name: 'Techcombank (TMCP Kỹ thương Việt Nam)' },
  { code: 'CTG', bin: '970415', name: 'VietinBank (TMCP Công thương Việt Nam)' },
  { code: 'BIDV', bin: '970418', name: 'BIDV (TMCP Đầu tư và Phát triển Việt Nam)' },
  { code: 'ACB', bin: '970416', name: 'ACB (TMCP Á Châu)' },
  { code: 'VPB', bin: '970432', name: 'VPBank (TMCP Việt Nam Thịnh Vượng)' },
  { code: 'TPB', bin: '970423', name: 'TPBank (TMCP Tiên Phong)' },
  { code: 'STB', bin: '970403', name: 'Sacombank (TMCP Sài Gòn Thương Tín)' },
  { code: 'VIB', bin: '970441', name: 'VIB (TMCP Quốc tế Việt Nam)' },
];

const PROVIDER_LABELS = {
  VIETQR: { label: 'Chuyển khoản VietQR', badgeClass: 'badge-primary' },
  VNPAY: { label: 'Cổng VNPay', badgeClass: 'badge-info' },
  FREE: { label: 'Vé miễn phí (0 ₫)', badgeClass: 'badge-secondary' },
};

const STATUS_BADGE = {
  COMPLETED: { label: 'Thành công', badgeClass: 'badge-success' },
  PAID: { label: 'Thành công', badgeClass: 'badge-success' },
  SUCCESS: { label: 'Thành công', badgeClass: 'badge-success' },
  PENDING_PAYMENT: { label: 'Chờ thanh toán', badgeClass: 'badge-warning' },
  REFUNDED: { label: 'Đã hoàn tiền', badgeClass: 'badge-danger' },
  EXPIRED_PAYMENT_PENDING_REFUND: { label: 'Hoàn tiền trễ hạn', badgeClass: 'badge-warning' },
};

export const OrganizerFinancePage = () => {
  const { isOrganizer } = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [savingPayout, setSavingPayout] = useState(false);
  const [financeData, setFinanceData] = useState(null);
  const [eventsList, setEventsList] = useState([]);

  // Filters
  const [selectedEventId, setSelectedEventId] = useState('ALL');
  const [selectedProvider, setSelectedProvider] = useState('ALL');

  // Payout Bank Config Form
  const [bankCode, setBankCode] = useState('VCB');
  const [bankName, setBankName] = useState(POPULAR_VN_BANKS[0].name);
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [branch, setBranch] = useState('');

  const loadFinance = useCallback(async (hydrateForm = false) => {
    setLoading(true);
    try {
      const params = {};
      if (selectedEventId !== 'ALL') params.event_id = selectedEventId;
      if (selectedProvider !== 'ALL') params.provider = selectedProvider;

      const [finRes, dashRes] = await Promise.all([
        api.events.getOrganizerFinance(params),
        eventsList.length === 0 ? api.events.getOrganizerDashboard().catch(() => ({ events: [] })) : Promise.resolve(null),
      ]);

      setFinanceData(finRes);
      if (dashRes?.events) {
        setEventsList(dashRes.events);
      }

      if (hydrateForm && finRes?.payoutConfig) {
        const cfg = finRes.payoutConfig;
        if (cfg.payout_bank_code) setBankCode(cfg.payout_bank_code);
        if (cfg.payout_bank_name) setBankName(cfg.payout_bank_name);
        if (cfg.payout_account_number) setAccountNumber(cfg.payout_account_number);
        if (cfg.payout_account_holder) setAccountHolder(cfg.payout_account_holder);
        if (cfg.payout_branch) setBranch(cfg.payout_branch);
      }
    } catch (err) {
      toast.error(err.message || 'Không thể tải dữ liệu dòng tiền.', 'Tài chính');
    } finally {
      setLoading(false);
    }
  }, [selectedEventId, selectedProvider]);

  useEffect(() => {
    if (isOrganizer) {
      loadFinance(true);
    }
  }, [isOrganizer]);

  useEffect(() => {
    if (isOrganizer) {
      loadFinance(false);
    }
  }, [selectedEventId, selectedProvider]);

  const handleBankSelect = (code) => {
    setBankCode(code);
    const found = POPULAR_VN_BANKS.find((b) => b.code === code);
    if (found) setBankName(found.name);
  };

  const handleSavePayout = async (e) => {
    e.preventDefault();
    if (savingPayout) return;
    setSavingPayout(true);
    try {
      const res = await api.events.updateOrganizerPayoutSettings({
        payout_bank_code: bankCode,
        payout_bank_name: bankName,
        payout_account_number: accountNumber,
        payout_account_holder: accountHolder,
        payout_branch: branch,
      });
      toast.success(res?.message || 'Đã lưu tài khoản nhận doanh thu!', 'Cấu hình thanh toán');
      await loadFinance(true);
    } catch (err) {
      toast.error(err.message || 'Không thể lưu cấu hình tài khoản.', 'Lỗi');
    } finally {
      setSavingPayout(false);
    }
  };

  const escrow = financeData?.escrowSummary || { gross_revenue: 0, refunded_amount: 0, commission_held: 0, current_balance: 0 };
  const methods = financeData?.methodBreakdown || [];
  const transactions = financeData?.transactions || [];
  const selectedBankMeta = POPULAR_VN_BANKS.find((b) => b.code === bankCode);
  const previewQrUrl =
    selectedBankMeta?.bin && accountNumber.trim().length >= 6
      ? `https://img.vietqr.io/image/${selectedBankMeta.bin}-${encodeURIComponent(accountNumber.trim())}-compact.png?accountName=${encodeURIComponent(accountHolder.trim() || 'TICKETFLOW ORGANIZER')}`
      : null;

  return (
    <section className="org-finance-page stack gap-lg">
      <div className="flex justify-between items-center flex-wrap gap-md">
        <div>
          <h1 className="text-2xl font-bold m-0 flex items-center gap-xs">
            <Icon name="dollar-sign" size="lg" ariaHidden className="text-primary" />
            <span>Doanh thu, Đối soát &amp; Lịch sử giao dịch</span>
          </h1>
          <p className="text-sm muted m-0 mt-1">
            Theo dõi dòng tiền Escrow, thống kê theo từng phương thức thanh toán của khách hàng và cấu hình tài khoản ngân hàng nhận quyết toán.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm inline-flex items-center gap-1.5"
          onClick={() => loadFinance(false)}
          disabled={loading}
        >
          <Icon name="refresh" size="xs" ariaHidden />
          <span>Làm mới</span>
        </button>
      </div>

      {/* Escrow KPI Cards */}
      <div className="organizer-kpi-strip" aria-label="Tổng quan Escrow">
        <div className="organizer-kpi-card">
          <span className="organizer-kpi-label">Tổng doanh thu gộp</span>
          <strong className="organizer-kpi-value">{money(escrow.gross_revenue, 'VND')}</strong>
        </div>
        <div className="organizer-kpi-card">
          <span className="organizer-kpi-label">Phí nền tảng (5%)</span>
          <strong className="organizer-kpi-value">{money(escrow.commission_held, 'VND')}</strong>
        </div>
        <div className="organizer-kpi-card">
          <span className="organizer-kpi-label">Đã hoàn trả khách</span>
          <strong className="organizer-kpi-value text-danger">{money(escrow.refunded_amount, 'VND')}</strong>
        </div>
        <div className="organizer-kpi-card">
          <span className="organizer-kpi-label">Số dư thực nhận chờ đối soát</span>
          <strong className="organizer-kpi-value text-primary">{money(escrow.current_balance, 'VND')}</strong>
        </div>
      </div>

      {/* Payment Method Breakdown */}
      <div className="org-finance-methods-grid">
        {methods.map((m) => (
          <div key={m.provider} className="card org-finance-method-card">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-main">{m.label}</span>
              <span className={`badge ${PROVIDER_LABELS[m.provider]?.badgeClass || 'badge-secondary'}`}>
                {m.count} đơn
              </span>
            </div>
            <div className="org-finance-method-amount">{money(m.amount, 'VND')}</div>
          </div>
        ))}
      </div>

      {/* Payout Bank Settings + Transaction Ledger */}
      <div className="org-finance-split">
        {/* Left: Organizer Payout Bank Configuration */}
        <div className="card org-payout-card">
          <h2 className="panel-title m-0">Tài khoản nhận quyết toán (Payout)</h2>
          <p className="text-xs muted mt-1 mb-4">
            Tiền vé người mua thanh toán qua VietQR và VNPay được giữ an toàn trong sổ Escrow. Hệ thống dùng tài khoản dưới đây để chuyển khoản quyết toán sau sự kiện.
          </p>

          <form onSubmit={handleSavePayout} className="stack gap-sm">
            <div className="form-group">
              <label htmlFor="payout-bank-code">Ngân hàng thụ hưởng *</label>
              <select
                id="payout-bank-code"
                className="select"
                value={bankCode}
                onChange={(e) => handleBankSelect(e.target.value)}
                disabled={savingPayout}
              >
                {POPULAR_VN_BANKS.map((b) => (
                  <option key={b.code} value={b.code}>
                    {b.code} — {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="payout-acc-number">Số tài khoản *</label>
              <input
                id="payout-acc-number"
                type="text"
                className="input font-mono"
                required
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="VD: 19036888999012"
                disabled={savingPayout}
              />
            </div>

            <div className="form-group">
              <label htmlFor="payout-acc-holder">Tên chủ tài khoản (Không dấu) *</label>
              <input
                id="payout-acc-holder"
                type="text"
                className="input"
                required
                value={accountHolder}
                onChange={(e) => setAccountHolder(e.target.value.toUpperCase())}
                placeholder="VD: CONG TY TNHH TO CHUC SU KIEN ABC"
                disabled={savingPayout}
              />
            </div>

            <div className="form-group">
              <label htmlFor="payout-branch">Chi nhánh (Tùy chọn)</label>
              <input
                id="payout-branch"
                type="text"
                className="input"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder="VD: Chi nhánh Sài Gòn"
                disabled={savingPayout}
              />
            </div>

            {previewQrUrl && (
              <div className="org-payout-qr-preview">
                <img src={previewQrUrl} alt="Xem trước mã QR nhận tiền BTC" />
                <div className="text-xs muted">
                  Mã QR đối chiếu tài khoản nhận thanh toán của Ban tổ chức ({bankCode} · {accountNumber})
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block mt-2" disabled={savingPayout}>
              {savingPayout ? 'Đang lưu cấu hình...' : 'Lưu tài khoản nhận thanh toán'}
            </button>
          </form>
        </div>

        {/* Right: Customer Transactions History */}
        <div className="card org-tx-card">
          <div className="flex justify-between items-center flex-wrap gap-sm mb-md">
            <div>
              <h2 className="panel-title m-0">Lịch sử thanh toán của khách hàng</h2>
              <p className="text-xs muted m-0 mt-1">
                Thống kê từng giao dịch đặt vé đã ghi nhận trên toàn bộ sự kiện của bạn.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <select
                className="select select-compact"
                aria-label="Lọc theo sự kiện"
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
              >
                <option value="ALL">Tất cả sự kiện</option>
                {eventsList.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title}
                  </option>
                ))}
              </select>

              <select
                className="select select-compact"
                aria-label="Lọc theo phương thức thanh toán"
                value={selectedProvider}
                onChange={(e) => setSelectedProvider(e.target.value)}
              >
                <option value="ALL">Tất cả phương thức</option>
                <option value="VIETQR">Chuyển khoản VietQR</option>
                <option value="VNPAY">Cổng VNPay</option>
                <option value="FREE">Vé miễn phí (0 ₫)</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center p-xl">
              <VectorSpinner size={32} />
            </div>
          ) : transactions.length === 0 ? (
            <div className="empty-state text-center p-xl">
              <p className="muted m-0">Chưa có giao dịch nào phù hợp bộ lọc hiện tại.</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="table org-tx-table">
                <thead>
                  <tr>
                    <th>Mã đơn &amp; Thời gian</th>
                    <th>Sự kiện</th>
                    <th>Người mua</th>
                    <th>Phương thức</th>
                    <th className="text-right">Số tiền</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => {
                    const pMeta = PROVIDER_LABELS[tx.provider] || { label: tx.provider, badgeClass: 'badge-secondary' };
                    const stMeta = STATUS_BADGE[tx.order_status] || STATUS_BADGE[tx.tx_status] || { label: tx.order_status, badgeClass: 'badge-secondary' };
                    return (
                      <tr key={`${tx.order_id}-${tx.transaction_reference}`}>
                        <td>
                          <div className="font-mono font-bold text-xs">{tx.order_short_id}</div>
                          <div className="text-xs muted">{formatDateTime(tx.created_at)}</div>
                        </td>
                        <td>
                          <Link to={`/organizer/events/${tx.event_id}`} className="font-semibold text-sm hover:text-primary">
                            {tx.event_title}
                          </Link>
                        </td>
                        <td>
                          <div className="text-sm font-medium">{tx.buyer_name || 'Khách hàng'}</div>
                          <div className="text-xs muted font-mono">{tx.buyer_email}</div>
                        </td>
                        <td>
                          <span className={`badge ${pMeta.badgeClass}`}>{pMeta.label}</span>
                          {tx.bank_code && (
                            <div className="text-xs muted font-mono mt-1">{tx.bank_code}</div>
                          )}
                        </td>
                        <td className="text-right font-mono font-bold">
                          {money(tx.amount, 'VND')}
                        </td>
                        <td>
                          <span className={`badge ${stMeta.badgeClass}`}>{stMeta.label}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default OrganizerFinancePage;
