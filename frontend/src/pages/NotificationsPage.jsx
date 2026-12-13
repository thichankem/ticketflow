import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { subscribeUserNotifications } from '../services/supabase';
import { formatDateTime, formatRelativeTime, getNotifMeta } from '../utils/display';
import { RolePortalLayout } from '../components/common/RolePortalLayout';
import { SearchInput } from '../components/common/FormControls';
import { Icon } from '../components/ui/Icon';
import { VectorSpinner } from '../components/ui/VectorAnimation';
import { EmptyStateIllustration } from '../components/ui/EmptyStateIllustration';

export const NotificationsPage = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'unread' | 'read'
  const [searchQuery, setSearchQuery] = useState('');

  // Redirect to login if unauthenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login?redirect=/notifications');
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Load all notifications (UI-14: Explicit error state and feedback)
  const loadNotifications = async () => {
    if (!isAuthenticated) return;
    try {
      setLoading(true);
      setError(null);
      const res = await api.notifications.list();
      const list = Array.isArray(res) ? res : res?.notifications || [];
      const sorted = [...list].sort(
        (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
      );
      setNotifications(sorted);
    } catch (err) {
      console.warn('[NotificationsPage] Load error:', err.message);
      setError(err.message || 'Không thể kết nối đến máy chủ để tải thông báo.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    loadNotifications();
    return subscribeUserNotifications(user?.id, 'page-notifications', (item) => {
      setNotifications((prev) => [item, ...prev]);
    });
  }, [isAuthenticated, user?.id]);

  const flashAction = (msg, variant = 'success') => {
    if (variant === 'error') toast.error(msg, 'Hộp thư');
    else if (variant === 'info') toast.info(msg, 'Hộp thư thông báo');
    else toast.success(msg, 'Hộp thư thông báo');
  };

  // Actions with error handling and user feedback
  const handleToggleRead = async (notif) => {
    try {
      if (!notif.is_read) {
        await api.notifications.markRead(notif.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
        );
      }
    } catch (err) {
      flashAction(`Lỗi đánh dấu đã đọc: ${err.message}`, 'error');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.notifications.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      flashAction('Đã đánh dấu tất cả thông báo là đã đọc.');
    } catch (err) {
      flashAction(`Lỗi cập nhật thông báo: ${err.message}`, 'error');
    }
  };

  const handleDeleteNotification = async (notifId) => {
    try {
      await api.notifications.delete(notifId);
      setNotifications((prev) => prev.filter((n) => n.id !== notifId));
      flashAction('Đã xóa thông báo.', 'info');
    } catch (err) {
      flashAction(`Lỗi xóa thông báo: ${err.message}`, 'error');
    }
  };

  // Metrics
  const totalCount = notifications.length;
  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const readCount = totalCount - unreadCount;

  // Filtered List
  const filteredNotifications = useMemo(() => {
    let result = notifications;

    if (activeFilter === 'unread') {
      result = result.filter((n) => !n.is_read);
    } else if (activeFilter === 'read') {
      result = result.filter((n) => n.is_read);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (n) =>
          (n.title && n.title.toLowerCase().includes(q)) ||
          (n.message && n.message.toLowerCase().includes(q))
      );
    }

    return result;
  }, [notifications, activeFilter, searchQuery]);

  if (authLoading || (!user && isAuthenticated)) {
    return (
      <RolePortalLayout>
        <div className="page-suspense-fallback" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="spinner" />
        </div>
      </RolePortalLayout>
    );
  }

  return (
    <RolePortalLayout>
      <div className="notifications-page-shell">
        {/* Breadcrumb & Navigation */}
        <div className="notif-page-breadcrumb">
          <Link to="/" className="breadcrumb-link">Trang chủ</Link>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-current">Hộp Thư & Thông Báo</span>
        </div>

        {/* Hero Header */}
        <div className="notif-page-header">
          <div className="notif-header-content">
            <div className="notif-header-icon-wrap flex items-center justify-center" aria-hidden="true">
              <Icon name="bell" size={28} ariaHidden />
            </div>
            <div>
              <h1 className="notif-page-title">Hộp Thư & Trung Tâm Thông Báo</h1>
            </div>
          </div>

          <div className="notif-header-actions flex gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                className="btn btn-secondary btn-sm flex items-center gap-1.5"
                onClick={handleMarkAllRead}
              >
                <Icon name="check-check" size="xs" ariaHidden />
                <span>Đọc tất cả ({unreadCount})</span>
              </button>
            )}
          </div>
        </div>

        {/* Stats Row */}
        <div className="notif-stats-grid">
          <div className="card notif-stat-card">
            <span className="notif-stat-label">Tổng số thông báo</span>
            <strong className="notif-stat-value">{totalCount}</strong>
            <span className="notif-stat-hint">Tất cả thông báo đã nhận</span>
          </div>

          <div className="card notif-stat-card">
            <span className="notif-stat-label">Tin chưa đọc</span>
            <strong className="notif-stat-value text-primary">{unreadCount}</strong>
            <span className="notif-stat-hint">Cần xem hoặc xử lý</span>
          </div>

          <div className="card notif-stat-card">
            <span className="notif-stat-label">Đã đọc</span>
            <strong className="notif-stat-value text-muted">{readCount}</strong>
            <span className="notif-stat-hint">Lịch sử thông báo cũ</span>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="notif-controls-panel">
          <div className="notif-filter-tabs">
            {[
              ['all', `Tất Cả (${totalCount})`],
              ['unread', `Chưa Đọc (${unreadCount})`],
              ['read', `Đã Đọc (${readCount})`],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`notif-tab-btn ${activeFilter === key ? 'active' : ''}`}
                onClick={() => setActiveFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <SearchInput
            id="notif-search-input"
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Tìm kiếm theo tiêu đề hoặc nội dung..."
            ariaLabel="Tìm kiếm thông báo"
            wrapperClassName="notif-search-box flex items-center"
            inputClassName="notif-search-input"
            clearClassName="notif-search-clear flex items-center justify-center"
            iconClassName="notif-search-icon"
          />
        </div>

        {/* Error state (UI-14) */}
        {error && (
          <div className="alert alert-error mb-md flex justify-between items-center">
            <span>{error}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={loadNotifications}>
              Thử lại
            </button>
          </div>
        )}

        {/* Notifications List */}
        {loading ? (
          <div className="page-suspense-fallback" style={{ minHeight: '30vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <VectorSpinner size={36} />
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="card notif-empty-card text-center p-8">
            <EmptyStateIllustration type="empty-notifications" size={120} />
            <h2 className="notif-empty-title">
              {searchQuery.trim()
                ? 'Không tìm thấy thông báo phù hợp'
                : activeFilter === 'unread'
                ? 'Không có thông báo chưa đọc'
                : 'Hộp thư của bạn hiện đang trống'}
            </h2>
            <p className="notif-empty-desc">
              {searchQuery.trim()
                ? `Không có kết quả nào cho "${searchQuery}". Hãy thử tìm kiếm với từ khóa khác.`
                : 'Mọi thông báo về restock vé, xác nhận đơn hàng, thay đổi sự kiện và thông báo từ ban quản trị sẽ hiển thị tại đây.'}
            </p>
            {searchQuery && (
              <button
                type="button"
                className="btn btn-secondary btn-sm mt-3"
                onClick={() => setSearchQuery('')}
              >
                Xóa bộ lọc tìm kiếm
              </button>
            )}
          </div>
        ) : (
          <div className="notif-cards-list">
            {filteredNotifications.map((n) => (
              <article
                key={n.id}
                className={`card notif-card ${!n.is_read ? 'is-unread' : 'is-read'}`}
                onClick={() => handleToggleRead(n)}
              >
                <div className="notif-card-accent-bar" aria-hidden="true" />

                <div className="notif-card-main">
                  <div className="notif-card-header">
                    <div className="notif-card-meta">
                      <span className={`badge ${!n.is_read ? 'badge-primary' : 'badge-neutral'}`}>
                        {!n.is_read ? 'Mới • Chưa đọc' : 'Đã đọc'}
                      </span>
                      {n.type && (() => {
                        const meta = getNotifMeta(n.type);
                        return (
                          <span className="notif-card-type-tag flex items-center gap-1">
                            <Icon name={meta.icon} size="xs" ariaHidden />
                            <span>{meta.label}</span>
                          </span>
                        );
                      })()}
                      <span className="notif-card-timestamp flex items-center gap-1" title={formatDateTime(n.created_at) || ''}>
                        <Icon name="clock" size="xs" ariaHidden />
                        <span>{formatRelativeTime(n.created_at)}</span>
                      </span>
                    </div>

                    <div className="notif-card-actions" onClick={(e) => e.stopPropagation()}>
                      {!n.is_read && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-xs text-primary flex items-center gap-1"
                          onClick={() => handleToggleRead(n)}
                          title="Đánh dấu đã đọc"
                        >
                          <Icon name="check" size="xs" ariaHidden />
                          <span>Đã đọc</span>
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs text-muted hover:text-danger flex items-center gap-1"
                        onClick={() => handleDeleteNotification(n.id)}
                        title="Xóa thông báo"
                        aria-label="Xóa thông báo"
                      >
                        <Icon name="trash" size="xs" ariaHidden />
                        <span>Xóa</span>
                      </button>
                    </div>
                  </div>

                  <h2 className="notif-card-title">{n.title || 'Thông báo hệ thống'}</h2>
                  <p className="notif-card-message">{n.message}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </RolePortalLayout>
  );
};

export default NotificationsPage;
