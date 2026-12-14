import React, { useState, useMemo } from 'react';
import { formatDate, getInitials } from '../../utils/display';
import { useTableState } from '../../hooks/useTableState';
import { HighlightText } from '../common/HighlightText';
import { StatusBadge } from '../common/StatusBadge';
import { KpiStatGrid } from '../common/PageHeader';
import { DataTable } from '../common/DataTable';
import { EmptyState } from '../common/SectionCard';
import { Modal } from '../Modal';
import { Icon } from '../ui/Icon';

const REPORT_REASON_LABELS = {
  FRAUD: 'Lừa đảo / Giả mạo',
  MISLEADING: 'Thông tin sai lệch',
  INAPPROPRIATE: 'Nội dung phản cảm',
  COPYRIGHT: 'Bản quyền',
  POLICY_VIOLATION: 'Vi phạm chính sách',
  TECHNICAL: 'Sự cố kỹ thuật',
  HARASSMENT: 'Gây rối / Quấy rối',
  SPAM: 'Spam vé',
  PAYMENT: 'Khiếu nại thanh toán',
};

const reasonLabel = (reason) => REPORT_REASON_LABELS[reason] || reason || 'Khác';

export const AdminReportsTab = ({
  reports = [],
  loading = false,
  onUpdateReport,
  notify,
}) => {
  const [resolvingReport, setResolvingReport] = useState(null);
  const [newStatus, setNewStatus] = useState('RESOLVED');
  const [adminNotes, setAdminNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const stats = useMemo(() => ({
    total: reports.length,
    pending: reports.filter((r) => r.status === 'PENDING').length,
    investigating: reports.filter((r) => r.status === 'INVESTIGATING').length,
    resolved: reports.filter((r) => r.status === 'RESOLVED').length,
    dismissed: reports.filter((r) => r.status === 'DISMISSED').length,
  }), [reports]);

  const table = useTableState(reports, {
    pageSize: 0,
    initialFilters: { status: 'ALL' },
    searchFields: (r) => [
      r.target_title,
      r.reporter_name,
      r.reporter_email,
      r.description,
      reasonLabel(r.reason),
      r.id != null ? String(r.id) : '',
    ],
    filterFn: (r, { filters }) =>
      filters.status === 'ALL' || (r.status || 'PENDING').toUpperCase() === filters.status.toUpperCase(),
  });

  const handleOpenResolve = (rep) => {
    setResolvingReport(rep);
    setNewStatus(rep.status === 'PENDING' ? 'RESOLVED' : rep.status);
    setAdminNotes(rep.admin_notes || '');
  };

  const handleConfirmResolve = async (e) => {
    e.preventDefault();
    if (!resolvingReport || submitting) return;
    try {
      setSubmitting(true);
      await onUpdateReport(resolvingReport.id, { status: newStatus, admin_notes: adminNotes.trim() });
      notify(`Đã cập nhật trạng thái báo cáo #${resolvingReport.id} thành công!`);
      setResolvingReport(null);
    } catch (err) {
      notify(`Lỗi cập nhật báo cáo: ${err.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const kpiCards = [
    { icon: 'shield', bg: 'rgba(99, 102, 241, 0.1)', color: '#6366f1', title: 'Tổng báo cáo', value: stats.total, unit: 'khiếu nại', valueCls: 'text-main', footLeft: 'Tổng tiếp nhận', footRight: '100%', footCls: 'text-good' },
    { icon: 'alert', bg: 'rgba(245, 158, 11, 0.1)', color: '#d97706', title: 'Chờ xử lý', value: stats.pending, unit: 'chưa duyệt', valueCls: 'text-amber', footLeft: 'Chờ duyệt', footRight: `${stats.total ? Math.round((stats.pending / stats.total) * 100) : 0}%`, footCls: 'text-amber' },
    { icon: 'clock', bg: 'rgba(6, 182, 212, 0.1)', color: '#06b6d4', title: 'Đang xác minh', value: stats.investigating, unit: 'vụ việc', valueCls: 'text-info', footLeft: 'Đang xử lý', footRight: `${stats.total ? Math.round((stats.investigating / stats.total) * 100) : 0}%`, footCls: 'text-info' },
    { icon: 'check', bg: 'rgba(16, 185, 129, 0.1)', color: '#10b981', title: 'Đã giải quyết', value: stats.resolved, unit: 'đã xử lý', valueCls: 'text-good', footLeft: 'Hoàn thành', footRight: `${stats.total ? Math.round((stats.resolved / stats.total) * 100) : 0}%`, footCls: 'text-good' },
  ];

  const columns = [
    {
      key: 'id',
      label: 'ID',
      width: '65px',
      render: (rep) => <span className="tf-cell-code">#{rep.id}</span>,
    },
    {
      key: 'reporter',
      label: 'Người Báo Cáo',
      minWidth: '170px',
      render: (rep) => (
        <div className="tf-cell-user">
          <span
            className={`admin-avatar ${rep.reporter_role === 'ORGANIZER' ? 'admin-avatar-organizer' : 'admin-avatar-attendee'} shrink-0`}
            style={{ width: '32px', height: '32px', fontSize: '0.75rem', fontWeight: 600 }}
            aria-hidden="true"
          >
            {getInitials(rep.reporter_name, rep.reporter_email)}
          </span>
          <div className="min-w-0">
            <div className="tf-cell-title truncate">
              <HighlightText text={rep.reporter_name || 'Khách ẩn danh'} query={table.search} />
            </div>
            {rep.reporter_email && (
              <div className="tf-cell-sub truncate">
                <HighlightText text={rep.reporter_email} query={table.search} />
              </div>
            )}
            <StatusBadge
              status={rep.reporter_role || 'ATTENDEE'}
              tone={rep.reporter_role === 'ORGANIZER' ? 'primary' : 'secondary'}
              label={rep.reporter_role === 'ORGANIZER' ? 'Ban Tổ Chức' : 'Khách Mua Vé'}
              className="text-2xs"
            />
          </div>
        </div>
      ),
    },
    {
      key: 'target',
      label: 'Đối Tượng Vi Phạm',
      minWidth: '170px',
      render: (rep) => (
        <div className="text-xs min-w-0" style={{ maxWidth: '220px' }}>
          <div className="text-2xs text-muted font-medium">
            {rep.target_type === 'EVENT' ? 'Sự kiện' : rep.target_type === 'ATTENDEE' ? 'Khách' : 'Hệ thống'}
          </div>
          <div className="font-medium text-main truncate" title={rep.target_title || `#${rep.target_id || ''}`}>
            <HighlightText text={rep.target_title || `Đối tượng #${rep.target_id || ''}`} query={table.search} />
          </div>
          {rep.target_id && <div className="text-2xs text-muted font-mono">Mã: #{rep.target_id}</div>}
        </div>
      ),
    },
    {
      key: 'reason',
      label: 'Lý Do',
      width: '145px',
      nowrap: true,
      render: (rep) => (
        <span className="text-xs font-medium text-main">
          <HighlightText text={reasonLabel(rep.reason)} query={table.search} />
        </span>
      ),
    },
    {
      key: 'description',
      label: 'Nội Dung Phản Ánh',
      minWidth: '220px',
      cellStyle: { maxWidth: '280px' },
      render: (rep) => (
        <>
          <p className="text-xs text-main line-clamp-2 m-0" title={rep.description}>
            <HighlightText text={rep.description} query={table.search} />
          </p>
          {rep.admin_notes && (
            <p className="tf-inline-alert-note m-0" title={rep.admin_notes}>
              <strong>Ghi chú Admin:</strong> {rep.admin_notes}
            </p>
          )}
        </>
      ),
    },
    {
      key: 'status',
      label: 'Trạng Thái',
      width: '125px',
      render: (rep) => <StatusBadge status={rep.status} />,
    },
    {
      key: 'createdAt',
      label: 'Thời Gian',
      width: '130px',
      render: (rep) => (
        <span className="tf-cell-date">
          <Icon name="calendar" size="xs" ariaHidden />
          <span>{formatDate(rep.created_at)}</span>
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Hành Động',
      width: '100px',
      align: 'right',
      render: (rep) => (
        <button
          type="button"
          className="btn btn-xs btn-primary inline-flex items-center gap-1.5 font-medium"
          onClick={() => handleOpenResolve(rep)}
          title="Thẩm định và giải quyết báo cáo"
        >
          <Icon name="edit" size="xs" ariaHidden />
          <span>Xử lý</span>
        </button>
      ),
    },
  ];

  return (
    <div className="stack" role="tabpanel" id="admin-reports-panel">
      <KpiStatGrid cards={kpiCards} />

      <DataTable
        columns={columns}
        rows={table.filteredItems}
        rowClassName={(rep) => (rep.status === 'PENDING' ? 'row-pending' : '')}
        loading={loading}
        loadingMessage="Đang tải danh sách báo cáo vi phạm..."
        minWidth="850px"
        search={{
          id: 'admin-reports-search',
          value: table.search,
          onChange: table.setSearch,
          placeholder: 'Tìm theo sự kiện, người gửi, nội dung...',
          ariaLabel: 'Tìm theo sự kiện, người gửi, nội dung',
        }}
        filters={{
          ariaLabel: 'Lọc theo trạng thái báo cáo',
          value: table.filters.status,
          onChange: (val) => table.setFilter('status', val),
          options: [
            { key: 'ALL', label: 'Tất cả', count: stats.total },
            { key: 'PENDING', label: 'Chờ xử lý', count: stats.pending },
            { key: 'INVESTIGATING', label: 'Đang xác minh', count: stats.investigating },
            { key: 'RESOLVED', label: 'Đã giải quyết', count: stats.resolved },
            { key: 'DISMISSED', label: 'Đã bác bỏ', count: stats.dismissed },
          ],
        }}
        emptyState={
          <EmptyState
            icon="shield"
            title="Không tìm thấy báo cáo nào"
          />
        }
      />

      <Modal
        isOpen={Boolean(resolvingReport)}
        onClose={() => { if (!submitting) setResolvingReport(null); }}
        title={`Xử Lý Báo Cáo Vi Phạm #${resolvingReport?.id || ''}`}
      >
        {resolvingReport && (
          <form onSubmit={handleConfirmResolve} className="stack">
            <div className="card p-sm bg-subtle mb-xs text-xs">
              <div className="flex justify-between items-center mb-xs">
                <span>
                  <strong>Người gửi:</strong> {resolvingReport.reporter_name} (
                  {resolvingReport.reporter_role === 'ORGANIZER' ? 'Ban Tổ Chức' : 'Khách Mua Vé'})
                </span>
                <span className="muted">{formatDate(resolvingReport.created_at)}</span>
              </div>
              <div className="mb-xs">
                <strong>Đối tượng:</strong> [{resolvingReport.target_type}] {resolvingReport.target_title}
              </div>
              <div>
                <strong>Lý do:</strong> {reasonLabel(resolvingReport.reason)}
              </div>
              <div className="mt-xs p-xs rounded bg-card border text-main">
                <em>"{resolvingReport.description}"</em>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="resolve-status-select" className="form-label required text-xs font-semibold">
                Cập nhật trạng thái xử lý
              </label>
              <select
                id="resolve-status-select"
                className="select w-full"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                disabled={submitting}
                required
              >
                <option value="INVESTIGATING">Đang xác minh (INVESTIGATING)</option>
                <option value="RESOLVED">Đã giải quyết / Xác nhận vi phạm (RESOLVED)</option>
                <option value="DISMISSED">Bác bỏ / Không vi phạm (DISMISSED)</option>
                <option value="PENDING">Chờ xử lý (PENDING)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="resolve-notes-input" className="form-label text-xs font-semibold">
                Ghi chú thẩm định &amp; Hành động của Quản trị viên
              </label>
              <textarea
                id="resolve-notes-input"
                rows={3}
                className="textarea w-full text-xs"
                placeholder="Ghi nhận hướng giải quyết, chế tài áp dụng hoặc lý do bác bỏ khiếu nại..."
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div className="flex justify-end gap-sm mt-md pt-sm border-t">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setResolvingReport(null)}
                disabled={submitting}
              >
                Hủy
              </button>
              <button type="submit" className="btn btn-primary btn-sm flex items-center gap-1.5" disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="spinner spinner-sm" aria-hidden="true" />
                    <span>Đang cập nhật...</span>
                  </>
                ) : (
                  <>
                    <Icon name="check" size="xs" ariaHidden />
                    <span>Lưu Kết Quả Xử Lý</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default AdminReportsTab;
