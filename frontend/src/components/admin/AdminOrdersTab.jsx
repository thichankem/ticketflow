import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { money, formatDate, getInitials, isWithinDateRange } from '../../utils/display';
import { normalizeOrder } from '../../utils/normalizers';
import { useTableState } from '../../hooks/useTableState';
import { useAsyncAction } from '../../hooks/useAsyncAction';
import { HighlightText } from '../common/HighlightText';
import { StatusBadge } from '../common/StatusBadge';
import { Icon } from '../ui/Icon';
import { Modal } from '../Modal';
import { DateRangePicker } from '../common/DateRangePicker';
import { KpiStatGrid } from '../common/PageHeader';
import { DataTable } from '../common/DataTable';
import { KeyValueList, EmptyState } from '../common/SectionCard';
import { useToast } from '../../context/ToastContext';

const ORDER_TABS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'COMPLETED', label: 'Hoàn tất' },
  { key: 'PENDING_PAYMENT', label: 'Chờ thanh toán' },
  { key: 'CANCELLED', label: 'Đã hủy' },
  { key: 'REFUNDED', label: 'Hoàn tiền' },
];

const EXCEL_STATUS_LABELS = {
  COMPLETED: 'Hoàn tất',
  PAID: 'Hoàn tất',
  PENDING_PAYMENT: 'Chờ thanh toán',
  RESERVED: 'Đang giữ chỗ',
  CANCELLED: 'Đã hủy',
  REFUNDED: 'Hoàn tiền',
  EXPIRED: 'Hết hạn',
};

export const AdminOrdersTab = ({ orders = [] }) => {
  const toast = useToast();
  const [selectedOrder, setSelectedOrder] = useState(null);
  const exportAction = useAsyncAction();

  const normalizedOrders = useMemo(() => orders.map(normalizeOrder), [orders]);

  const summaryMetrics = useMemo(() => {
    let totalCompletedAmount = 0;
    let completedCount = 0;
    let pendingCount = 0;
    let refundedCount = 0;

    normalizedOrders.forEach((ord) => {
      const st = ord.normalizedStatus;
      if (st === 'COMPLETED' || st === 'PAID') {
        totalCompletedAmount += ord.totalAmount;
        completedCount++;
      } else if (st === 'PENDING_PAYMENT' || st === 'RESERVED') {
        pendingCount++;
      } else if (st === 'REFUNDED') {
        refundedCount++;
      }
    });

    return {
      totalTransactions: normalizedOrders.length,
      totalCompletedAmount,
      completedCount,
      pendingCount,
      refundedCount,
    };
  }, [normalizedOrders]);

  const table = useTableState(normalizedOrders, {
    pageSize: 12,
    initialFilters: { status: 'ALL', dateRange: { startDate: null, endDate: null } },
    searchFields: (ord) => [
      ord.buyerName,
      ord.buyerEmail,
      ord.adminOrderCode,
      ord.event_title,
      ord.id != null ? String(ord.id) : '',
    ],
    filterFn: (ord, { filters }) => {
      if (!isWithinDateRange(ord.created_at, filters.dateRange)) return false;
      const normalizedStatus = ord.normalizedStatus === 'RESERVED' ? 'PENDING_PAYMENT' : ord.normalizedStatus;
      return filters.status === 'ALL' || normalizedStatus === filters.status;
    },
  });

  const dateRange = table.filters.dateRange;

  const statusCounts = useMemo(() => {
    const counts = { ALL: 0, COMPLETED: 0, PENDING_PAYMENT: 0, CANCELLED: 0, REFUNDED: 0 };
    normalizedOrders.forEach((ord) => {
      if (!isWithinDateRange(ord.created_at, dateRange)) return;
      counts.ALL++;
      const st = ord.normalizedStatus;
      if (counts[st] !== undefined) counts[st]++;
      else if (st === 'PAID') counts.COMPLETED++;
      else if (st === 'RESERVED') counts.PENDING_PAYMENT++;
      else if (st === 'EXPIRED') counts.CANCELLED++;
    });
    return counts;
  }, [normalizedOrders, dateRange]);

  const handleExportAudit = () =>
    exportAction.run(async () => {
      try {
        const exportList = table.filteredItems.length > 0 ? table.filteredItems : normalizedOrders;
        const data = [
          ['STT', 'Mã Đơn Hàng', 'Tên Người Mua', 'Email Người Mua', 'Sự Kiện', 'Tổng Tiền (VNĐ)', 'Trạng Thái', 'Thời Gian Giao Dịch'],
          ...exportList.map((ord, idx) => [
            idx + 1,
            ord.adminOrderCode,
            ord.buyerName,
            ord.buyerEmail,
            ord.event_title || (ord.event_id ? `Sự kiện #${ord.event_id}` : '—'),
            ord.totalAmount,
            EXCEL_STATUS_LABELS[ord.normalizedStatus] || ord.normalizedStatus,
            ord.created_at ? new Date(ord.created_at).toLocaleString('vi-VN') : '—',
          ]),
        ];

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet(data);
        ws['!cols'] = [
          { wch: 6 }, { wch: 15 }, { wch: 25 }, { wch: 28 },
          { wch: 30 }, { wch: 18 }, { wch: 16 }, { wch: 22 },
        ];
        XLSX.utils.book_append_sheet(wb, ws, 'Giao Dịch Sàn');
        XLSX.writeFile(wb, 'bao_cao_giao_dich_san_ticketflow.xlsx');
        toast.success('Đã xuất báo cáo giao dịch (.xlsx) thành công!', 'Xuất Excel');
      } catch (err) {
        console.error('Lỗi xuất báo cáo Excel:', err);
        toast.error(err.message || 'Lỗi xuất file Excel', 'Xuất Excel');
      }
    });

  const kpiCards = [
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
  ];

  const columns = [
    {
      key: 'code',
      label: 'Mã Đơn',
      width: '120px',
      mono: true,
      render: (ord) => (
        <span className="text-xs font-semibold text-main">
          <HighlightText text={ord.adminOrderCode} query={table.search} />
        </span>
      ),
    },
    {
      key: 'buyer',
      label: 'Người mua',
      minWidth: '190px',
      render: (ord) => (
        <div className="tf-cell-user">
          <span
            className="admin-avatar admin-avatar-attendee shrink-0"
            style={{ width: '32px', height: '32px', fontSize: '0.75rem', fontWeight: 600 }}
            aria-hidden="true"
          >
            {getInitials(ord.buyerName, ord.buyerEmail)}
          </span>
          <div className="min-w-0">
            <div className="tf-cell-title truncate" title={ord.buyerName}>
              <HighlightText text={ord.buyerName} query={table.search} />
            </div>
            <div className="tf-cell-sub truncate" title={ord.buyerEmail}>
              <HighlightText text={ord.buyerEmail} query={table.search} />
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'event',
      label: 'Sự kiện',
      minWidth: '180px',
      render: (ord) => {
        const title = ord.event_title || `Sự kiện #${ord.event_id}`;
        return (
          <div className="flex items-center gap-1.5 min-w-0" title={title}>
            <Icon name="calendar" size="xs" className="text-muted shrink-0" ariaHidden />
            <span className="text-sm font-medium text-main truncate" style={{ maxWidth: '210px' }}>
              <HighlightText text={title} query={table.search} />
            </span>
          </div>
        );
      },
    },
    {
      key: 'total',
      label: 'Tổng tiền',
      width: '140px',
      cellClassName: 'font-extrabold text-sm tabular-nums',
      render: (ord) => money(ord.totalAmount),
    },
    {
      key: 'status',
      label: 'Trạng thái',
      width: '130px',
      render: (ord) => <StatusBadge status={ord.normalizedStatus} />,
    },
    {
      key: 'createdAt',
      label: 'Thời gian',
      width: '130px',
      render: (ord) => (
        <span className="tf-cell-date">
          <Icon name="calendar" size="xs" ariaHidden />
          <span>{formatDate(ord.created_at)}</span>
        </span>
      ),
    },
    {
      key: 'invoice',
      label: 'Hóa đơn',
      width: '110px',
      align: 'right',
      render: (ord) => (
        <button
          type="button"
          className="btn btn-xs btn-primary inline-flex items-center gap-1.5 font-medium"
          onClick={() => setSelectedOrder(ord)}
          title="Xem chi tiết hóa đơn thanh toán"
        >
          <Icon name="receipt" size="xs" ariaHidden />
          <span>Hóa đơn</span>
        </button>
      ),
    },
  ];

  const hasFilters = Boolean(table.search || table.filters.status !== 'ALL' || dateRange.startDate || dateRange.endDate);

  return (
    <div className="stack gap-md" role="tabpanel" id="admin-orders-panel">
      <KpiStatGrid cards={kpiCards} />

      <DataTable
        columns={columns}
        rows={table.paginatedItems}
        minWidth="850px"
        search={{
          id: 'admin-orders-search',
          value: table.search,
          onChange: table.setSearch,
          placeholder: 'Tìm theo mã đơn, email...',
          ariaLabel: 'Tìm kiếm theo mã đơn, email người mua hoặc ID',
        }}
        toolbarLeftExtra={
          <div className="flex items-center gap-2">
            <DateRangePicker
              startDate={dateRange.startDate}
              endDate={dateRange.endDate}
              onChange={(newRange) => table.setFilter('dateRange', newRange)}
              placeholder="Lọc theo ngày"
            />
            {(dateRange.startDate || dateRange.endDate) && (
              <button
                type="button"
                className="btn-clear-date-filter"
                onClick={() => table.setFilter('dateRange', { startDate: null, endDate: null })}
                title="Bỏ lọc theo ngày"
                aria-label="Bỏ lọc theo khoảng thời gian"
              >
                <Icon name="x" size="xs" ariaHidden />
              </button>
            )}
          </div>
        }
        filters={{
          label: 'Trạng thái:',
          ariaLabel: 'Lọc theo trạng thái đơn hàng',
          value: table.filters.status,
          onChange: (val) => table.setFilter('status', val),
          options: ORDER_TABS.map((t) => ({ ...t, count: statusCounts[t.key] || 0 })),
        }}
        toolbarRight={
          <button
            type="button"
            className="btn btn-sm btn-primary flex items-center gap-1.5"
            onClick={handleExportAudit}
            disabled={exportAction.busy}
            title="Xuất tệp báo cáo giao dịch toàn sàn sang Microsoft Excel (.xlsx)"
          >
            <Icon name="download" size="xs" ariaHidden />
            <span>{exportAction.busy ? 'Đang xuất Excel...' : 'Xuất Báo Cáo (Excel)'}</span>
          </button>
        }
        emptyState={
          <EmptyState
            icon="receipt"
            title="Không tìm thấy đơn hàng nào"
            action={
              hasFilters ? (
                <button type="button" className="btn btn-secondary btn-xs" onClick={table.resetAll}>
                  Đặt lại bộ lọc
                </button>
              ) : null
            }
          />
        }
        pagination={{ ...table.paginationProps, itemLabel: 'đơn hàng' }}
      />

      {selectedOrder && (
        <Modal
          isOpen={Boolean(selectedOrder)}
          onClose={() => setSelectedOrder(null)}
          title={`Hóa Đơn Thanh Toán #${selectedOrder.adminOrderCode}`}
        >
          <div className="invoice-modal-content stack gap-md p-xs">
            <div className="flex justify-between items-start border-b pb-sm">
              <div>
                <span className="text-xs uppercase text-muted font-semibold tracking-wider">Mã Giao Dịch / Hóa Đơn</span>
                <h4 className="text-xl font-bold font-mono text-primary m-0">{selectedOrder.adminOrderCode}</h4>
                <span className="text-xs text-muted font-mono">{formatDate(selectedOrder.created_at)}</span>
              </div>
              <StatusBadge status={selectedOrder.normalizedStatus} />
            </div>

            <div className="grid-2-cols gap-md text-xs">
              <div className="card p-sm bg-surface-subtle">
                <strong className="d-block mb-xs text-muted uppercase font-semibold">Thông tin người mua</strong>
                <div className="font-semibold text-sm text-main">{selectedOrder.buyerName}</div>
                <div className="text-muted font-mono">{selectedOrder.buyerEmail}</div>
                {selectedOrder.buyerPhone && <div className="text-muted font-mono mt-02">SĐT: {selectedOrder.buyerPhone}</div>}
              </div>

              <div className="card p-sm bg-surface-subtle">
                <strong className="d-block mb-xs text-muted uppercase font-semibold">Thông tin sự kiện</strong>
                <div className="font-semibold text-sm text-main">
                  {selectedOrder.event_title || `Sự kiện #${selectedOrder.event_id}`}
                </div>
                <div className="text-muted mt-02">
                  Cổng thanh toán: <strong className="font-mono text-main">{selectedOrder.payment_gateway || selectedOrder.payment_method || 'VNPAY'}</strong>
                </div>
                {selectedOrder.promo_code && (
                  <div className="text-primary font-medium mt-02">
                    Mã khuyến mãi: <strong className="font-mono">{selectedOrder.promo_code}</strong>
                  </div>
                )}
              </div>
            </div>

            <div className="card p-sm border">
              <KeyValueList
                items={[
                  { label: 'Tạm tính (Subtotal):', value: money(selectedOrder.subtotalAmount), mono: true },
                  ...(selectedOrder.discountAmount > 0
                    ? [{ label: 'Giảm giá khuyến mãi:', value: `-${money(selectedOrder.discountAmount)}`, mono: true }]
                    : []),
                  {
                    label: 'Tổng tiền thanh toán (Gross):',
                    value: <span className="text-lg font-bold text-primary">{money(selectedOrder.totalAmount)}</span>,
                    mono: true,
                  },
                ]}
              />
            </div>

            <div className="flex justify-end items-center pt-sm border-t mt-xs">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedOrder(null)}>
                Đóng
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default AdminOrdersTab;
