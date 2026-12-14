import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useTableState } from '../../hooks/useTableState';
import { formatDate } from '../../utils/display';
import { extractStartTime } from '../../utils/normalizers';
import { HighlightText } from '../common/HighlightText';
import { StatusBadge } from '../common/StatusBadge';
import { ConfirmModal } from '../common/ConfirmModal';
import { SearchInput } from '../common/FormControls';
import { DataTable } from '../common/DataTable';
import { Icon } from '../ui/Icon';

const STATUS_TABS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'LIVE', label: 'Đang mở bán' },
  { key: 'ENDED', label: 'Đã kết thúc' },
  { key: 'CANCELLED', label: 'Đã hủy' },
];

export const AdminEventsTab = ({ events = [], onReload, notify }) => {
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [processing, setProcessing] = useState(false);

  // Admin does not have permission to view DRAFT events (DRAFT belongs exclusively to Organizer)
  const nonDraftEvents = useMemo(
    () => events.filter((ev) => (ev.status || '').toUpperCase() !== 'DRAFT'),
    [events]
  );

  const statusCounts = useMemo(() => {
    const counts = { ALL: nonDraftEvents.length, LIVE: 0, ENDED: 0, CANCELLED: 0 };
    nonDraftEvents.forEach((ev) => {
      const st = (ev.status || '').toUpperCase();
      if (counts[st] !== undefined) counts[st]++;
      else if (st === 'PAUSED') counts.LIVE++;
    });
    return counts;
  }, [nonDraftEvents]);

  const table = useTableState(nonDraftEvents, {
    pageSize: 10,
    initialFilters: { status: 'ALL' },
    searchFields: (ev) => [
      ev.title,
      ev.organizer_name,
      ev.location,
      ev.category,
      ev.id != null ? String(ev.id) : '',
    ],
    filterFn: (ev, { filters }) =>
      filters.status === 'ALL' || (ev.status || '').toUpperCase() === filters.status,
  });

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

  const columns = [
    {
      key: 'id',
      label: 'ID',
      width: '56px',
      render: (ev) => (
        <strong className="font-mono text-xs text-muted">
          #<HighlightText text={String(ev.id)} query={table.search} />
        </strong>
      ),
    },
    {
      key: 'title',
      label: 'Tên sự kiện',
      minWidth: '220px',
      render: (ev) => (
        <div className="tf-cell-title line-clamp-1" title={ev.title}>
          <HighlightText text={ev.title} query={table.search} />
        </div>
      ),
    },
    {
      key: 'organizer',
      label: 'Ban tổ chức',
      width: '150px',
      render: (ev) => {
        const orgLabel = ev.organizer_name || `Organizer #${ev.organizer_id || 1}`;
        return (
          <div className="text-xs font-medium text-main truncate" title={orgLabel}>
            <HighlightText text={orgLabel} query={table.search} />
          </div>
        );
      },
    },
    {
      key: 'tiers',
      label: 'Hạng vé',
      width: '115px',
      nowrap: true,
      render: (ev) => (
        <span className="text-xs text-muted">
          {ev.tiers?.length || ev.tiers_count || 1} hạng vé
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Trạng thái',
      width: '125px',
      render: (ev) => {
        const statusKey = (ev.status || 'DRAFT').toUpperCase();
        return <StatusBadge status={statusKey === 'PAUSED' ? 'LIVE' : statusKey} />;
      },
    },
    {
      key: 'startTime',
      label: 'Thời gian bắt đầu',
      width: '150px',
      render: (ev) => {
        const rawStart = ev.start_date || ev.starts_at;
        const startTimeStr = extractStartTime(rawStart);
        return (
          <div className="flex flex-col gap-1">
            <span className="tf-cell-date text-main font-semibold">
              <Icon name="calendar" size="xs" className="text-muted shrink-0" ariaHidden />
              <span>{formatDate(rawStart)}</span>
            </span>
            {startTimeStr && (
              <span className="tf-cell-date text-2xs">
                <Icon name="clock" size="xs" ariaHidden />
                <span>{startTimeStr}</span>
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'actions',
      label: 'Thao tác quản trị',
      width: '220px',
      align: 'right',
      render: (ev) => {
        const statusKey = (ev.status || 'DRAFT').toUpperCase();
        return (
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
        );
      },
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        rows={table.paginatedItems}
        minWidth="920px"
        toolbarLeftExtra={
          <SearchInput
            id="admin-events-search"
            value={table.search}
            onChange={table.setSearch}
            placeholder="Tìm theo tên sự kiện, BTC, ID..."
            aria-label="Tìm kiếm sự kiện"
          />
        }
        filters={{
          label: 'Trạng thái:',
          ariaLabel: 'Lọc theo trạng thái sự kiện',
          value: table.filters.status,
          onChange: (val) => table.setFilter('status', val),
          options: STATUS_TABS.map((t) => ({ ...t, count: statusCounts[t.key] || 0 })),
        }}
        emptyMessage="Không tìm thấy sự kiện nào phù hợp."
        pagination={{ ...table.paginationProps, itemLabel: 'sự kiện' }}
      />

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
    </>
  );
};

export default AdminEventsTab;
