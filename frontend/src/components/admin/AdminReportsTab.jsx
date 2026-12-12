import React, { useState, useMemo } from 'react';
import { formatDate, getInitials } from '../../utils/display';
import { matchesSearchTokens } from '../../utils/location';
import { HighlightText } from '../common/HighlightText';
import { Modal } from '../Modal';
import { SearchInput } from '../common/FormControls';
import { KpiStatGrid } from '../common/PageHeader';
import { Icon } from '../ui/Icon';

const REPORT_STATUS_MAP = {
  PENDING: { cls: 'badge-warning', label: 'Chờ xử lý' },
  INVESTIGATING: { cls: 'badge-info', label: 'Đang xác minh' },
  RESOLVED: { cls: 'badge-success', label: 'Đã giải quyết' },
  DISMISSED: { cls: 'badge-secondary', label: 'Đã bác bỏ' },
};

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

export const AdminReportsTab = ({
  reports = [],
  loading = false,
  onUpdateReport,
  onReload,
  notify,
}) => {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  // Resolution modal state
  const [resolvingReport, setResolvingReport] = useState(null);
  const [newStatus, setNewStatus] = useState('RESOLVED');
  const [adminNotes, setAdminNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const renderReportStatusBadge = (status) => {
    const meta = REPORT_STATUS_MAP[status];
    return <span className={`badge ${meta ? meta.cls : 'badge-secondary'}`}>{meta ? meta.label : status}</span>;
  };

  const renderReasonLabel = (reason) => REPORT_REASON_LABELS[reason] || reason || 'Khác';

  // Metrics
  const stats = useMemo(() => {
    return {
      total: reports.length,
      pending: reports.filter((r) => r.status === 'PENDING').length,
      investigating: reports.filter((r) => r.status === 'INVESTIGATING').length,
      resolved: reports.filter((r) => r.status === 'RESOLVED').length,
      dismissed: reports.filter((r) => r.status === 'DISMISSED').length,
    };
  }, [reports]);

  // Filtered reports
  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      const matchesSearch = matchesSearchTokens(search, [
        r.target_title,
        r.reporter_name,
        r.reporter_email,
        r.description,
        renderReasonLabel(r.reason),
        r.id != null ? String(r.id) : '',
      ]);

      const matchesStatus =
        statusFilter === 'ALL' || (r.status || 'PENDING').toUpperCase() === statusFilter.toUpperCase();

      return matchesSearch && matchesStatus;
    });
  }, [reports, search, statusFilter]);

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
      await onUpdateReport(resolvingReport.id, {
        status: newStatus,
        admin_notes: adminNotes.trim(),
      });
      notify(`Đã cập nhật trạng thái báo cáo #${resolvingReport.id} thành công!`);
      setResolvingReport(null);
    } catch (err) {
      notify(`Lỗi cập nhật báo cáo: ${err.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="stack" role="tabpanel" id="admin-reports-panel">
      {/* 4-in-a-row Executive KPI Grid */}
      <KpiStatGrid
        cards={[
          { icon: 'shield', bg: 'rgba(99, 102, 241, 0.1)', color: '#6366f1', title: 'Tổng báo cáo', value: stats.total, unit: 'khiếu nại', valueCls: 'text-main', footLeft: 'Toàn sàn tiếp nhận', footRight: '100%', footCls: 'text-good' },
          { icon: 'alert', bg: 'rgba(245, 158, 11, 0.1)', color: '#d97706', title: 'Chờ xử lý', value: stats.pending, unit: 'chưa duyệt', valueCls: 'text-amber', footLeft: 'Cần Admin thẩm định', footRight: `${stats.total ? Math.round((stats.pending / stats.total) * 100) : 0}% tồn đọng`, footCls: 'text-amber' },
          { icon: 'clock', bg: 'rgba(6, 182, 212, 0.1)', color: '#06b6d4', title: 'Đang xác minh', value: stats.investigating, unit: 'vụ việc', valueCls: 'text-info', footLeft: 'Thu thập chứng cứ', footRight: `${stats.total ? Math.round((stats.investigating / stats.total) * 100) : 0}%`, footCls: 'text-info' },
          { icon: 'check', bg: 'rgba(16, 185, 129, 0.1)', color: '#10b981', title: 'Đã giải quyết', value: stats.resolved, unit: 'đã xử lý', valueCls: 'text-good', footLeft: 'Đã có phán quyết', footRight: `${stats.total ? Math.round((stats.resolved / stats.total) * 100) : 0}% hoàn thành`, footCls: 'text-good' },
        ]}
      />

      <section className="admin-table-card">
        {/* Filter and Search Bar */}
        <div className="admin-toolbar flex justify-between items-center flex-wrap gap-md">
          <div className="admin-toolbar-left flex items-center gap-sm flex-wrap flex-1">
            <SearchInput
              id="admin-reports-search"
              value={search}
              onChange={setSearch}
              placeholder="Tìm theo sự kiện, người gửi, nội dung..."
              ariaLabel="Tìm theo sự kiện, người gửi, nội dung"
            />

            {/* Status Filter Pills */}
            <div className="filter-pills flex items-center gap-xs flex-wrap" role="group" aria-label="Lọc theo trạng thái báo cáo">
              {[
                { key: 'ALL', label: 'Tất cả', count: stats.total },
                { key: 'PENDING', label: 'Chờ xử lý', count: stats.pending },
                { key: 'INVESTIGATING', label: 'Đang xác minh', count: stats.investigating },
                { key: 'RESOLVED', label: 'Đã giải quyết', count: stats.resolved },
                { key: 'DISMISSED', label: 'Đã bác bỏ', count: stats.dismissed },
              ].map(({ key, label, count }) => (
                <button
                  key={key}
                  type="button"
                  className={`filter-pill ${statusFilter === key ? 'active' : ''}`}
                  onClick={() => setStatusFilter(key)}
                >
                  {label} ({count})
                </button>
              ))}
            </div>
          </div>
        </div>

      {/* Reports Table */}
      {loading ? (
        <div className="p-xl text-center text-muted">
          Đang tải danh sách báo cáo vi phạm...
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="empty-state p-xl text-center" style={{ padding: '3.5rem 1.5rem' }}>
          <div
            className="empty-icon text-muted mb-sm mx-auto flex items-center justify-center"
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(13, 148, 136, 0.1)',
              color: '#0d9488',
            }}
          >
            <Icon name="shield" size="lg" ariaHidden />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 mt-2 mb-1">
            Không tìm thấy báo cáo nào
          </h3>
          <p className="muted text-sm m-0 max-w-md mx-auto">
            {search || statusFilter !== 'ALL'
              ? 'Không có báo cáo nào khớp với bộ lọc hiện tại.'
              : 'Hiện không có báo cáo vi phạm nào đang chờ xử lý trên sàn.'}
          </p>
        </div>
      ) : (
        <div className="admin-table-container">
          <table className="data-table admin-modern-table" style={{ width: '100%', minWidth: '850px' }}>
            <thead>
              <tr>
                <th style={{ width: '60px' }}>ID</th>
                <th style={{ minWidth: '160px' }}>Người Báo Cáo</th>
                <th style={{ minWidth: '170px' }}>Đối Tượng Vi Phạm</th>
                <th style={{ width: '140px' }}>Lý Do</th>
                <th style={{ minWidth: '220px' }}>Nội Dung Phản Ánh</th>
                <th style={{ width: '120px' }}>Trạng Thái</th>
                <th style={{ width: '130px' }}>Thời Gian</th>
                <th style={{ textAlign: 'right', minWidth: '100px' }}>Hành Động</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map((rep) => (
                <tr key={rep.id} className={rep.status === 'PENDING' ? 'row-pending' : ''}>
                  <td>
                    <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 inline-block">
                      #{rep.id}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`admin-avatar ${rep.reporter_role === 'ORGANIZER' ? 'admin-avatar-organizer' : 'admin-avatar-attendee'} shrink-0`}
                        style={{ width: '32px', height: '32px', fontSize: '0.75rem', fontWeight: 600 }}
                        aria-hidden="true"
                      >
                        {getInitials(rep.reporter_name, rep.reporter_email)}
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                          <HighlightText text={rep.reporter_name || 'Khách ẩn danh'} query={search} />
                        </div>
                        {rep.reporter_email && (
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            <HighlightText text={rep.reporter_email} query={search} />
                          </div>
                        )}
                        <span
                          className={`badge text-2xs mt-0.5 ${
                            rep.reporter_role === 'ORGANIZER' ? 'badge-primary' : 'badge-secondary'
                          }`}
                        >
                          {rep.reporter_role === 'ORGANIZER' ? 'Ban Tổ Chức' : 'Khách Mua Vé'}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="text-xs text-foreground min-w-0" style={{ maxWidth: '220px' }}>
                      <div className="flex items-center gap-1 mb-0.5">
                        <span className="text-2xs text-muted font-medium">
                          {rep.target_type === 'EVENT' ? 'Sự kiện' : rep.target_type === 'ATTENDEE' ? 'Khách' : 'Hệ thống'}
                        </span>
                      </div>
                      <div className="font-medium text-slate-800 dark:text-slate-200 truncate" title={rep.target_title || `#${rep.target_id || ''}`}>
                        <HighlightText text={rep.target_title || `Đối tượng #${rep.target_id || ''}`} query={search} />
                      </div>
                      {rep.target_id && (
                        <div className="text-2xs text-slate-400 font-mono mt-0.5">Mã: #{rep.target_id}</div>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className="text-xs text-slate-700 dark:text-slate-300 font-medium whitespace-nowrap">
                      <HighlightText text={renderReasonLabel(rep.reason)} query={search} />
                    </span>
                  </td>
                  <td style={{ maxWidth: '280px' }}>
                    <p className="text-xs text-foreground line-clamp-2 m-0" title={rep.description}>
                      <HighlightText text={rep.description} query={search} />
                    </p>
                    {rep.admin_notes && (
                      <p className="text-2xs text-info mt-1 m-0 bg-subtle p-1 rounded" title={rep.admin_notes}>
                        <strong>Ghi chú Admin:</strong> {rep.admin_notes}
                      </p>
                    )}
                  </td>
                  <td>{renderReportStatusBadge(rep.status)}</td>
                  <td>
                    <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      <Icon name="calendar" size="xs" className="text-slate-400 shrink-0" ariaHidden />
                      <span className="font-mono">{formatDate(rep.created_at)}</span>
                    </div>
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      className="btn btn-xs btn-primary inline-flex items-center gap-1.5 font-medium shadow-xs hover:shadow transition-all"
                      onClick={() => handleOpenResolve(rep)}
                      title="Thẩm định và giải quyết báo cáo"
                    >
                      <Icon name="edit" size="xs" ariaHidden />
                      <span>Xử lý</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      </section>

      {/* Admin Report Resolution Modal */}
      <Modal
        isOpen={Boolean(resolvingReport)}
        onClose={() => { if (!submitting) setResolvingReport(null); }}
        title={`Xử Lý Báo Cáo Vi Phạm #${resolvingReport?.id || ''}`}
      >
        {resolvingReport && (
          <form onSubmit={handleConfirmResolve} className="stack">
            <div className="card p-sm bg-subtle mb-xs text-xs">
              <div className="flex justify-between items-center mb-1">
                <span>
                  <strong>Người gửi:</strong> {resolvingReport.reporter_name} (
                  {resolvingReport.reporter_role === 'ORGANIZER' ? 'Ban Tổ Chức' : 'Khách Mua Vé'})
                </span>
                <span className="muted">{formatDate(resolvingReport.created_at)}</span>
              </div>
              <div className="mb-1">
                <strong>Đối tượng:</strong> [{resolvingReport.target_type}] {resolvingReport.target_title}
              </div>
              <div>
                <strong>Lý do:</strong> {renderReasonLabel(resolvingReport.reason)}
              </div>
              <div className="mt-2 p-2 rounded bg-card border text-foreground">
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
                Ghi chú thẩm định & Hành động của Quản trị viên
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
              <button
                type="submit"
                className="btn btn-primary btn-sm flex items-center gap-1.5"
                disabled={submitting}
              >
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
