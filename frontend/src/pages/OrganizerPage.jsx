import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { EventAnalyticsDashboard } from '../components/EventAnalyticsDashboard';
import { EventForm } from '../components/events/EventForm';
import { OrganizerEventsTab } from '../components/organizer/OrganizerEventsTab';
import { OrganizerTiersTab } from '../components/organizer/OrganizerTiersTab';
import { OrganizerPromosTab } from '../components/organizer/OrganizerPromosTab';
import { OrganizerAttendeesTab } from '../components/organizer/OrganizerAttendeesTab';
import { OrganizerPostsTab } from '../components/organizer/OrganizerPostsTab';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { formatDate, eventCoverImage, SUPABASE_DEFAULT_EVENT_COVER, money } from '../utils/display';
import { Icon } from '../components/ui/Icon';

export const OrganizerPage = () => {
  const { user, isOrganizer } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const { id: routeEventId } = useParams();

  // If routeEventId exists, we are in the Event Details view
  const isDetailView = Boolean(routeEventId);

  // SubTab for Event Details view: 'overview' | 'tiers' | 'promos' | 'attendees' | 'news'
  const [eventSubTab, setEventSubTab] = useState('overview');

  // Edit event mode
  const [editingEvent, setEditingEvent] = useState(null);

  // Delete event confirmation state (Chỉ mở trong chi tiết sự kiện)
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Global notice toast
  const [notice, setNotice] = useState(null);
  const toast = useToast();
  const notify = (msg, type = 'success', title = 'Ban Tổ Chức') => {
    setNotice({ message: msg, type });
    setTimeout(() => setNotice(null), 2500);
    if (type === 'error') {
      toast.error(msg, title);
    } else if (type === 'warning') {
      toast.warning(msg, title);
    } else {
      toast.success(msg, title);
    }
  };

  // Check flash messages from navigation
  useEffect(() => {
    if (location.state?.notice) {
      notify(location.state.notice);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  // Events list & Selection
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [errorEvents, setErrorEvents] = useState(null);
  const [singleEvent, setSingleEvent] = useState(null);
  const [loadingSingleEvent, setLoadingSingleEvent] = useState(false);

  // Dashboard metrics data for selected event
  const [eventTiers, setEventTiers] = useState([]);
  const [eventOrders, setEventOrders] = useState([]);
  const [eventAttendees, setEventAttendees] = useState([]);
  const [loadingDashboard, setLoadingDashboard] = useState(false);

  // Load organizer events (fail closed without falling back to public events)
  const loadOrganizerEvents = async () => {
    setLoadingEvents(true);
    setErrorEvents(null);
    try {
      const dashRes = await api.events.getOrganizerDashboard();
      const data = Array.isArray(dashRes) ? dashRes : dashRes?.events || [];
      setEvents(data);
    } catch (err) {
      console.warn('Could not load organizer events:', err.message);
      setErrorEvents(err.message || 'Không thể tải danh sách sự kiện do bạn tổ chức.');
      setEvents([]);
    } finally {
      setLoadingEvents(false);
    }
  };

  useEffect(() => {
    if (isOrganizer) {
      loadOrganizerEvents();
    }
  }, [isOrganizer]);

  // Active selected event object helper
  const selectedEvent = useMemo(() => {
    if (!routeEventId) return null;
    return events.find((e) => String(e.id) === String(routeEventId)) || singleEvent || null;
  }, [events, routeEventId, singleEvent]);

  // If routeEventId is present in URL but not yet in events list, fetch directly
  useEffect(() => {
    if (routeEventId && !events.some((e) => String(e.id) === String(routeEventId))) {
      let active = true;
      setLoadingSingleEvent(true);
      api.events.getById(routeEventId)
        .then((res) => {
          if (active) {
            setSingleEvent(res?.event || res || null);
          }
        })
        .catch((err) => {
          console.warn('Could not fetch single event:', err.message);
        })
        .finally(() => {
          if (active) setLoadingSingleEvent(false);
        });
      return () => { active = false; };
    }
  }, [routeEventId, events]);

  // Load dashboard metrics for selected event
  const loadDashboardData = async (eventId) => {
    if (!eventId) return;
    setLoadingDashboard(true);
    try {
      const [tiersRes, ordersRes, attRes] = await Promise.allSettled([
        api.events.getTiers(eventId),
        api.events.getOrders(eventId),
        api.events.getAttendees(eventId),
      ]);
      if (tiersRes.status === 'fulfilled') {
        const val = tiersRes.value;
        setEventTiers(Array.isArray(val) ? val : val?.tiers || []);
      }
      if (ordersRes.status === 'fulfilled') {
        const val = ordersRes.value;
        setEventOrders(Array.isArray(val) ? val : val?.orders || []);
      }
      if (attRes.status === 'fulfilled') {
        const val = attRes.value;
        setEventAttendees(Array.isArray(val) ? val : val?.attendees || []);
      }
    } catch (e) {
      console.warn('Dashboard data fetch error:', e);
    } finally {
      setLoadingDashboard(false);
    }
  };

  useEffect(() => {
    if (isDetailView && routeEventId) {
      loadDashboardData(routeEventId);
    }
  }, [isDetailView, routeEventId]);

  const handleSelectEvent = (id) => {
    navigate(`/organizer/events/${id}`);
    setEventSubTab('overview');
  };

  const handleStartEditEvent = (ev) => {
    setEditingEvent(ev);
  };

  const handleSaveEvent = async (formData, id) => {
    try {
      if (id) {
        const res = await api.events.update(id, formData);
        notify(`Sự kiện "${formData.title}" đã được cập nhật thành công!`);
        setEvents((prev) =>
          prev.map((it) => (it.id === id ? { ...it, ...formData, ...(res?.event || {}) } : it))
        );
        if (singleEvent && String(singleEvent.id) === String(id)) {
          setSingleEvent((prev) => ({ ...prev, ...formData, ...(res?.event || {}) }));
        }
      } else {
        const res = await api.events.create(formData);
        const created = res?.event;
        if (!created || !created.id) {
          throw new Error('Hệ thống không nhận được thông tin sự kiện được tạo.');
        }
        notify(`Sự kiện "${created.title}" đã được xuất bản!`);
        setEvents((prev) => [created, ...prev]);
        navigate(`/organizer/events/${created.id}`);
      }
      setEditingEvent(null);
    } catch (err) {
      notify(`Lỗi lưu sự kiện: ${err.message}`, 'error');
      throw err;
    }
  };

  const handleDeleteEvent = async (eventId, title) => {
    try {
      const res = await api.events.delete(eventId);
      notify(
        res?.message || `Đã hủy sự kiện "${title}". Các yêu cầu hoàn tiền đang được xếp hàng xử lý tự động.`,
        'success'
      );
      setEvents((prev) => prev.filter((e) => Number(e.id) !== Number(eventId)));
      if (String(routeEventId) === String(eventId)) {
        navigate('/organizer');
      }
    } catch (err) {
      notify(`Không thể xóa sự kiện: ${err.message}`, 'error');
    }
  };

  return (
    <section className="container py-md">
      {/* Global Notice Toast */}
      {notice && (
        <div className={`alert alert-${notice.type} mb-md flex justify-between items-center`}>
          <span>{notice.message}</span>
          <button
            type="button"
            className="btn-close flex items-center justify-center"
            onClick={() => setNotice(null)}
            aria-label="Đóng thông báo"
          >
            <Icon name="x" size="xs" ariaHidden />
          </button>
        </div>
      )}

      {/* Error state for organizer events loading */}
      {errorEvents && (
        <div className="alert alert-error mb-md flex justify-between items-center">
          <span>{errorEvents}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadOrganizerEvents}>
            Thử lại
          </button>
        </div>
      )}

      {/* VIEW 1: EDIT EVENT FORM */}
      {editingEvent ? (
        <div className="card p-lg">
          <div className="flex justify-between items-center mb-md pb-xs border-b">
            <h2 className="panel-title m-0">
              {editingEvent.id ? `Chỉnh sửa: ${editingEvent.title}` : 'Tạo sự kiện mới'}
            </h2>
            <button
              type="button"
              className="btn btn-secondary btn-sm flex items-center gap-1"
              onClick={() => setEditingEvent(null)}
            >
              <Icon name="chevron-left" size="xs" ariaHidden />
              <span>Quay lại</span>
            </button>
          </div>
          <EventForm
            initialData={editingEvent}
            eventId={editingEvent?.id}
            onSave={handleSaveEvent}
            onCancel={() => setEditingEvent(null)}
          />
        </div>
      ) : isDetailView ? (
        /* VIEW 2: EVENT DETAILS VIEW (Chi tiết sự kiện & các tab quản lý sự kiện) */
        loadingSingleEvent && !selectedEvent ? (
          <div className="card loading-state p-xl text-center text-muted">
            Đang tải thông tin chi tiết sự kiện...
          </div>
        ) : !selectedEvent ? (
          <div className="card empty-state p-xl text-center">
            <h3>Không tìm thấy sự kiện</h3>
            <p className="muted mb-md">
              Sự kiện có thể đã bị xóa hoặc bạn không có quyền truy cập sự kiện này.
            </p>
            <button
              type="button"
              className="btn btn-primary inline-flex items-center gap-1.5"
              onClick={() => navigate('/organizer')}
            >
              <Icon name="arrow-left" size="sm" ariaHidden />
              <span>Quay lại danh sách sự kiện</span>
            </button>
          </div>
        ) : (
          <div className="stack">
            {/* Breadcrumb / Top Bar */}
            <div className="flex justify-between items-center mb-sm flex-wrap gap-sm">
              <button
                type="button"
                className="btn btn-secondary btn-sm inline-flex items-center gap-1.5"
                onClick={() => navigate('/organizer')}
              >
                <Icon name="chevron-left" size="xs" ariaHidden />
                <span>Quay lại danh sách sự kiện</span>
              </button>
            </div>

            {/* Event Header Banner Card */}
            <div className="card p-md mb-md">
              <div className="flex justify-between items-center flex-wrap gap-md">
                <div className="flex items-center gap-md">
                  {selectedEvent.cover || selectedEvent.banner ? (
                    <img
                      src={eventCoverImage(selectedEvent)}
                      alt={selectedEvent.title}
                      style={{
                        width: '72px',
                        height: '72px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                      }}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = SUPABASE_DEFAULT_EVENT_COVER;
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '72px',
                        height: '72px',
                        borderRadius: '8px',
                        background: 'var(--bg-muted, #f1f5f9)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 600,
                        color: 'var(--text-muted, #64748b)',
                      }}
                    >
                      {selectedEvent.category || 'Event'}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-xs flex-wrap mb-1">
                      <span className="badge badge-primary text-xs">{selectedEvent.category || 'Sự kiện'}</span>
                      <StatusBadge status={selectedEvent.status || 'DRAFT'} />
                    </div>
                    <h1 className="text-xl font-bold m-0 text-foreground">{selectedEvent.title}</h1>
                    <p className="text-xs muted m-0 mt-1 flex items-center gap-md flex-wrap">
                      <span className="inline-flex items-center gap-1">
                        <Icon name="calendar" size="xs" ariaHidden />
                        <span>{formatDate(selectedEvent.start_date || selectedEvent.starts_at)}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Icon name="location" size="xs" ariaHidden />
                        <span>{selectedEvent.location || 'Online / TBA'}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Icon name="ticket" size="xs" ariaHidden />
                        <span>Đã bán {selectedEvent.tickets_sold || 0} vé</span>
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-xs flex-wrap">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm flex items-center gap-1.5"
                    onClick={() => handleStartEditEvent(selectedEvent)}
                    title="Chỉnh sửa thông tin sự kiện"
                  >
                    <Icon name="edit" size="xs" ariaHidden />
                    <span>Chỉnh sửa sự kiện</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm flex items-center gap-1.5"
                    onClick={() => setDeleteTarget(selectedEvent)}
                    title="Xóa sự kiện này và hoàn tiền cho người mua"
                  >
                    <Icon name="trash" size="xs" ariaHidden />
                    <span>Xóa sự kiện</span>
                  </button>
                  <a
                    href={`/events/${selectedEvent.slug || selectedEvent.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm flex items-center gap-1.5"
                    title="Xem trang công khai của sự kiện trên sàn (giao diện khách tham dự)"
                  >
                    <Icon name="external-link" size="xs" ariaHidden />
                    <span>Xem trang công khai</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Event Specific Sub-Tabs (Chỉ xuất hiện khi vào Chi Tiết Sự Kiện) */}
            <div
              className="tabs-nav mb-lg border-b overflow-x-auto whitespace-nowrap"
              style={{ scrollbarWidth: 'thin' }}
            >
              <button
                type="button"
                className={`tab-btn ${eventSubTab === 'overview' ? 'active' : ''}`}
                onClick={() => setEventSubTab('overview')}
              >
                Tổng quan
              </button>
              <button
                type="button"
                className={`tab-btn ${eventSubTab === 'tiers' ? 'active' : ''}`}
                onClick={() => setEventSubTab('tiers')}
              >
                Hạng vé
              </button>
              <button
                type="button"
                className={`tab-btn ${eventSubTab === 'promos' ? 'active' : ''}`}
                onClick={() => setEventSubTab('promos')}
              >
                Mã giảm giá
              </button>
              <button
                type="button"
                className={`tab-btn ${eventSubTab === 'attendees' ? 'active' : ''}`}
                onClick={() => setEventSubTab('attendees')}
              >
                Người tham dự
              </button>
              <button
                type="button"
                className={`tab-btn ${eventSubTab === 'news' ? 'active' : ''}`}
                onClick={() => setEventSubTab('news')}
              >
                Tin tức sự kiện
              </button>
            </div>

            {/* Sub-Tab Contents */}
            {eventSubTab === 'overview' && (
              <EventAnalyticsDashboard
                eventId={selectedEvent.id}
                event={selectedEvent}
                tiers={eventTiers}
                orders={eventOrders}
                attendees={eventAttendees}
                loading={loadingDashboard}
                onRefresh={() => loadDashboardData(selectedEvent.id)}
                onEdit={() => handleStartEditEvent(selectedEvent)}
              />
            )}

            {eventSubTab === 'tiers' && (
              <OrganizerTiersTab
                selectedEventId={String(selectedEvent.id)}
                hideEventSelector={true}
                notify={notify}
              />
            )}

            {eventSubTab === 'promos' && (
              <OrganizerPromosTab
                selectedEventId={String(selectedEvent.id)}
                hideEventSelector={true}
                notify={notify}
              />
            )}

            {eventSubTab === 'attendees' && (
              <OrganizerAttendeesTab
                selectedEventId={String(selectedEvent.id)}
                hideEventSelector={true}
                notify={notify}
              />
            )}

            {eventSubTab === 'news' && (
              <OrganizerPostsTab
                selectedEventId={String(selectedEvent.id)}
                notify={notify}
              />
            )}
          </div>
        )
      ) : (
        /* VIEW 3: MAIN ORGANIZER STUDIO (Danh sách sự kiện & Quản lý bài đăng) */
        <div className="stack">
          {/* Organizer Studio Header */}
          <div className="flex justify-between items-center mb-md flex-wrap gap-sm">
            <div>
              <h1 className="text-2xl font-bold m-0 flex items-center gap-xs">
                <Icon name="studio" size="lg" ariaHidden className="text-primary mr-1" />
                <span>{t('organizer.title', 'Studio Ban Tổ Chức')}</span>
              </h1>
              <p className="text-sm muted m-0 mt-1">
                Quản lý sự kiện, hạng vé, doanh thu và bản tin thông báo gửi tới khán giả.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                className="btn btn-primary flex items-center gap-1.5 font-semibold"
                onClick={() => navigate('/organizer/events/new')}
              >
                <Icon name="plus" size="sm" ariaHidden />
                <span>Tạo sự kiện mới</span>
              </button>
            </div>
          </div>

          {/* Studio KPI Summary Strip */}
          {(() => {
            const totalEvents = events.length;
            const liveEvents = events.filter((e) => ['LIVE', 'PUBLISHED'].includes(String(e.status || '').toUpperCase())).length;
            const totalSold = events.reduce((sum, e) => sum + (Number(e.tickets_sold) || 0), 0);
            const totalGross = events.reduce((sum, e) => sum + (Number(e.gross_revenue) || 0), 0);
            return (
              <div className="organizer-kpi-strip mb-lg" aria-label="Thống kê nhanh Studio">
                <div className="organizer-kpi-card">
                  <span className="organizer-kpi-label">Sự kiện đang quản lý</span>
                  <strong className="organizer-kpi-value">{totalEvents}</strong>
                </div>
                <div className="organizer-kpi-card">
                  <span className="organizer-kpi-label">Đang mở bán</span>
                  <strong className="organizer-kpi-value text-primary">{liveEvents}</strong>
                </div>
                <div className="organizer-kpi-card">
                  <span className="organizer-kpi-label">Tổng vé đã bán</span>
                  <strong className="organizer-kpi-value">{totalSold.toLocaleString('vi-VN')}</strong>
                </div>
                <div className="organizer-kpi-card">
                  <span className="organizer-kpi-label">Tổng doanh thu gộp</span>
                  <strong className="organizer-kpi-value">{money(totalGross, 'VND')}</strong>
                </div>
              </div>
            );
          })()}

          {/* Events List Workspace */}
          <OrganizerEventsTab
            events={events}
            loading={loadingEvents}
            onSelectEvent={handleSelectEvent}
          />
        </div>
      )}

      {/* Delete Event Confirmation Modal (Chỉ xuất hiện khi vào Chi Tiết Sự Kiện) */}
      {deleteTarget && (
        <ConfirmModal
          isOpen={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={async () => {
            const target = deleteTarget;
            setDeleteTarget(null);
            await handleDeleteEvent(target.id, target.title);
          }}
          title={`Xác nhận xóa sự kiện: "${deleteTarget.title}"`}
          message="CẢNH BÁO: Xóa sự kiện sẽ tự động kích hoạt HOÀN TIỀN 100% cho toàn bộ người mua vé và hủy toàn bộ vé đã phát hành. Thao tác này là vĩnh viễn và không thể khôi phục."
          isDanger={true}
          confirmText="Xác nhận xóa & Hoàn tiền"
        />
      )}
    </section>
  );
};

export default OrganizerPage;
