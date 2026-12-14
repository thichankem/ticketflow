import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../../services/api';
import { useTableState } from '../../hooks/useTableState';
import { normalizeAttendee } from '../../utils/normalizers';
import { HighlightText } from '../common/HighlightText';
import { StatusBadge } from '../common/StatusBadge';
import { ConfirmModal } from '../common/ConfirmModal';
import { DataTable } from '../common/DataTable';
import { EventSelectorBar } from '../common/FormControls';
import { Icon } from '../ui/Icon';

export const OrganizerAttendeesTab = ({ selectedEventId, events = [], onSelectEvent, notify, hideEventSelector = false }) => {
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (!selectedEventId) return;
    let active = true;
    setLoading(true);
    api.events.getAttendees(selectedEventId)
      .then((attRes) => {
        if (active) setAttendees(Array.isArray(attRes) ? attRes : attRes?.attendees || []);
      })
      .catch((err) => {
        console.warn('Could not load attendees:', err.message);
        if (active) setAttendees([]);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [selectedEventId]);

  const normalizedAttendees = useMemo(() => attendees.map(normalizeAttendee), [attendees]);

  const table = useTableState(normalizedAttendees, {
    pageSize: 0,
    initialFilters: { status: 'ALL' },
    searchFields: (a) => [a.displayName, a.email, a.phone, a.ticketCode, a.tierName],
    filterFn: (a, { filters }) =>
      filters.status === 'ALL' || a.normalizedStatus === filters.status.toUpperCase(),
  });

  const confirmDelete = async () => {
    if (!deleteTarget || !selectedEventId) return;
    try {
      await api.events.deleteAttendee(selectedEventId, deleteTarget.id);
      notify(`Đã hủy vé của khách "${deleteTarget.name || deleteTarget.email}" thành công.`);
      setAttendees((prev) =>
        prev.map((a) => (a.id === deleteTarget.id ? { ...a, status: 'CANCELLED' } : a))
      );
      setDeleteTarget(null);
    } catch (err) {
      notify(`Lỗi hủy vé: ${err.message}`, 'error');
    }
  };

  const handleExportExcel = async () => {
    if (!selectedEventId) return;
    try {
      await api.events.exportAttendees(selectedEventId);
      notify('Đang tải về danh sách người tham dự (file Excel)...');
    } catch (err) {
      notify(`Lỗi xuất Excel: ${err.message}`, 'error');
    }
  };

  const columns = [
    {
      key: 'code',
      label: 'Mã Vé',
      render: (a) => (
        <code className="font-mono text-xs text-main">
          <HighlightText text={a.ticketCode} query={table.search} />
        </code>
      ),
    },
    {
      key: 'name',
      label: 'Họ và Tên',
      render: (a) => (
        <>
          <strong><HighlightText text={a.displayName} query={table.search} /></strong>
          {a.is_guest && <span className="badge badge-primary text-xs ml-xs">Khách mời</span>}
        </>
      ),
    },
    {
      key: 'contact',
      label: 'Email & SĐT',
      render: (a) => (
        <>
          <div><HighlightText text={a.email || '—'} query={table.search} /></div>
          {a.phone && (
            <div className="text-xs muted">
              <HighlightText text={a.phone} query={table.search} />
            </div>
          )}
        </>
      ),
    },
    {
      key: 'tier',
      label: 'Hạng vé',
      render: (a) => <HighlightText text={a.tierName} query={table.search} />,
    },
    {
      key: 'status',
      label: 'Trạng thái',
      render: (a) => <StatusBadge status={a.normalizedStatus} />,
    },
    {
      key: 'actions',
      label: 'Thao tác',
      align: 'right',
      render: (a) => (
        <div className="table-actions justify-end">
          {a.status !== 'CANCELLED' ? (
            <button type="button" className="btn btn-xs btn-danger" onClick={() => setDeleteTarget(a)}>
              Hủy vé
            </button>
          ) : (
            <span className="text-xs text-muted">—</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="stack">
      <EventSelectorBar
        id="attEvSelect"
        selectedEventId={selectedEventId}
        events={events}
        onSelectEvent={onSelectEvent}
        hide={hideEventSelector}
      />

      <DataTable
        title={`Danh Sách Người Tham Dự (${attendees.length})`}
        icon="users"
        columns={columns}
        rows={table.filteredItems}
        loading={loading}
        loadingMessage="Đang tải danh sách người tham dự..."
        minWidth="680px"
        search={{
          id: 'att-search-input',
          variant: 'inline',
          value: table.search,
          onChange: table.setSearch,
          placeholder: 'Tìm theo tên, email, barcode...',
          ariaLabel: 'Tìm theo tên, email, barcode',
        }}
        toolbarLeftExtra={
          <>
            <label htmlFor="att-status-filter" className="sr-only">Lọc theo trạng thái</label>
            <select
              id="att-status-filter"
              className="select select-sm"
              style={{ width: '160px', minWidth: '140px', flexShrink: 0 }}
              value={table.filters.status}
              onChange={(e) => table.setFilter('status', e.target.value)}
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="ACTIVE">Hợp lệ</option>
              <option value="CANCELLED">Đã hủy</option>
            </select>
          </>
        }
        toolbarRight={
          <button
            type="button"
            className="btn btn-secondary btn-sm flex items-center gap-1.5"
            onClick={handleExportExcel}
            disabled={attendees.length === 0}
            title="Xuất danh sách người tham dự ra file Excel (.xlsx)"
          >
            <Icon name="download" size="xs" ariaHidden />
            <span>Xuất File Excel</span>
          </button>
        }
        emptyMessage={
          attendees.length === 0
            ? 'Chưa có người tham dự nào đăng ký vé cho sự kiện này.'
            : 'Không tìm thấy người tham dự nào phù hợp với bộ lọc.'
        }
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Xác nhận hủy vé người tham dự"
        message={`Bạn có chắc chắn muốn hủy vé của "${deleteTarget?.name || deleteTarget?.email}"? Mã vé này sẽ bị vô hiệu hóa.`}
        isDanger={true}
      />
    </div>
  );
};

export default OrganizerAttendeesTab;
