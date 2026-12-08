import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { subscribeUserNotifications } from '../services/supabase';
import { formatRelativeTime } from '../utils/display';
import { Icon } from './ui/Icon';
import { EmptyStateIllustration } from './ui/EmptyStateIllustration';

// Helper for type-based visual styles & icons
const getNotifMeta = (type) => {
  const t = (type || '').toUpperCase();
  if (t === 'RESTOCK' || t === 'TICKET') {
    return {
      icon: 'ticket',
      cls: 'notif-type-ticket',
    };
  }
  if (t === 'REFUND') {
    return {
      icon: 'refund',
      cls: 'notif-type-refund',
    };
  }
  if (t === 'ANNOUNCEMENT' || t === 'BROADCAST') {
    return {
      icon: 'radio',
      cls: 'notif-type-announcement',
    };
  }
  return {
    icon: 'bell',
    cls: 'notif-type-default',
  };
};

// Clean title from emojis if present for neat aesthetic
const cleanNotifTitle = (title) => {
  if (!title) return 'Thông báo mới';
  return title.replace(/^[\p{Emoji}\p{Extended_Pictographic}\s]+/u, '').trim() || title;
};

export const NotificationBell = ({ className = '' }) => {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const dropdownRef = useRef(null);

  // Fetch notifications
  const loadNotifications = async () => {
    if (!isAuthenticated) return;
    try {
      setLoading(true);
      setError(null);
      const res = await api.notifications.list();
      const list = Array.isArray(res) ? res : res?.notifications || [];
      // Sort newest first
      const sorted = [...list].sort(
        (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
      );
      setNotifications(sorted);
    } catch (err) {
      setError(err.message || 'Không thể tải thông báo');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      return;
    }
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);
    const unsub = subscribeUserNotifications(user?.id, 'bell-notifications', (item) => {
      setNotifications((prev) => [item, ...prev]);
    });
    return () => {
      clearInterval(interval);
      unsub();
    };
  }, [isAuthenticated, user?.id]);

  // Click outside to close dropdown & Escape key handler
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showDropdown]);

  const handleMarkRead = async (notifId) => {
    try {
      await api.notifications.markRead(notifId);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notifId ? { ...n, is_read: true } : n))
      );
    } catch {}
  };

  const handleMarkAllRead = async () => {
    try {
      await api.notifications.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      toast.success('Đã đánh dấu tất cả thông báo là đã đọc', 'Hộp thư');
    } catch {}
  };

  const handleDeleteNotification = async (e, notifId) => {
    e.stopPropagation();
    try {
      await api.notifications.delete(notifId);
      setNotifications((prev) => prev.filter((n) => n.id !== notifId));
      toast.info('Đã xóa thông báo', 'Hộp thư');
    } catch {}
  };

  const handleClearAll = async () => {
    try {
      await api.notifications.clearAll();
      setNotifications([]);
      toast.info('Đã xóa toàn bộ thông báo trong hộp thư', 'Hộp thư');
    } catch {}
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  // Show the 5 most recent notifications in the popup dropdown
  const previewNotifications = notifications.slice(0, 5);

  if (!isAuthenticated) return null;

  return (
    <div className={`notif-bell-wrapper ${className}`} ref={dropdownRef}>
      <button
        type="button"
        className="notif-bell-btn"
        onClick={() => setShowDropdown((prev) => !prev)}
        title={t('nav.notifications', 'Thông báo hộp thư')}
        aria-label={t('nav.notifications', 'Thông báo hộp thư')}
        aria-expanded={showDropdown}
        aria-haspopup="dialog"
      >
        <Icon name="bell" size={18} ariaHidden />
        {unreadCount > 0 && (
          <span className="notif-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
        )}
      </button>

      {showDropdown && (
        <div className="notif-dropdown-menu" role="dialog" aria-label="Hộp thư thông báo">
          {/* Header */}
          <div className="notif-dropdown-header">
            <div className="notif-dropdown-title-group">
              <span className="notif-dropdown-title">
                {t('notifications.title', 'Thông báo')}
              </span>
              <span className="notif-dropdown-count-badge">
                {unreadCount > 0 ? `${unreadCount} mới` : `${notifications.length} tin`}
              </span>
            </div>
          </div>

          {/* Body: Strictly 3 Most Recent Items */}
          {error ? (
            <div className="notif-dropdown-empty text-center p-4">
              <p className="text-xs text-danger mb-2">{error}</p>
              <button type="button" className="btn btn-secondary btn-xs" onClick={loadNotifications}>
                Thử lại
              </button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="notif-dropdown-empty">
              <EmptyStateIllustration type="empty-notifications" size={88} />
              <p className="notif-empty-title">{t('nav.no_notifications', 'Chưa có thông báo mới nào')}</p>
              <p className="notif-empty-desc">Bạn sẽ nhận thông báo khi có vé mới, restock hoặc tin từ sàn.</p>
            </div>
          ) : (
            <div className="notif-preview-list">
              {previewNotifications.map((n) => {
                const meta = getNotifMeta(n.type);
                const displayTitle = cleanNotifTitle(n.title);
                return (
                  <div
                    key={n.id}
                    className={`notif-dropdown-item ${!n.is_read ? 'is-unread' : 'is-read'}`}
                    onClick={() => handleMarkRead(n.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleMarkRead(n.id);
                      }
                    }}
                  >
                    <div className={`notif-item-icon-box ${meta.cls}`}>
                      <Icon name={meta.icon} size={16} ariaHidden />
                    </div>

                    <div className="notif-item-body">
                      <div className="notif-item-top">
                        <span className="notif-item-title" title={displayTitle}>
                          {displayTitle}
                        </span>
                        <div className="notif-item-meta">
                          <span className="notif-item-time">{formatRelativeTime(n.created_at, true)}</span>
                          {!n.is_read && <span className="notif-unread-dot" aria-hidden="true" />}
                        </div>
                      </div>
                      <p className="notif-item-message">{n.message}</p>
                    </div>

                    <button
                      type="button"
                      className="notif-item-del-btn"
                      title="Xóa thông báo này"
                      aria-label="Xóa thông báo này"
                      onClick={(e) => handleDeleteNotification(e, n.id)}
                    >
                      <Icon name="x" size={13} ariaHidden />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Footer: View Full Notifications Page */}
          <div className="notif-dropdown-footer">
            <Link
              to="/notifications"
              className="notif-footer-btn"
              onClick={() => setShowDropdown(false)}
            >
              <span>Xem tất cả thông báo</span>
              {notifications.length > 0 && (
                <span className="notif-footer-badge">{notifications.length}</span>
              )}
              <Icon name="arrow-right" size={14} ariaHidden />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
