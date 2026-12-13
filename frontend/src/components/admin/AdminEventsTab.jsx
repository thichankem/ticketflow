import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { formatDate } from '../../utils/display';
import { matchesSearchTokens } from '../../utils/location';
import { HighlightText } from '../common/HighlightText';
import { StatusBadge } from '../common/StatusBadge';
import { ConfirmModal } from '../common/ConfirmModal';
import { SearchInput, PaginationBar } from '../common/FormControls';
import { Icon } from '../ui/Icon';

export const AdminEventsTab = ({ events = [], onReload, notify }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [massRefundTarget, setMassRefundTarget] = useState(null);
  const [processing, setProcessing] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Reset page on filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  // Admin does not have permission to view DRAFT events (DRAFT belongs exclusively to Organizer)
  const nonDraftEvents = useMemo(() => {
    return events.filter((ev) => (ev.status || '').toUpperCase() !== 'DRAFT');
  }, [events]);

  const statusCounts = useMemo(() => {
    const counts = { ALL: nonDraftEvents.length, LIVE: 0, ENDED: 0, CANCELLED: 0 };
    nonDraftEvents.forEach((ev) => {
      const st = (ev.status || '').toUpperCase();
      if (counts[st] !== undefined) counts[st]++;
      else if (st === 'PAUSED') counts.LIVE++;
    });
    return counts;
  }, [nonDraftEvents]);

  const STATUS_TABS = [
    { key: 'ALL', label: 'Tất cả' },
    { key: 'LIVE', label: 'Đang mở bán' },
    { key: 'ENDED', label: 'Đã kết thúc' },
    { key: 'CANCELLED', label: 'Đã hủy' },
  ];

  const filteredEvents = useMemo(() => {
    return nonDraftEvents.filter((ev) => {
      const matchesSearch = matchesSearchTokens(search, [
        ev.title,
        ev.organizer_name,
        ev.location,
        ev.category,
        ev.id != null ? String(ev.id) : '',
      ]);

      const statusKey = (ev.status || '').toUpperCase();
      const matchesStatus = statusFilter === 'ALL' || statusKey === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [nonDraftEvents, search, statusFilter]);

  const totalPages = Math.ceil(filteredEvents.length / pageSize) || 1;
  const paginatedEvents = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredEvents.slice(start, start + pageSize);
  }, [filteredEvents, currentPage, pageSize]);

  const handleStatusChange = async (eventId, newStatus) => {
    try {
      await api.admin.updateEventStatus(eventId, newStatus);
      notify(`Đã cập nhật trạng thái sự kiện #${eventId} thành ${newStatus}`);
      onReload();
    } catch (err) {
      notify(`Lỗi cập nhật trạng thái sự kiện: ${err.message}`, 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setProcessing(true);
    try {
      await api.admin.deleteEvent(deleteTarget.id);
      notify(`Đã xóa sự kiện #${deleteTarget.id} ("${deleteTarget.title}") thành công!`);
      setDeleteTarget(null);
      onReload();
    } catch (err) {
      notify(`Lỗi xóa sự kiện: ${err.message}`, 'error');
    } finally {
      setProcessing(false);
    }
  };

  const confirmMassRefund = async () => {
    if (!massRefundTarget) return;
    setProcessing(true);
    try {
      const res = await api.post(`/admin/events/${massRefundTarget.id}/mass-refund`);
      notify(`Đã hoàn tiền cho ${res?.succeeded_count ?? res?.refunded_orders ?? 0} đơn hàng.`);
      setMassRefundTarget(null);
      onReload();
    } catch (err) {
      notify(`Lỗi thực hiện hoàn tiền hàng loạt: ${err.message}`, 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <section className="admin-table-card">
      {/* Search & Filters */}
      <div className="admin-toolbar">
        <div className="admin-toolbar-left">
          <SearchInput
            id="admin-events-search"
            value={search}
            onChange={setSearch}
            placeholder="Tìm theo tên sự kiện, BTC, ID..."
            aria-label="Tìm kiếm sự kiện"
          />

          <div className="filter-pills flex items-center gap-xs flex-wrap" role="group" aria-label="Lọc theo trạng thái sự kiện">
            <span className="muted text-xs mr-xs font-semibold">Trạng thái:</span>
            {STATUS_TABS.map(({ key, label }) => (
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
      </div>

      {/* Events Table */}
      <div className="table-responsive admin-table-container">
        <table className="data-table admin-modern-table" style={{ width: '100%', minWidth: '920px' }}>
          <thead>
            <tr>
              <th style={{ width: '56px' }}>ID</th>
              <th style={{ minWidth: '220px' }}>Tên sự kiện</th>
              <th style={{ width: '140px' }}>Ban tổ chức</th>
              <th style={{ width: '115px' }}>Hạng vé</th>
              <th style={{ width: '125px' }}>Trạng thái</th>
              <th style={{ width: '145px' }}>Thời gian bắt đầu</th>
              <th style={{ width: '210px' }} className="text-right">Thao tác quản trị</th>
            </tr>
          </thead>
          <tbody>
            {filteredEvents.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center p-xl muted">
                  Không tìm thấy sự kiện nào phù hợp.
                </td>
              </tr>
            ) : (
              paginatedEvents.map((ev) => {
                const statusKey = (ev.status || 'DRAFT').toUpperCase();
                const tiersCount = ev.tiers?.length || ev.tiers_count || 1;
                const rawStart = ev.start_date || ev.starts_at;
                const startDateStr = formatDate(rawStart);
                let startTimeStr = null;
                if (rawStart) {
                  const d = new Date(rawStart);
                  if (!Number.isNaN(d.getTime())) {
                    const h = d.getHours();
                    const m = d.getMinutes();
                    if (h !== 0 || m !== 0 || String(rawStart).includes('T00:00:00')) {
                      startTimeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
                    }
                  }
                }

                return (
                  <tr key={ev.id}>
                    <td>
                      <strong className="font-mono text-xs text-muted">
                        #<HighlightText text={String(ev.id)} query={search} />
                      </strong>
                    </td>
                    <td>
                      <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 line-clamp-1" title={ev.title}>
                        <HighlightText text={ev.title} query={search} />
                      </div>
                    </td>
                    <td>
                      <div className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate" title={ev.organizer_name || `Organizer #${ev.organizer_id || 1}`}>
                        <HighlightText text={ev.organizer_name || `Organizer #${ev.organizer_id || 1}`} query={search} />
                      </div>
                    </td>
                    <td>
                      <span className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {tiersCount} hạng vé
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={statusKey === 'PAUSED' ? 'LIVE' : statusKey} />
                    </td>
                    <td>
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                          <Icon name="calendar" size="xs" className="text-slate-400 shrink-0" ariaHidden />
                          <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 font-mono">
                            {startDateStr}
                          </span>
                        </div>
                        {startTimeStr && (
                          <span className="text-2xs text-muted font-mono flex items-center gap-1 pl-4">
                            <Icon name="clock" size="2xs" ariaHidden />
                            <span>{startTimeStr}</span>
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="table-actions justify-end flex items-center gap-1.5 flex-nowrap">
                        <Link
                          to={`/admin/events/${ev.id}`}
                          className="btn btn-xs btn-secondary flex items-center gap-1 shrink-0"
                          title="Xem chi tiết kiểm duyệt sự kiện"
                        >
                          <Icon name="eye" size="xs" ariaHidden />
                          <span>Xem</span>
                        </Link>

                        <select
                          className="admin-status-select text-xs"
                          value={statusKey}
                          onChange={(e) => handleStatusChange(ev.id, e.target.value)}
                          aria-label={`Thay đổi trạng thái sự kiện ${ev.title}`}
                          title="Thay đổi trạng thái sự kiện"
                        >
                          <option value="LIVE">Mở bán</option>
                          <option value="PAUSED">Tạm dừng</option>
                          <option value="ENDED">Kết thúc</option>
                          <option value="COMPLETED">Hoàn thành</option>
                          <option value="CANCELLED">Hủy bỏ</option>
                        </select>

                        <button
                          type="button"
                          className="btn btn-xs btn-outline-danger flex items-center gap-1 shrink-0"
                          onClick={() => setDeleteTarget(ev)}
                          title="Xóa sự kiện vĩnh viễn"
                        >
                          <Icon name="trash" size="xs" ariaHidden />
                          <span>Xóa</span>
                        </button>
                      </div>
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
        totalItems={filteredEvents.length}
        pageSize={pageSize}
        itemLabel="sự kiện"
        onPageChange={setCurrentPage}
      />

      {/* Delete Event Confirm Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Xác nhận xóa sự kiện"
        message={`Bạn có chắc chắn muốn xóa sự kiện "${deleteTarget?.title}" (ID: #${deleteTarget?.id})? Thao tác này sẽ xóa sự kiện và vô hiệu hóa vé của tất cả người mua.`}
        isDanger={true}
        loading={processing}
        confirmText="Xóa Sự Kiện"
      />

      {/* Mass Refund Confirm Modal (UI trigger removed per user request) */}
      <ConfirmModal
        isOpen={Boolean(massRefundTarget)}
        onClose={() => setMassRefundTarget(null)}
        onConfirm={confirmMassRefund}
        title="Xác nhận hoàn tiền 100%"
        message={`Bạn có chắc chắn muốn hoàn tiền 100% cho tất cả người mua vé sự kiện "${massRefundTarget?.title}"? Tất cả vé sẽ chuyển sang trạng thái CANCELLED và không thể hoàn tác.`}
        isDanger={true}
        loading={processing}
        confirmText="Xác nhận hoàn tiền 100%"
      />
    </section>
  );
};

export default AdminEventsTab;
