import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { money, formatDate, getInitials, isWithinDateRange } from '../../utils/display';
import { matchesSearchTokens } from '../../utils/location';
import { HighlightText } from '../common/HighlightText';
import { StatusBadge } from '../common/StatusBadge';
import { Icon } from '../ui/Icon';
import { Modal } from '../Modal';
import { DateRangePicker } from '../common/DateRangePicker';
import { SearchInput, PaginationBar } from '../common/FormControls';
import { KpiStatGrid } from '../common/PageHeader';
import { useToast } from '../../context/ToastContext';

export const AdminOrdersTab = ({ orders = [] }) => {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateRange, setDateRange] = useState({ startDate: null, endDate: null });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [exporting, setExporting] = useState(false);
  const pageSize = 12;

  // Reset page when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, dateRange]);

  // Aggregate executive metrics for the transactions & reports summary
  const summaryMetrics = useMemo(() => {
    const totalTransactions = orders.length;
    let totalCompletedAmount = 0;
    let completedCount = 0;
    let pendingCount = 0;
    let refundedCount = 0;

    orders.forEach((ord) => {
      const st = (ord.status || 'COMPLETED').toUpperCase();
      const amt = Number(ord.total || ord.total_gross || 0);
      if (st === 'COMPLETED' || st === 'PAID') {
        totalCompletedAmount += amt;
        completedCount++;
      } else if (st === 'PENDING_PAYMENT' || st === 'RESERVED') {
        pendingCount++;
      } else if (st === 'REFUNDED') {
        refundedCount++;
      }
    });

    return {
      totalTransactions,
      totalCompletedAmount,
      completedCount,
      pendingCount,
      refundedCount,
    };
  }, [orders]);

  const statusCounts = useMemo(() => {
    const counts = {
      ALL: 0,
      COMPLETED: 0,
      PENDING_PAYMENT: 0,
      CANCELLED: 0,
      REFUNDED: 0,
    };

    orders.forEach((ord) => {
      if (!isWithinDateRange(ord.created_at, dateRange)) return;

      counts.ALL++;
      const st = (ord.status || 'COMPLETED').toUpperCase();
      if (counts[st] !== undefined) counts[st]++;
      else if (st === 'PAID') counts.COMPLETED++;
      else if (st === 'RESERVED') counts.PENDING_PAYMENT++;
      else if (st === 'EXPIRED') counts.CANCELLED++;
    });

    return counts;
  }, [orders, dateRange]);

  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      const buyerName = ord.buyer_name || ord.buyer?.name || ord.customer_name || '';
      const buyerEmail = ord.buyer_email || ord.buyer?.email || ord.customer_email || '';
      const orderCode = ord.orderShortId || `ORD-${ord.id}`;

      const matchesSearch = matchesSearchTokens(search, [
        buyerName,
        buyerEmail,
        orderCode,
        ord.event_title,
        ord.id != null ? String(ord.id) : '',
      ]);

      const statusKey = (ord.status || 'COMPLETED').toUpperCase();
      const normalizedStatus = statusKey === 'RESERVED' ? 'PENDING_PAYMENT' : statusKey;
      const matchesStatus = statusFilter === 'ALL' || normalizedStatus === statusFilter;

      return matchesSearch && matchesStatus && isWithinDateRange(ord.created_at, dateRange);
    });
  }, [orders, search, statusFilter, dateRange]);

  const totalPages = Math.ceil(filteredOrders.length / pageSize) || 1;
  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredOrders.slice(start, start + pageSize);
  }, [filteredOrders, currentPage, pageSize]);

  // Export strictly to Microsoft Excel (.xlsx) format per specification
  const handleExportAudit = async () => {
    setExporting(true);
    try {
      const exportList = filteredOrders.length > 0 ? filteredOrders : orders;

      const data = [
        [
          'STT',
          'Mã Đơn Hàng',
          'Tên Người Mua',
          'Email Người Mua',
          'Sự Kiện',
          'Tổng Tiền (VNĐ)',
          'Trạng Thái',
          'Thời Gian Giao Dịch',
        ],
      ];

      const statusMap = {
        COMPLETED: 'Hoàn tất',
        PAID: 'Hoàn tất',
        PENDING_PAYMENT: 'Chờ thanh toán',
        RESERVED: 'Đang giữ chỗ',
        CANCELLED: 'Đã hủy',
        REFUNDED: 'Hoàn tiền',
        EXPIRED: 'Hết hạn',
      };

      exportList.forEach((ord, idx) => {
        const buyerName = ord.buyer_name || ord.buyer?.name || ord.customer_name || 'Khách vãng lai';
        const buyerEmail = ord.buyer_email || ord.buyer?.email || ord.customer_email || '—';
        const total = Number(ord.total || ord.total_gross || 0);
        const st = (ord.status || 'COMPLETED').toUpperCase();

        data.push([
          idx + 1,
          ord.orderShortId || `ORD-${ord.id}`,
          buyerName,
          buyerEmail,
          ord.event_title || (ord.event_id ? `Sự kiện #${ord.event_id}` : '—'),
          total,
          statusMap[st] || st,
          ord.created_at ? new Date(ord.created_at).toLocaleString('vi-VN') : '—',
        ]);
      });

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet(data);
      ws['!cols'] = [
        { wch: 6 },
        { wch: 15 },
        { wch: 25 },
        { wch: 28 },
        { wch: 30 },
        { wch: 18 },
        { wch: 16 },
        { wch: 22 },
      ];
      XLSX.utils.book_append_sheet(wb, ws, 'Giao Dịch Sàn');
      XLSX.writeFile(wb, 'bao_cao_giao_dich_san_ticketflow.xlsx');

      toast.success('Đã xuất báo cáo giao dịch (.xlsx) thành công!', 'Xuất Excel');
    } catch (err) {
      console.error('Lỗi xuất báo cáo Excel:', err);
      toast.error(err.message || 'Lỗi xuất file Excel', 'Xuất Excel');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="stack gap-md" role="tabpanel" id="admin-orders-panel">
      {/* Transaction & Financial Summary KPI Grid */}
      <KpiStatGrid
        cards={[
          {
            icon: 'receipt',
            bg: 'rgba(59, 130, 246, 0.1)',
            color: '#2563eb',
            title: 'Tổng giao dịch',
            value: summaryMetrics.totalTransactions,
            unit: 'đơn',
            footLeft: 'Tỷ lệ hoàn tất',
            footRight: `${summaryMetrics.totalTransactions ? Math.round((summaryMetrics.completedCount / summaryMetrics.totalTransactions) * 100) : 0}%`,
            footCls: 'text-good',
          },
          {
            icon: 'dollar',
            bg: 'rgba(16, 185, 129, 0.1)',
            color: '#10b981',
            title: 'Thực thu hoàn tất',
            value: money(summaryMetrics.totalCompletedAmount),
            valueCls: 'text-good',
            footLeft: 'Đơn hoàn tất',
            footRight: `${summaryMetrics.completedCount} đơn`,
            footCls: 'text-good',
          },
          {
            icon: 'clock',
            bg: 'rgba(245, 158, 11, 0.1)',
            color: '#f59e0b',
            title: 'Chờ thanh toán',
            value: summaryMetrics.pendingCount,
            unit: 'đơn',
            valueCls: 'text-amber',
            footLeft: 'Đơn chờ thanh toán',
            footRight: `${summaryMetrics.totalTransactions ? Math.round((summaryMetrics.pendingCount / summaryMetrics.totalTransactions) * 100) : 0}%`,
            footCls: 'text-amber',
          },
          {
            icon: 'alert',
            bg: 'rgba(168, 85, 247, 0.1)',
            color: '#a855f7',
            title: 'Đã hoàn tiền',
            value: summaryMetrics.refundedCount,
            unit: 'đơn',
            valueCls: 'text-purple',
            footLeft: 'Tỷ lệ hoàn tiền',
            footRight: `${summaryMetrics.totalTransactions ? ((summaryMetrics.refundedCount / summaryMetrics.totalTransactions) * 100).toFixed(1) : 0}%`,
            footCls: 'text-purple',
          },
        ]}
      />

      <section className="admin-table-card">

      {/* Search, DateRangePicker & Filter Toolbar */}
      <div className="admin-toolbar flex justify-between items-center flex-wrap gap-sm">
        <div className="admin-toolbar-left flex items-center gap-sm flex-wrap flex-1">
          <SearchInput
            id="admin-orders-search"
            value={search}
            onChange={setSearch}
            placeholder="Tìm theo mã đơn, email..."
            ariaLabel="Tìm kiếm theo mã đơn, email người mua hoặc ID"
          />

          {/* DateRangePicker ("Cuốn lịch" lọc thời gian bắt đầu và kết thúc) */}
          <div className="flex items-center gap-2">
            <DateRangePicker
              startDate={dateRange.startDate}
              endDate={dateRange.endDate}
              onChange={(newRange) => setDateRange(newRange)}
              placeholder="Lọc theo ngày"
            />
            {(dateRange.startDate || dateRange.endDate) && (
              <button
                type="button"
                className="btn-clear-date-filter"
                onClick={() => setDateRange({ startDate: null, endDate: null })}
                title="Bỏ lọc theo ngày"
                aria-label="Bỏ lọc theo khoảng thời gian"
              >
                <Icon name="x" size="xs" ariaHidden />
              </button>
            )}
          </div>

          <div className="filter-pills flex items-center gap-xs flex-wrap" role="group" aria-label="Lọc theo trạng thái đơn hàng">
            <span className="muted text-xs mr-xs font-semibold">Trạng thái:</span>
            {[
              { key: 'ALL', label: 'Tất cả' },
              { key: 'COMPLETED', label: 'Hoàn tất' },
              { key: 'PENDING_PAYMENT', label: 'Chờ thanh toán' },
              { key: 'CANCELLED', label: 'Đã hủy' },
              { key: 'REFUNDED', label: 'Hoàn tiền' },
            ].map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className={`filter-pill ${statusFilter === key ? 'active' : ''}`}
                onClick={() => setStatusFilter(key)}
              >
                {label} ({statusCounts[key] || 0})
              </button>
            ))}
          </div>
        </div>

        {/* Financial & Audit Export Report Button (Excel .xlsx only, no CSV) */}
        <div className="admin-toolbar-right shrink-0">
          <button
            type="button"
            className="btn btn-sm btn-primary flex items-center gap-1.5 shadow-sm"
            onClick={handleExportAudit}
            disabled={exporting}
            title="Xuất tệp báo cáo giao dịch toàn sàn sang Microsoft Excel (.xlsx)"
          >
            <Icon name="download" size="xs" ariaHidden />
            <span>{exporting ? 'Đang xuất Excel...' : 'Xuất Báo Cáo (Excel)'}</span>
          </button>
        </div>
      </div>

      {/* Orders & Invoices History Table */}
      <div className="table-responsive admin-table-container">
        <table className="data-table admin-modern-table" style={{ width: '100%', minWidth: '850px' }}>
          <thead>
            <tr>
              <th style={{ width: '115px' }}>Mã Đơn</th>
              <th style={{ minWidth: '190px' }}>Người mua</th>
              <th style={{ minWidth: '180px' }}>Sự kiện</th>
              <th style={{ width: '140px' }}>Tổng tiền</th>
              <th style={{ width: '130px' }}>Trạng thái</th>
              <th style={{ width: '130px' }}>Thời gian</th>
              <th style={{ width: '110px' }} className="text-right">Hóa đơn</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-12 px-4">
                  <div className="flex flex-col items-center justify-center text-muted">
                    <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
                      <Icon name="receipt" size="lg" ariaHidden />
                    </div>
                    <div className="font-semibold text-sm text-slate-700 dark:text-slate-300">
                      Không tìm thấy đơn hàng hay giao dịch nào
                    </div>
                    <p className="text-xs text-muted max-w-sm mt-1 mb-3">
                      {search || statusFilter !== 'ALL' || dateRange.startDate || dateRange.endDate
                        ? 'Không có kết quả khớp với điều kiện tìm kiếm và bộ lọc hiện tại.'
                        : 'Hiện chưa có giao dịch nào được ghi nhận trên hệ thống.'}
                    </p>
                    {(search || statusFilter !== 'ALL' || dateRange.startDate || dateRange.endDate) && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-xs"
                        onClick={() => {
                          setSearch('');
                          setStatusFilter('ALL');
                          setDateRange({ startDate: null, endDate: null });
                        }}
                      >
                        Đặt lại bộ lọc
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              paginatedOrders.map((ord) => {
                const buyerName = ord.buyer_name || ord.buyer?.name || ord.customer_name || 'Khách vãng lai';
                const buyerEmail = ord.buyer_email || ord.buyer?.email || ord.customer_email || '—';
                const total = Number(ord.total || ord.total_gross || 0);

                return (
                  <tr key={ord.id}>
                    <td>
                      <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                        <HighlightText text={ord.orderShortId || `ORD-${ord.id}`} query={search} />
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <span
                          className="admin-avatar admin-avatar-attendee shrink-0"
                          style={{ width: '32px', height: '32px', fontSize: '0.75rem', fontWeight: 600 }}
                          aria-hidden="true"
                        >
                          {getInitials(buyerName, buyerEmail)}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate" title={buyerName}>
                            <HighlightText text={buyerName} query={search} />
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate" title={buyerEmail}>
                            <HighlightText text={buyerEmail} query={search} />
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5 min-w-0" title={ord.event_title || `Sự kiện #${ord.event_id}`}>
                        <span className="text-slate-400 dark:text-slate-500 shrink-0">
                          <Icon name="calendar" size="xs" ariaHidden />
                        </span>
                        <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate max-w-[200px]">
                          <HighlightText text={ord.event_title || `Sự kiện #${ord.event_id}`} query={search} />
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="font-extrabold text-sm text-slate-900 dark:text-slate-100 tabular-nums">
                        {money(total)}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={ord.status || 'COMPLETED'} />
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        <Icon name="calendar" size="xs" className="text-slate-400 shrink-0" ariaHidden />
                        <span className="font-mono">{formatDate(ord.created_at)}</span>
                      </div>
                    </td>
                    <td className="text-right">
                      <button
                        type="button"
                        className="btn btn-xs btn-primary inline-flex items-center gap-1.5 font-medium shadow-xs hover:shadow transition-all"
                        onClick={() => setSelectedOrder(ord)}
                        title="Xem chi tiết hóa đơn thanh toán"
                      >
                        <Icon name="receipt" size="xs" ariaHidden />
                        <span>Hóa đơn</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <PaginationBar
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filteredOrders.length}
        pageSize={pageSize}
        itemLabel="đơn hàng"
        onPageChange={setCurrentPage}
      />

      {/* Payment Invoice Detail Modal */}
      {selectedOrder && (
        <Modal
          isOpen={Boolean(selectedOrder)}
          onClose={() => setSelectedOrder(null)}
          title={`Hóa Đơn Thanh Toán #${selectedOrder.orderShortId || `ORD-${selectedOrder.id}`}`}
        >
          <div className="invoice-modal-content stack gap-md p-xs">
            {/* Header info */}
            <div className="flex justify-between items-start border-b pb-sm">
              <div>
                <span className="text-xs uppercase text-muted font-semibold tracking-wider">Mã Giao Dịch / Hóa Đơn</span>
                <h4 className="text-xl font-bold font-mono text-primary m-0">
                  {selectedOrder.orderShortId || `ORD-${selectedOrder.id}`}
                </h4>
                <span className="text-xs text-muted font-mono">{formatDate(selectedOrder.created_at)}</span>
              </div>
              <StatusBadge status={selectedOrder.status || 'COMPLETED'} />
            </div>

            {/* Info Grid */}
            <div className="grid-2-cols gap-md text-xs">
              <div className="card p-sm bg-surface-subtle">
                <strong className="d-block mb-xs text-muted uppercase font-semibold tracking-wide">Thông tin người mua</strong>
                <div className="font-semibold text-sm text-main">{selectedOrder.buyer_name || selectedOrder.buyer?.name || selectedOrder.customer_name || 'Khách vãng lai'}</div>
                <div className="text-muted font-mono">{selectedOrder.buyer_email || selectedOrder.buyer?.email || selectedOrder.customer_email || '—'}</div>
                {selectedOrder.buyer_phone && <div className="text-muted font-mono mt-01">SĐT: {selectedOrder.buyer_phone}</div>}
              </div>

              <div className="card p-sm bg-surface-subtle">
                <strong className="d-block mb-xs text-muted uppercase font-semibold tracking-wide">Thông tin sự kiện</strong>
                <div className="font-semibold text-sm text-main">{selectedOrder.event_title || `Sự kiện #${selectedOrder.event_id}`}</div>
                <div className="text-muted mt-01">Cổng thanh toán: <strong className="font-mono text-main">{selectedOrder.payment_gateway || selectedOrder.payment_method || 'VNPAY'}</strong></div>
                {selectedOrder.promo_code && (
                  <div className="text-teal font-medium mt-01">Mã khuyến mãi: <strong className="font-mono">{selectedOrder.promo_code}</strong></div>
                )}
              </div>
            </div>

            {/* Payment Summary */}
            <div className="card p-sm border stack gap-xs text-xs">
              <div className="flex justify-between items-center text-muted">
                <span>Tạm tính (Subtotal):</span>
                <span className="font-mono font-semibold">{money(selectedOrder.subtotal || selectedOrder.total || 0)}</span>
              </div>
              {Number(selectedOrder.discount_amount || 0) > 0 && (
                <div className="flex justify-between items-center text-good">
                  <span>Giảm giá khuyến mãi:</span>
                  <span className="font-mono font-semibold">-{money(selectedOrder.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-sm font-bold border-t pt-xs text-main">
                <span>Tổng tiền thanh toán (Gross):</span>
                <span className="font-mono text-lg text-primary">{money(selectedOrder.total || selectedOrder.total_gross || 0)}</span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex justify-between items-center pt-sm border-t mt-xs">
              <Link
                to={`/receipt/${selectedOrder.id}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary btn-sm flex items-center gap-xs"
              >
                <Icon name="external-link" size="xs" ariaHidden />
                <span>Xem & In Bản Gốc</span>
              </Link>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedOrder(null)}
              >
                Đóng
              </button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  </div>
  );
};

export default AdminOrdersTab;
