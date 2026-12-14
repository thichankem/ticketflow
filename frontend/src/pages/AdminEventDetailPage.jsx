import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useTableState } from '../hooks/useTableState';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { Icon } from '../components/ui/Icon';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { PageHeader } from '../components/common/PageHeader';
import { SectionCard, LoadingState, EmptyState } from '../components/common/SectionCard';
import { DataTable } from '../components/common/DataTable';
import { AdminEventHeroCard } from '../components/admin/event-detail/AdminEventHeroCard';
import { AdminEventSidebar } from '../components/admin/event-detail/AdminEventSidebar';
import { money, formatDate } from '../utils/display';
import { normalizeAttendee, normalizeTier, computeEventTierMetrics } from '../utils/normalizers';

const STATUS_OPTIONS = [
  { value: 'LIVE', label: 'Đang mở bán' },
  { value: 'PAUSED', label: 'Tạm dừng' },
  { value: 'DRAFT', label: 'Bản nháp' },
  { value: 'ENDED', label: 'Đã kết thúc' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'CANCELLED', label: 'Hủy bỏ' },
];

export const AdminEventDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [event, setEvent] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const statusAction = useAsyncAction();
  const deleteAction = useAsyncAction();
  const exportAttendeesAction = useAsyncAction();
  const exportSalesAction = useAsyncAction();

  useEffect(() => {
    if (!id) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [eventRes, attendeesRes] = await Promise.allSettled([
          api.events.getById(id),
          api.events.getAttendees(id),
        ]);
        if (!active) return;

        if (eventRes.status === 'fulfilled' && eventRes.value?.event) {
          setEvent(eventRes.value.event);
        } else {
          setError(eventRes.reason?.message || 'Không tìm thấy sự kiện');
        }

        if (attendeesRes.status === 'fulfilled') {
          const raw = attendeesRes.value;
          setAttendees(Array.isArray(raw) ? raw : raw?.attendees || []);
        } else {
          setAttendees([]);
        }
      } catch (err) {
        if (active) setError(err.message || 'Lỗi khi tải dữ liệu sự kiện');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [id]);

  const normalizedTiers = useMemo(() => (event?.ticket_tiers || []).map(normalizeTier), [event]);
  const normalizedAttendees = useMemo(() => attendees.map(normalizeAttendee), [attendees]);
  const metrics = useMemo(() => computeEventTierMetrics(event?.ticket_tiers || []), [event]);

  const attendeeTable = useTableState(normalizedAttendees, {
    pageSize: 50,
    searchFields: (a) => [a.displayName, a.email, a.ticketCode, a.tierName],
  });

  const handleStatusChange = (newStatus) => {
    if (!event) return;
    statusAction.run(async () => {
      try {
        await api.admin.updateEventStatus(event.id, newStatus);
        toast.success(`Đã cập nhật trạng thái sự kiện #${event.id} thành ${newStatus}`, 'Quản trị sự kiện');
        setEvent((prev) => ({ ...prev, status: newStatus }));
      } catch (err) {
        toast.error(`Lỗi cập nhật trạng thái: ${err.message}`, 'Quản trị sự kiện');
      }
    });
  };

  const handleDeleteEvent = () => {
    if (!event) return;
    deleteAction.run(async () => {
      try {
        await api.admin.deleteEvent(event.id);
        toast.success(`Đã xóa sự kiện #${event.id} ("${event.title}") thành công!`, 'Quản trị sự kiện');
        navigate('/admin?tab=events');
      } catch (err) {
        toast.error(`Lỗi khi xóa sự kiện: ${err.message}`, 'Quản trị sự kiện');
        setDeleteModalOpen(false);
      }
    });
  };

  const runExport = (action, exportFn, msg, title) =>
    action.run(async () => {
      try {
        await exportFn(id);
        toast.success(msg, title);
      } catch (err) {
        toast.error(`Lỗi xuất file: ${err.message}`, title);
      }
    });

  if (loading) {
    return (
      <div className="container py-lg">
        <LoadingState message="Đang tải..." />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="container py-lg">
        <EmptyState
          iconDanger
          title="Không tìm thấy sự kiện"
          message={error || undefined}
          action={
            <Link to="/admin?tab=events" className="btn btn-secondary flex items-center gap-2">
              <Icon name="arrow-left" size="xs" ariaHidden />
              <span>Quay lại danh sách sự kiện</span>
            </Link>
          }
        />
      </div>
    );
  }

  const rawStatus = (event.status || 'LIVE').toUpperCase();
  const currentStatus = rawStatus === 'PAUSED' ? 'LIVE' : rawStatus;

  const tierColumns = [
    { key: 'name', label: 'Tên hạng vé', render: (t) => <span className="font-semibold text-main">{t.displayName}</span> },
    { key: 'type', label: 'Loại vé', mono: true, muted: true, render: (t) => <span className="text-2xs">{t.tierType}</span> },
    { key: 'price', label: 'Đơn giá', align: 'right', mono: true, render: (t) => money(t.price) },
    { key: 'total', label: 'Tổng phát hành', align: 'center', mono: true, cellClassName: 'tabular-nums', render: (t) => t.totalQty.toLocaleString('vi-VN') },
    { key: 'sold', label: 'Đã bán', align: 'center', mono: true, cellClassName: 'tabular-nums font-semibold text-good', render: (t) => t.soldQty.toLocaleString('vi-VN') },
    { key: 'remaining', label: 'Còn lại', align: 'center', mono: true, cellClassName: 'tabular-nums', render: (t) => t.remainingQty.toLocaleString('vi-VN') },
    { key: 'revenue', label: 'Doanh thu', align: 'right', mono: true, cellClassName: 'font-semibold text-info', render: (t) => money(t.revenue) },
    {
      key: 'status',
      label: 'Trạng thái',
      align: 'center',
      render: (t) => <StatusBadge status={t.isSoldOut ? 'SOLD_OUT' : 'IN_STOCK'} />,
    },
  ];

  const attendeeColumns = [
    { key: 'idx', label: 'STT', width: '56px', align: 'center', mono: true, muted: true, render: (_, i) => i + 1 },
    { key: 'code', label: 'Mã vé', mono: true, cellClassName: 'font-semibold', render: (a) => a.ticketCode },
    { key: 'name', label: 'Người tham dự', cellClassName: 'font-medium', render: (a) => a.displayName },
    { key: 'email', label: 'Email', mono: true, muted: true, render: (a) => a.email || '—' },
    { key: 'tier', label: 'Hạng vé', render: (a) => a.tierName },
    {
      key: 'status',
      label: 'Trạng thái',
      align: 'center',
      render: (a) => (
        <StatusBadge
          status={a.isCheckedIn ? 'VERIFIED' : 'UNVERIFIED'}
          tone={a.isCheckedIn ? 'success' : 'subtle'}
          label={a.isCheckedIn ? 'Đã check-in' : 'Chưa check-in'}
        />
      ),
    },
    { key: 'createdAt', label: 'Thời gian tạo', mono: true, muted: true, render: (a) => formatDate(a.created_at) },
  ];

  return (
    <div className="container py-lg stack gap-lg">
      <PageHeader
        title={event.title}
        idTag={`#${event.id}`}
        badge={<StatusBadge status={currentStatus} />}
        backTo="/admin?tab=events"
        backLabel="Quay lại danh sách sự kiện"
        breadcrumbs={[
          { label: 'Quản trị sàn', to: '/admin' },
          { label: 'Sự kiện', to: '/admin?tab=events' },
          { label: `Chi tiết kiểm duyệt #${event.id}` },
        ]}
        actions={
          <>
            <div className="tf-status-select-box">
              <span className="text-xs text-muted font-medium">Trạng thái:</span>
              <select
                className="admin-status-select text-xs font-semibold"
                value={currentStatus}
                disabled={statusAction.busy}
                onChange={(e) => handleStatusChange(e.target.value)}
                aria-label="Thay đổi trạng thái sự kiện"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="btn btn-sm btn-secondary flex items-center gap-1.5"
              onClick={() => runExport(exportAttendeesAction, api.events.exportAttendees, 'Đã xuất danh sách người tham dự (Excel) thành công!', 'Báo cáo sự kiện')}
              disabled={exportAttendeesAction.busy}
            >
              <Icon name="download" size="xs" ariaHidden />
              <span>{exportAttendeesAction.busy ? 'Đang xuất...' : 'Xuất vé (Excel)'}</span>
            </button>

            <button
              type="button"
              className="btn btn-sm btn-secondary flex items-center gap-1.5"
              onClick={() => runExport(exportSalesAction, api.events.exportSales, 'Đã xuất báo cáo doanh thu sự kiện (Excel) thành công!', 'Báo cáo tài chính')}
              disabled={exportSalesAction.busy}
            >
              <Icon name="receipt" size="xs" ariaHidden />
              <span>{exportSalesAction.busy ? 'Đang xuất...' : 'Báo cáo thu (Excel)'}</span>
            </button>

            <button
              type="button"
              className="btn btn-sm btn-outline-danger flex items-center gap-1.5"
              onClick={() => setDeleteModalOpen(true)}
            >
              <Icon name="trash" size="xs" ariaHidden />
              <span>Xóa sự kiện</span>
            </button>
          </>
        }
      />

      <div className="tf-detail-grid">
        <div className="tf-detail-main">
          <AdminEventHeroCard event={event} metrics={metrics} />

          <DataTable
            title="Bảng phân bổ hạng vé & Tồn kho"
            icon="ticket"
            iconClass="text-primary"
            count={`${normalizedTiers.length} hạng vé`}
            columns={tierColumns}
            rows={normalizedTiers}
            emptyMessage="Chưa có hạng vé nào được thiết lập cho sự kiện này."
            minWidth="760px"
          />

          <SectionCard title="Giới thiệu sự kiện" icon="file-text">
            {event.description ? (
              <div className="tf-prose-box">{event.description}</div>
            ) : (
              <p className="text-muted text-sm m-0">Chưa có mô tả.</p>
            )}
          </SectionCard>
        </div>

        <AdminEventSidebar event={event} />
      </div>

      <DataTable
        title="Danh sách người tham dự đã đăng ký"
        icon="users"
        iconClass="text-primary"
        count={`(${attendees.length} người)`}
        columns={attendeeColumns}
        rows={attendeeTable.paginatedItems}
        rowKey={(att, idx) => att.id || idx}
        search={{
          id: 'admin-event-attendees-search',
          value: attendeeTable.search,
          onChange: attendeeTable.setSearch,
          placeholder: 'Tìm tên, email, mã vé...',
          ariaLabel: 'Tìm kiếm người tham dự',
        }}
        toolbarRight={
          <button
            type="button"
            className="btn btn-sm btn-secondary flex items-center gap-1 shrink-0"
            onClick={() => runExport(exportAttendeesAction, api.events.exportAttendees, 'Đã xuất danh sách người tham dự (Excel) thành công!', 'Báo cáo sự kiện')}
            disabled={exportAttendeesAction.busy || attendees.length === 0}
          >
            <Icon name="download" size="xs" ariaHidden />
            <span>Xuất Excel</span>
          </button>
        }
        emptyMessage={
          attendees.length === 0
            ? 'Chưa có người tham dự nào đăng ký vé cho sự kiện này.'
            : 'Không tìm thấy người tham dự phù hợp với từ khóa tìm kiếm.'
        }
        pagination={{ ...attendeeTable.paginationProps, itemLabel: 'người tham dự' }}
        minWidth="760px"
      />

      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteEvent}
        title="Xác nhận xóa sự kiện"
        message={`Xác nhận xóa vĩnh viễn sự kiện "${event.title}" (#${event.id})?`}
        confirmText="Xác nhận xóa vĩnh viễn"
        cancelText="Hủy bỏ"
        isDanger
        loading={deleteAction.busy}
      />
    </div>
  );
};

export default AdminEventDetailPage;
