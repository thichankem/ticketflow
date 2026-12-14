import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useNotify } from '../context/ToastContext';
import { EventAnalyticsDashboard } from '../components/EventAnalyticsDashboard';
import { EventForm } from '../components/events/EventForm';
import { OrganizerEventsTab } from '../components/organizer/OrganizerEventsTab';
import { OrganizerTiersTab } from '../components/organizer/OrganizerTiersTab';
import { OrganizerPromosTab } from '../components/organizer/OrganizerPromosTab';
import { OrganizerAttendeesTab } from '../components/organizer/OrganizerAttendeesTab';
import { OrganizerPostsTab } from '../components/organizer/OrganizerPostsTab';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { PageHeader } from '../components/common/PageHeader';
import { LoadingState, EmptyState } from '../components/common/SectionCard';
import { formatDate, eventCoverImage, SUPABASE_DEFAULT_EVENT_COVER, money } from '../utils/display';
import { Icon } from '../components/ui/Icon';

const DETAIL_SUB_TABS = [
  { key: 'overview', label: 'Tổng quan' },
  { key: 'tiers', label: 'Hạng vé' },
  { key: 'promos', label: 'Mã giảm giá' },
  { key: 'attendees', label: 'Người tham dự' },
  { key: 'news', label: 'Tin tức sự kiện' },
];

export const OrganizerPage = () => {
  const { isOrganizer } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const { id: routeEventId } = useParams();
  const notify = useNotify('Ban Tổ Chức');

  const isDetailView = Boolean(routeEventId);
  const [eventSubTab, setEventSubTab] = useState('overview');
  const [editingEvent, setEditingEvent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (location.state?.notice) {
      notify(location.state.notice);
      window.history.replaceState({}, document.title);
    }
  }, [location.state, notify]);

  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [errorEvents, setErrorEvents] = useState(null);
  const [singleEvent, setSingleEvent] = useState(null);
  const [loadingSingleEvent, setLoadingSingleEvent] = useState(false);

  const [eventTiers, setEventTiers] = useState([]);
  const [eventOrders, setEventOrders] = useState([]);
  const [eventAttendees, setEventAttendees] = useState([]);

  const loadOrganizerEvents = async () => {
    setLoadingEvents(true);
    setErrorEvents(null);
    try {
      const dashRes = await api.events.getOrganizerDashboard();
      setEvents(Array.isArray(dashRes) ? dashRes : dashRes?.events || []);
    } catch (err) {
      console.warn('Could not load organizer events:', err.message);
      setErrorEvents(err.message || 'Không thể tải danh sách sự kiện do bạn tổ chức.');
      setEvents([]);
    } finally {
      setLoadingEvents(false);
    }
  };

  useEffect(() => {
    if (isOrganizer) loadOrganizerEvents();
  }, [isOrganizer]);

  const selectedEvent = useMemo(() => {
    if (!routeEventId) return null;
    return events.find((e) => String(e.id) === String(routeEventId)) || singleEvent || null;
  }, [events, routeEventId, singleEvent]);

  useEffect(() => {
    if (routeEventId && !events.some((e) => String(e.id) === String(routeEventId))) {
      let active = true;
      setLoadingSingleEvent(true);
      api.events.getById(routeEventId)
        .then((res) => { if (active) setSingleEvent(res?.event || res || null); })
        .catch((err) => console.warn('Could not fetch single event:', err.message))
        .finally(() => { if (active) setLoadingSingleEvent(false); });
      return () => { active = false; };
    }
  }, [routeEventId, events]);

  const loadDashboardData = async (eventId) => {
    if (!eventId) return;
    try {
      const [tiersRes, ordersRes, attRes] = await Promise.allSettled([
        api.events.getTiers(eventId),
        api.events.getOrders(eventId),
        api.events.getAttendees(eventId),
      ]);
      if (tiersRes.status === 'fulfilled') setEventTiers(Array.isArray(tiersRes.value) ? tiersRes.value : tiersRes.value?.tiers || []);
      if (ordersRes.status === 'fulfilled') setEventOrders(Array.isArray(ordersRes.value) ? ordersRes.value : ordersRes.value?.orders || []);
      if (attRes.status === 'fulfilled') setEventAttendees(Array.isArray(attRes.value) ? attRes.value : attRes.value?.attendees || []);
    } catch (e) {
      console.warn('Dashboard data fetch error:', e);
    }
  };

  useEffect(() => {
    if (isDetailView && routeEventId) loadDashboardData(routeEventId);
  }, [isDetailView, routeEventId]);

  const handleSelectEvent = (id) => {
    navigate(`/organizer/events/${id}`);
    setEventSubTab('overview');
  };

  const handleSaveEvent = async (formData, id) => {
    if (!id) return;
    try {
      const res = await api.events.update(id, formData);
      notify(`Sự kiện "${formData.title}" đã được cập nhật thành công!`);
      setEvents((prev) => prev.map((it) => (it.id === id ? { ...it, ...formData, ...(res?.event || {}) } : it)));
      if (singleEvent && String(singleEvent.id) === String(id)) {
        setSingleEvent((prev) => ({ ...prev, ...formData, ...(res?.event || {}) }));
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
      notify(res?.message || `Đã hủy sự kiện "${title}". Các yêu cầu hoàn tiền đang được xếp hàng xử lý tự động.`, 'success');
      setEvents((prev) => prev.filter((e) => Number(e.id) !== Number(eventId)));
      if (String(routeEventId) === String(eventId)) navigate('/organizer');
    } catch (err) {
      notify(`Không thể xóa sự kiện: ${err.message}`, 'error');
    }
  };

  const studioStats = useMemo(() => ({
    totalEvents: events.length,
    liveEvents: events.filter((e) => ['LIVE', 'PUBLISHED'].includes(String(e.status || '').toUpperCase())).length,
    totalSold: events.reduce((sum, e) => sum + (Number(e.tickets_sold) || 0), 0),
    totalGross: events.reduce((sum, e) => sum + (Number(e.gross_revenue) || 0), 0),
  }), [events]);

  return (
    <section className="container py-md">
      {errorEvents && (
        <div className="alert alert-error mb-md flex justify-between items-center">
          <span>{errorEvents}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadOrganizerEvents}>
            Thử lại
          </button>
        </div>
      )}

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
        loadingSingleEvent && !selectedEvent ? (
          <LoadingState message="Đang tải..." />
        ) : !selectedEvent ? (
          <EmptyState
            title="Không tìm thấy sự kiện"
            action={
              <button type="button" className="btn btn-primary inline-flex items-center gap-1.5" onClick={() => navigate('/organizer')}>
                <Icon name="arrow-left" size="sm" ariaHidden />
                <span>Quay lại danh sách sự kiện</span>
              </button>
            }
          />
        ) : (
          <div className="stack">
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

            <div className="card p-md mb-md">
              <div className="flex justify-between items-center flex-wrap gap-md">
                <div className="flex items-center gap-md">
                  {selectedEvent.cover || selectedEvent.banner ? (
                    <img
                      src={eventCoverImage(selectedEvent)}
                      alt={selectedEvent.title}
                      style={{ width: '72px', height: '72px', objectFit: 'cover', borderRadius: '8px' }}
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = SUPABASE_DEFAULT_EVENT_COVER; }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '72px', height: '72px', borderRadius: '8px',
                        background: 'var(--bg-muted, #f1f5f9)', display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                        fontWeight: 600, color: 'var(--text-muted, #64748b)',
                      }}
                    >
                      {selectedEvent.category || 'Event'}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-xs flex-wrap mb-xs">
                      <span className="badge badge-primary text-xs">{selectedEvent.category || 'Sự kiện'}</span>
                      <StatusBadge status={selectedEvent.status || 'DRAFT'} />
                    </div>
                    <h1 className="text-xl font-bold m-0 text-main">{selectedEvent.title}</h1>
                    <p className="text-xs muted m-0 mt-xs flex items-center gap-md flex-wrap">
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
                    onClick={() => setEditingEvent(selectedEvent)}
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
                    className="btn btn-secondary btn-sm flex items-center gap-1.5"
                    title="Xem trang công khai của sự kiện trên sàn (giao diện khách tham dự)"
                  >
                    <Icon name="external-link" size="xs" ariaHidden />
                    <span>Xem trang công khai</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="tabs-nav mb-lg border-b overflow-x-auto whitespace-nowrap" style={{ scrollbarWidth: 'thin' }}>
              {DETAIL_SUB_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className={`tab-btn ${eventSubTab === tab.key ? 'active' : ''}`}
                  onClick={() => setEventSubTab(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {eventSubTab === 'overview' && (
              <EventAnalyticsDashboard
                event={selectedEvent}
                tiers={eventTiers}
                orders={eventOrders}
                attendees={eventAttendees}
                onRefresh={() => loadDashboardData(selectedEvent.id)}
              />
            )}
            {eventSubTab === 'tiers' && (
              <OrganizerTiersTab selectedEventId={String(selectedEvent.id)} hideEventSelector notify={notify} />
            )}
            {eventSubTab === 'promos' && (
              <OrganizerPromosTab selectedEventId={String(selectedEvent.id)} hideEventSelector notify={notify} />
            )}
            {eventSubTab === 'attendees' && (
              <OrganizerAttendeesTab selectedEventId={String(selectedEvent.id)} hideEventSelector notify={notify} />
            )}
            {eventSubTab === 'news' && (
              <OrganizerPostsTab selectedEventId={String(selectedEvent.id)} notify={notify} />
            )}
          </div>
        )
      ) : (
        <div className="stack">
          <PageHeader
            icon="studio"
            title={t('organizer.title', 'Studio Ban Tổ Chức')}
            actions={
              <button
                type="button"
                className="btn btn-primary flex items-center gap-1.5 font-semibold"
                onClick={() => navigate('/organizer/events/new')}
              >
                <Icon name="plus" size="sm" ariaHidden />
                <span>Tạo sự kiện mới</span>
              </button>
            }
          />

          <div className="organizer-kpi-strip mb-lg" aria-label="Thống kê nhanh Studio">
            <div className="organizer-kpi-card">
              <span className="organizer-kpi-label">Sự kiện đang quản lý</span>
              <strong className="organizer-kpi-value">{studioStats.totalEvents}</strong>
            </div>
            <div className="organizer-kpi-card">
              <span className="organizer-kpi-label">Đang mở bán</span>
              <strong className="organizer-kpi-value text-primary">{studioStats.liveEvents}</strong>
            </div>
            <div className="organizer-kpi-card">
              <span className="organizer-kpi-label">Tổng vé đã bán</span>
              <strong className="organizer-kpi-value tabular-nums">{studioStats.totalSold.toLocaleString('vi-VN')}</strong>
            </div>
            <div className="organizer-kpi-card">
              <span className="organizer-kpi-label">Tổng doanh thu gộp</span>
              <strong className="organizer-kpi-value tabular-nums">{money(studioStats.totalGross, 'VND')}</strong>
            </div>
          </div>

          <OrganizerEventsTab events={events} loading={loadingEvents} onSelectEvent={handleSelectEvent} />
        </div>
      )}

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
          message="Xóa sự kiện sẽ hoàn tiền 100% cho người mua và hủy toàn bộ vé. Thao tác này không thể hoàn tác."
          isDanger
          confirmText="Xác nhận xóa & Hoàn tiền"
        />
      )}
    </section>
  );
};

export default OrganizerPage;
