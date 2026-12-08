import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { AdminAnalyticsDashboard } from '../components/AdminAnalyticsDashboard';
import { AdminUsersTab } from '../components/admin/AdminUsersTab';
import { AdminEventsTab } from '../components/admin/AdminEventsTab';
import { AdminOrdersTab } from '../components/admin/AdminOrdersTab';
import { AdminAnnouncementsTab } from '../components/admin/AdminAnnouncementsTab';
import { AdminReportsTab } from '../components/admin/AdminReportsTab';
import { Icon } from '../components/ui/Icon';

export const AdminPage = () => {
  const { user: currentUser } = useAuth();
  const { t } = useLanguage();

  // Active tab: 'overview' | 'users' | 'events' | 'orders' | 'announcements' | 'reports'
  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromUrl = searchParams.get('tab');
  const validTabs = useMemo(() => ['overview', 'users', 'events', 'orders', 'announcements', 'reports'], []);
  const [activeTab, setActiveTab] = useState(
    validTabs.includes(tabFromUrl) ? tabFromUrl : 'overview'
  );

  useEffect(() => {
    if (tabFromUrl && validTabs.includes(tabFromUrl) && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
    }
  }, [tabFromUrl, validTabs, activeTab]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  // Shared platform data
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [orders, setOrders] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabErrors, setTabErrors] = useState({});

  // Toast feedback notice
  const [notice, setNotice] = useState(null);
  const toast = useToast();
  const notify = (msg, type = 'success', title = 'Quản trị hệ thống') => {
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

  const [lastSyncTime, setLastSyncTime] = useState(new Date());

  // UI-15: Individual error tracking for each API endpoint
  const resourceConfigs = {
    overview: {
      fetch: () => api.admin.getStats(),
      apply: (v) => setStats(v?.stats || v),
      errMsg: 'Không thể tải số liệu thống kê tổng quan',
    },
    users: {
      fetch: () => api.admin.getUsers(),
      apply: (v) => setUsers(Array.isArray(v) ? v : v?.users || []),
      errMsg: 'Không thể tải danh sách người dùng',
    },
    events: {
      fetch: () => api.admin.getEvents(),
      apply: (v) => {
        const raw = Array.isArray(v) ? v : v?.events || [];
        // Admin does not view DRAFT events (DRAFT belongs exclusively to Organizer)
        setEvents(raw.filter((ev) => (ev.status || '').toUpperCase() !== 'DRAFT'));
      },
      errMsg: 'Không thể tải danh sách sự kiện',
    },
    orders: {
      fetch: () => api.admin.getOrders(),
      apply: (v) => setOrders(Array.isArray(v) ? v : v?.orders || []),
      errMsg: 'Không thể tải danh sách đơn hàng',
    },
    announcements: {
      fetch: () => api.admin.getAnnouncements(),
      apply: (v) => setAnnouncements(Array.isArray(v) ? v : v?.announcements || []),
      errMsg: 'Không thể tải thông báo sàn',
    },
    reports: {
      fetch: () => api.admin.getReports(),
      apply: (v) => setReports(Array.isArray(v) ? v : v?.reports || []),
      errMsg: 'Không thể tải báo cáo vi phạm',
    },
  };

  const loadData = async () => {
    setLoading(true);
    const newErrors = {};
    const keys = Object.keys(resourceConfigs);
    try {
      const results = await Promise.allSettled(keys.map((k) => resourceConfigs[k].fetch()));
      results.forEach((res, idx) => {
        const key = keys[idx];
        if (res.status === 'fulfilled') resourceConfigs[key].apply(res.value);
        else newErrors[key] = res.reason?.message || resourceConfigs[key].errMsg;
      });
      setTabErrors(newErrors);
      setLastSyncTime(new Date());
      const failedCount = Object.keys(newErrors).length;
      if (failedCount > 0) {
        notify(`Có ${failedCount} nguồn dữ liệu tải không thành công. Bạn có thể nhấn thử lại.`, 'warning');
      }
    } catch (err) {
      console.warn('Error loading admin platform data:', err.message);
    } finally {
      setLoading(false);
    }
  };

  // Isolated tab retry to avoid reloading all 5 endpoints when one tab fails (V12-18)
  const retryTab = async (tab) => {
    const target = tab || activeTab;
    const cfg = resourceConfigs[target];
    if (!cfg) return;
    try {
      cfg.apply(await cfg.fetch());
      setTabErrors((prev) => {
        const next = { ...prev };
        delete next[target];
        return next;
      });
    } catch (err) {
      setTabErrors((prev) => ({
        ...prev,
        [target]: err.message || `Không thể tải dữ liệu cho thẻ ${target}`,
      }));
    }
  };

  const handleUpdateReport = async (id, data) => {
    const res = await api.admin.updateReport(id, data);
    const updated = res?.report;
    if (updated) {
      setReports((prev) => prev.map((it) => (it.id === id ? { ...it, ...updated } : it)));
    } else {
      await loadData();
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <section className="container py-md">
      {/* Notice Alert */}
      {notice && (
        <div className={`alert alert-${notice.type === 'error' ? 'error' : notice.type === 'warning' ? 'warning' : 'success'} mb-md flex justify-between items-center`}>
          <div className="flex items-center gap-2">
            <Icon name={notice.type === 'error' ? 'alert-triangle' : notice.type === 'warning' ? 'alert-circle' : 'check-circle'} size="sm" ariaHidden />
            <span className="font-medium text-sm">{notice.message}</span>
          </div>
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

      {/* Standard TicketFlow Page Header */}
      <div className="flex justify-between items-center mb-md flex-wrap gap-sm">
        <div>
          <h1 className="text-2xl font-bold m-0 flex items-center gap-xs">
            <Icon name="shield" size="lg" ariaHidden className="text-primary mr-1" />
            <span>{t('admin.title', 'Bảng Điều Hành Quản Trị Sàn')}</span>
          </h1>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm flex items-center gap-1.5"
          onClick={loadData}
          disabled={loading}
          title="Tải lại dữ liệu"
        >
          <Icon name="refresh" size="xs" className={loading ? 'animate-spin' : ''} ariaHidden />
          <span>{loading ? 'Đang đồng bộ...' : 'Tải lại dữ liệu'}</span>
        </button>
      </div>

      {/* Standard Tab Navigation */}
      <div className="tabs-nav mb-lg border-b overflow-x-auto whitespace-nowrap" role="tablist" aria-label="Khu vực quản trị sàn">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'overview'}
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => handleTabChange('overview')}
        >
          <Icon name="chart" size="xs" ariaHidden />
          <span>{t('admin.tab_overview', 'Tổng quan')}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'users'}
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => handleTabChange('users')}
        >
          <Icon name="user" size="xs" ariaHidden />
          <span>{t('admin.tab_users', 'Người dùng')}</span>
          <span className="tab-count">{users.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'events'}
          className={`tab-btn ${activeTab === 'events' ? 'active' : ''}`}
          onClick={() => handleTabChange('events')}
        >
          <Icon name="calendar" size="xs" ariaHidden />
          <span>{t('admin.tab_events', 'Sự kiện')}</span>
          <span className="tab-count">{events.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'orders'}
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => handleTabChange('orders')}
        >
          <Icon name="receipt" size="xs" ariaHidden />
          <span>{t('admin.tab_orders', 'Lịch sử')}</span>
          <span className="tab-count">{orders.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'announcements'}
          className={`tab-btn ${activeTab === 'announcements' ? 'active' : ''}`}
          onClick={() => handleTabChange('announcements')}
        >
          <Icon name="bell" size="xs" ariaHidden />
          <span>{t('admin.tab_announcements', 'Thông báo toàn sàn')}</span>
          <span className="tab-count">{announcements.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'reports'}
          className={`tab-btn ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => handleTabChange('reports')}
        >
          <Icon name="shield" size="xs" ariaHidden />
          <span>{t('admin.tab_reports', 'Báo cáo vi phạm')}</span>
          <span className="tab-count">
            {reports.filter((r) => r.status === 'PENDING').length > 0
              ? reports.filter((r) => r.status === 'PENDING').length
              : reports.length}
          </span>
        </button>
      </div>

      {/* Tab-specific error alert if any resource failed (UI-15 & V12-18) */}
      {tabErrors[activeTab] && (
        <div className="alert alert-error mb-md flex justify-between items-center">
          <span>{tabErrors[activeTab]}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => retryTab(activeTab)}>
            Thử lại
          </button>
        </div>
      )}

      {/* Tab Contents */}
      {activeTab === 'overview' && (
        <AdminAnalyticsDashboard
          stats={stats}
          events={events}
          orders={orders}
          users={users}
          reports={reports}
          notify={notify}
        />
      )}

      {activeTab === 'users' && (
        <AdminUsersTab
          users={users}
          currentUser={currentUser}
          onReload={loadData}
          notify={notify}
        />
      )}

      {activeTab === 'events' && (
        <AdminEventsTab
          events={events}
          onReload={loadData}
          notify={notify}
        />
      )}

      {activeTab === 'orders' && (
        <AdminOrdersTab
          orders={orders}
        />
      )}

      {activeTab === 'announcements' && (
        <AdminAnnouncementsTab
          announcements={announcements}
          onReload={loadData}
          notify={notify}
        />
      )}

      {activeTab === 'reports' && (
        <AdminReportsTab
          reports={reports}
          loading={loading}
          onUpdateReport={handleUpdateReport}
          onReload={loadData}
          notify={notify}
        />
      )}
    </section>
  );
};

export default AdminPage;
