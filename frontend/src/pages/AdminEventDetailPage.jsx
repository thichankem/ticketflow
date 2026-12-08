import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Icon } from '../components/ui/Icon';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { money, formatDate, formatDateTime, formatRange } from '../utils/display';

export const AdminEventDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [event, setEvent] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Attendees search filter
  const [attendeeSearch, setAttendeeSearch] = useState('');

  // Actions state
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [exportingAttendees, setExportingAttendees] = useState(false);
  const [exportingSales, setExportingSales] = useState(false);

  const fetchEventData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [eventRes, attendeesRes] = await Promise.allSettled([
        api.events.getById(id),
        api.events.getAttendees(id),
      ]);

      if (eventRes.status === 'fulfilled' && eventRes.value?.event) {
        setEvent(eventRes.value.event);
      } else {
        const errMsg = eventRes.reason?.message || 'Không tìm thấy sự kiện';
        setError(errMsg);
      }

      if (attendeesRes.status === 'fulfilled') {
        const raw = attendeesRes.value;
        const list = Array.isArray(raw) ? raw : (raw?.attendees || []);
        setAttendees(list);
      } else {
        setAttendees([]);
      }
    } catch (err) {
      setError(err.message || 'Lỗi khi tải dữ liệu sự kiện');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchEventData();
    }
  }, [id]);

  // Aggregate Metrics
  const metrics = useMemo(() => {
    const tiers = event?.ticket_tiers || [];
    let totalTickets = 0;
    let remainingTickets = 0;
    let soldTickets = 0;
    let totalRevenue = 0;

    tiers.forEach((t) => {
      const tot = Number(t.total_quantity || t.initial_quantity) || 0;
      const rem = Number(t.remaining_quantity != null ? t.remaining_quantity : tot);
      const sld = Math.max(0, tot - rem);
      const prc = Number(t.price) || 0;

      totalTickets += tot;
      remainingTickets += rem;
      soldTickets += sld;
      totalRevenue += sld * prc;
    });

    const fillRate = totalTickets > 0 ? Math.round((soldTickets / totalTickets) * 100) : 0;

    return {
      totalTickets,
      remainingTickets,
      soldTickets,
      fillRate,
      totalRevenue,
    };
  }, [event]);

  // Filtered Attendees list
  const filteredAttendees = useMemo(() => {
    if (!attendeeSearch.trim()) return attendees;
    const q = attendeeSearch.toLowerCase().trim();
    return attendees.filter((a) => {
      const name = `${a.first_name || ''} ${a.last_name || ''} ${a.name || ''}`.toLowerCase();
      const email = (a.email || '').toLowerCase();
      const code = (a.ticket_code || a.barcode || a.short_id || String(a.id || '')).toLowerCase();
      const tier = (a.tier_name || '').toLowerCase();
      return name.includes(q) || email.includes(q) || code.includes(q) || tier.includes(q);
    });
  }, [attendees, attendeeSearch]);

  // Admin status update handler
  const handleStatusChange = async (newStatus) => {
    if (!event || statusUpdating) return;
    setStatusUpdating(true);
    try {
      await api.admin.updateEventStatus(event.id, newStatus);
      toast.success(`Đã cập nhật trạng thái sự kiện #${event.id} thành ${newStatus}`, 'Quản trị sự kiện');
      setEvent((prev) => ({ ...prev, status: newStatus }));
    } catch (err) {
      toast.error(`Lỗi cập nhật trạng thái: ${err.message}`, 'Quản trị sự kiện');
    } finally {
      setStatusUpdating(false);
    }
  };

  // Admin delete event handler
  const handleDeleteEvent = async () => {
    if (!event || deleting) return;
    setDeleting(true);
    try {
      await api.admin.deleteEvent(event.id);
      toast.success(`Đã xóa sự kiện #${event.id} ("${event.title}") thành công!`, 'Quản trị sự kiện');
      navigate('/admin?tab=events');
    } catch (err) {
      toast.error(`Lỗi khi xóa sự kiện: ${err.message}`, 'Quản trị sự kiện');
      setDeleting(false);
      setDeleteModalOpen(false);
    }
  };

  const runExport = async (setBusy, exportFn, msg, title) => {
    setBusy(true);
    try {
      await exportFn(id);
      toast.success(msg, title);
    } catch (err) {
      toast.error(`Lỗi xuất file: ${err.message}`, title);
    } finally {
      setBusy(false);
    }
  };

  const handleExportAttendees = () =>
    !exportingAttendees && runExport(setExportingAttendees, api.events.exportAttendees, 'Đã xuất danh sách người tham dự (Excel) thành công!', 'Báo cáo sự kiện');

  const handleExportSales = () =>
    !exportingSales && runExport(setExportingSales, api.events.exportSales, 'Đã xuất báo cáo doanh thu sự kiện (Excel) thành công!', 'Báo cáo tài chính');

  if (loading) {
    return (
      <div className="container py-8 max-w-7xl mx-auto px-4">
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
          <div className="spinner border-emerald-600 w-8 h-8" />
          <p className="text-muted text-sm font-medium">Đang tải thông tin kiểm duyệt sự kiện #{id}...</p>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="container py-8 max-w-7xl mx-auto px-4">
        <div className="card p-8 text-center max-w-lg mx-auto flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
            <Icon name="alert-triangle" size="lg" ariaHidden />
          </div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Không tìm thấy sự kiện</h2>
          <p className="text-muted text-sm">{error || `Sự kiện #${id} không tồn tại hoặc đã bị xóa khỏi hệ thống.`}</p>
          <Link to="/admin?tab=events" className="btn btn-secondary flex items-center gap-2 mt-2">
            <Icon name="arrow-left" size="xs" ariaHidden />
            <span>Quay lại danh sách sự kiện</span>
          </Link>
        </div>
      </div>
    );
  }

  const rawStatus = (event.status || 'LIVE').toUpperCase();
  const currentStatus = rawStatus === 'PAUSED' ? 'LIVE' : rawStatus;
  const coverImage = event.cover || event.image_url || event.banner || event.banner_url;

  return (
    <div className="container py-6 max-w-7xl mx-auto px-4">
      {/* Top Header & Breadcrumbs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <nav className="flex items-center gap-2 text-xs text-muted mb-2 font-medium" aria-label="Breadcrumb">
            <Link to="/admin" className="hover:text-emerald-600 transition-colors">
              Quản trị sàn
            </Link>
            <span>/</span>
            <Link to="/admin?tab=events" className="hover:text-emerald-600 transition-colors">
              Sự kiện
            </Link>
            <span>/</span>
            <span className="text-slate-800 dark:text-slate-200 font-semibold">
              Chi tiết kiểm duyệt #{event.id}
            </span>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              to="/admin?tab=events"
              className="btn btn-sm btn-ghost p-1.5 text-slate-600 hover:text-slate-900 dark:text-slate-300"
              title="Quay lại danh sách sự kiện"
            >
              <Icon name="arrow-left" size="sm" ariaHidden />
            </Link>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2.5">
              <span>{event.title}</span>
            </h1>
            <span className="font-mono text-xs text-muted bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
              #{event.id}
            </span>
            <StatusBadge status={currentStatus} />
          </div>
        </div>

        {/* Executive Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
            <span className="text-xs text-muted pl-2 font-medium">Trạng thái:</span>
            <select
              className="admin-status-select text-xs font-semibold"
              value={currentStatus}
              disabled={statusUpdating}
              onChange={(e) => handleStatusChange(e.target.value)}
              aria-label="Thay đổi trạng thái sự kiện"
            >
              <option value="LIVE">Đang mở bán</option>
              <option value="PAUSED">Tạm dừng</option>
              <option value="DRAFT">Bản nháp</option>
              <option value="ENDED">Đã kết thúc</option>
              <option value="COMPLETED">Hoàn thành</option>
              <option value="CANCELLED">Hủy bỏ</option>
            </select>
          </div>

          <button
            type="button"
            className="btn btn-sm btn-secondary flex items-center gap-1.5"
            onClick={handleExportAttendees}
            disabled={exportingAttendees}
            title="Xuất danh sách người tham dự dưới dạng file Excel"
          >
            <Icon name="download" size="xs" ariaHidden />
            <span>{exportingAttendees ? 'Đang xuất...' : 'Xuất vé (Excel)'}</span>
          </button>

          <button
            type="button"
            className="btn btn-sm btn-secondary flex items-center gap-1.5"
            onClick={handleExportSales}
            disabled={exportingSales}
            title="Xuất báo cáo doanh thu tài chính dưới dạng file Excel"
          >
            <Icon name="receipt" size="xs" ariaHidden />
            <span>{exportingSales ? 'Đang xuất...' : 'Báo cáo thu (Excel)'}</span>
          </button>

          <button
            type="button"
            className="btn btn-sm btn-outline-danger flex items-center gap-1.5"
            onClick={() => setDeleteModalOpen(true)}
            title="Xóa sự kiện vĩnh viễn khỏi sàn"
          >
            <Icon name="trash" size="xs" ariaHidden />
            <span>Xóa sự kiện</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Overview & Information */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Left Column (2 Cols): Event Banner & Core Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Hero Banner Card */}
          <div className="card overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm rounded-xl">
            {coverImage ? (
              <div className="w-full h-64 md:h-80 bg-slate-900 relative overflow-hidden">
                <img
                  src={coverImage}
                  alt={event.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-6">
                  <div className="text-white space-y-1">
                    <span className="text-xs font-medium text-emerald-200">
                      {event.category || 'Sự kiện'}
                    </span>
                    <h2 className="text-xl md:text-2xl font-bold leading-tight drop-shadow-sm">
                      {event.title}
                    </h2>
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-full h-44 bg-gradient-to-r from-emerald-600 to-teal-700 flex flex-col justify-end p-6 text-white">
                <span className="text-xs font-medium text-emerald-200 mb-1">
                  {event.category || 'Sự kiện'}
                </span>
                <h2 className="text-2xl font-bold leading-tight">{event.title}</h2>
              </div>
            )}

            {/* Quick Fact Metadata Bar */}
            <div className="p-5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Icon name="calendar" size="sm" ariaHidden />
                </div>
                <div>
                  <div className="text-xs text-muted font-medium">Thời gian sự kiện</div>
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {formatRange(event)}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Icon name="map-pin" size="sm" ariaHidden />
                </div>
                <div>
                  <div className="text-xs text-muted font-medium">Địa điểm tổ chức</div>
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate max-w-xs" title={event.location || 'Online'}>
                    {event.location || 'Online / Trực tuyến'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4 KPI Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: 'ticket', iconCls: 'text-slate-400', label: 'Tổng vé phát hành', val: metrics.totalTickets.toLocaleString('vi-VN'), valCls: 'text-slate-900 dark:text-slate-100', sub: `${(event.ticket_tiers || []).length} hạng vé được tạo` },
              { icon: 'check-circle', iconCls: 'text-emerald-500', label: 'Vé đã bán', val: metrics.soldTickets.toLocaleString('vi-VN'), valCls: 'text-emerald-600 dark:text-emerald-400', sub: `Tỷ lệ lấp đầy: ${metrics.fillRate}%`, subCls: 'text-emerald-600 dark:text-emerald-400 font-semibold' },
              { icon: 'clock', iconCls: 'text-amber-500', label: 'Vé còn lại', val: metrics.remainingTickets.toLocaleString('vi-VN'), valCls: 'text-amber-600 dark:text-amber-400', sub: `Còn tồn ${100 - metrics.fillRate}% kho vé` },
              { icon: 'dollar', iconCls: 'text-blue-500', label: 'Doanh thu ước tính', val: money(metrics.totalRevenue), valCls: 'text-blue-600 dark:text-blue-400 text-lg truncate', sub: 'Thu từ vé đã bán', title: money(metrics.totalRevenue) },
            ].map((k) => (
              <div key={k.label} className="card p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
                <div className="text-xs text-muted font-medium mb-1 flex items-center gap-1.5">
                  <Icon name={k.icon} size="2xs" className={k.iconCls} ariaHidden />
                  <span>{k.label}</span>
                </div>
                <div className={`text-xl font-bold tabular-nums ${k.valCls}`} title={k.title}>{k.val}</div>
                <div className={`text-2xs mt-1 ${k.subCls || 'text-muted'}`}>{k.sub}</div>
              </div>
            ))}
          </div>

          {/* Ticket Tiers Inspection Table */}
          <div className="card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Icon name="ticket" size="sm" className="text-emerald-600" ariaHidden />
                <span>Bảng phân bổ hạng vé & Tồn kho</span>
              </h3>
              <span className="text-xs text-muted">
                {(event.ticket_tiers || []).length} hạng vé
              </span>
            </div>

            <div className="table-responsive">
              <table className="table w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 text-muted font-semibold">
                    <th className="py-2.5 px-4">Tên hạng vé</th>
                    <th className="py-2.5 px-4">Loại vé</th>
                    <th className="py-2.5 px-4 text-right">Đơn giá</th>
                    <th className="py-2.5 px-4 text-center">Tổng phát hành</th>
                    <th className="py-2.5 px-4 text-center">Đã bán</th>
                    <th className="py-2.5 px-4 text-center">Còn lại</th>
                    <th className="py-2.5 px-4 text-right">Doanh thu</th>
                    <th className="py-2.5 px-4 text-center">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(!event.ticket_tiers || event.ticket_tiers.length === 0) ? (
                    <tr>
                      <td colSpan="8" className="py-6 text-center text-muted">
                        Chưa có hạng vé nào được thiết lập cho sự kiện này.
                      </td>
                    </tr>
                  ) : (
                    event.ticket_tiers.map((tier) => {
                      const totalQty = Number(tier.total_quantity || tier.initial_quantity) || 0;
                      const remQty = Number(tier.remaining_quantity != null ? tier.remaining_quantity : totalQty);
                      const sldQty = Math.max(0, totalQty - remQty);
                      const prc = Number(tier.price) || 0;
                      const tierRev = sldQty * prc;
                      const isSoldOut = remQty <= 0 && totalQty > 0;

                      return (
                        <tr key={tier.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                          <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">
                            {tier.name || tier.title || 'Vé tiêu chuẩn'}
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-2xs font-mono text-muted">
                              {tier.type || tier.tier_type || 'STANDARD'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-medium text-slate-800 dark:text-slate-200">
                            {money(prc)}
                          </td>
                          <td className="py-3 px-4 text-center font-mono tabular-nums">
                            {totalQty.toLocaleString('vi-VN')}
                          </td>
                          <td className="py-3 px-4 text-center font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-semibold">
                            {sldQty.toLocaleString('vi-VN')}
                          </td>
                          <td className="py-3 px-4 text-center font-mono tabular-nums text-slate-700 dark:text-slate-300">
                            {remQty.toLocaleString('vi-VN')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-semibold text-blue-600 dark:text-blue-400">
                            {money(tierRev)}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {isSoldOut ? (
                              <span className="badge badge-danger text-2xs">Hết vé</span>
                            ) : (
                              <span className="badge badge-success text-2xs">Đang bán</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Event Content & Moderation */}
          <div className="card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-5">
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-2">
              <Icon name="file-text" size="sm" className="text-emerald-600" ariaHidden />
              <span>Nội dung giới thiệu sự kiện (Kiểm duyệt nội dung)</span>
            </h3>
            {event.description ? (
              <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line bg-slate-50 dark:bg-slate-800/40 p-4 rounded-lg border border-slate-100 dark:border-slate-800">
                {event.description}
              </div>
            ) : (
              <p className="text-muted text-sm italic">Ban tổ chức chưa cung cấp nội dung mô tả chi tiết.</p>
            )}
          </div>
        </div>

        {/* Right Column (1 Col): Organizer Card & System Metadata */}
        <div className="space-y-6">
          {/* Organizer Card */}
          <div className="card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-5">
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
              <Icon name="user" size="sm" className="text-emerald-600" ariaHidden />
              <span>Thông tin Ban tổ chức</span>
            </h3>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold text-base flex items-center justify-center shrink-0 border border-emerald-200 dark:border-emerald-800">
                {(event.organizer_name || 'DO').slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate" title={event.organizer_name || 'Ban tổ chức'}>
                  {event.organizer_name || `Organizer #${event.account_id || event.organizer_id || 1}`}
                </div>
                <div className="text-xs text-muted truncate" title={event.organizer_email || '—'}>
                  {event.organizer_email || 'Email chưa cập nhật'}
                </div>
                <div className="text-2xs text-muted mt-0.5">
                  ID Tài khoản BTC: #{event.account_id || event.organizer_id || '1'}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-muted">Vai trò:</span>
                <span className="text-2xs text-slate-700 dark:text-slate-300 font-medium">Ban tổ chức</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted">Trạng thái BTC:</span>
                <span className="badge badge-success text-2xs font-semibold">Hoạt động</span>
              </div>
            </div>
          </div>

          {/* Administrative Audit Info */}
          <div className="card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-5">
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-2">
              <Icon name="shield" size="sm" className="text-emerald-600" ariaHidden />
              <span>Thông số kỹ thuật & Kiểm toán</span>
            </h3>

            <div className="text-xs space-y-2.5">
              <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-muted">Mã ID sàn:</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">#{event.id}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-muted">Đường dẫn Slug:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300 truncate max-w-[150px]" title={event.slug || `event-${event.id}`}>
                  {event.slug || `event-${event.id}`}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-muted">Ngày khởi tạo:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">
                  {formatDate(event.created_at)}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-muted">Bắt đầu:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">
                  {formatDateTime(event.starts_at || event.start_date) || '—'}
                </span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-muted">Kết thúc:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">
                  {formatDateTime(event.ends_at || event.end_date) || '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Platform Policy Notice */}
          <div className="card bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-xl p-4 text-xs text-emerald-900 dark:text-emerald-200">
            <div className="flex items-center gap-2 font-semibold mb-1">
              <Icon name="shield" size="xs" className="text-emerald-600" ariaHidden />
              <span>Quy định giám sát sàn</span>
            </div>
            <p className="text-emerald-800/80 dark:text-emerald-300/80 leading-relaxed text-2xs">
              Trang kiểm duyệt này được phân quyền chuyên biệt cho Quản trị viên sàn (Admin). Mọi thao tác cập nhật trạng thái hoặc xóa sự kiện sẽ được lưu vết kiểm toán hệ thống.
            </p>
          </div>
        </div>
      </div>

      {/* Attendees Section: Registered Attendees Table */}
      <div className="card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden mb-8">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Icon name="users" size="sm" className="text-emerald-600" ariaHidden />
              <span>Danh sách người tham dự đã đăng ký</span>
            </h3>
            <span className="text-xs text-muted font-normal">
              ({attendees.length} người)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="search-input-wrapper relative w-full sm:w-64">
              <input
                type="text"
                className="input input-sm w-full text-xs pr-8"
                placeholder="Tìm tên, email, mã vé..."
                value={attendeeSearch}
                onChange={(e) => setAttendeeSearch(e.target.value)}
                aria-label="Tìm kiếm người tham dự"
              />
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <Icon name="search" size="xs" ariaHidden />
              </span>
            </div>

            <button
              type="button"
              className="btn btn-sm btn-secondary flex items-center gap-1 shrink-0"
              onClick={handleExportAttendees}
              disabled={exportingAttendees || attendees.length === 0}
              title="Xuất file Excel"
            >
              <Icon name="download" size="xs" ariaHidden />
              <span>Xuất Excel</span>
            </button>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 text-muted font-semibold">
                <th className="py-2.5 px-4 w-12 text-center">STT</th>
                <th className="py-2.5 px-4">Mã vé</th>
                <th className="py-2.5 px-4">Người tham dự</th>
                <th className="py-2.5 px-4">Email</th>
                <th className="py-2.5 px-4">Hạng vé</th>
                <th className="py-2.5 px-4 text-center">Trạng thái</th>
                <th className="py-2.5 px-4">Thời gian tạo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredAttendees.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-muted">
                    {attendees.length === 0
                      ? 'Chưa có người tham dự nào đăng ký vé cho sự kiện này.'
                      : 'Không tìm thấy người tham dự phù hợp với từ khóa tìm kiếm.'}
                  </td>
                </tr>
              ) : (
                filteredAttendees.slice(0, 50).map((att, idx) => {
                  const displayName = att.name || `${att.first_name || ''} ${att.last_name || ''}`.trim() || 'Khách vãng lai';
                  const code = att.ticket_code || att.barcode || att.short_id || `#${att.id}`;
                  const isCheckedIn = Boolean(att.checked_in_at);

                  return (
                    <tr key={att.id || idx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-4 text-center text-muted font-mono">{idx + 1}</td>
                      <td className="py-2.5 px-4 font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {code}
                      </td>
                      <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                        {displayName}
                      </td>
                      <td className="py-2.5 px-4 text-muted font-mono">{att.email || '—'}</td>
                      <td className="py-2.5 px-4">
                        <span className="text-xs text-slate-700 dark:text-slate-300">
                          {att.tier_name || 'Tiêu chuẩn'}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        {isCheckedIn ? (
                          <span className="badge badge-success text-2xs font-semibold">Đã check-in</span>
                        ) : (
                          <span className="badge badge-subtle text-2xs">Chưa check-in</span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-muted font-mono">
                        {formatDate(att.created_at)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Event Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteEvent}
        title="Xác nhận xóa sự kiện"
        message={`Bạn có chắc chắn muốn xóa sự kiện "${event.title}" (ID: #${event.id}) khỏi sàn giao dịch? Thao tác này sẽ xóa vĩnh viễn sự kiện và mọi dữ liệu liên quan.`}
        confirmText="Xác nhận xóa vĩnh viễn"
        cancelText="Hủy bỏ"
        isDanger
        loading={deleting}
      />
    </div>
  );
};

export default AdminEventDetailPage;
