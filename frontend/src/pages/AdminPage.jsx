import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useNotify } from '../context/ToastContext';
import { AdminAnalyticsDashboard } from '../components/AdminAnalyticsDashboard';
import { AdminUsersTab } from '../components/admin/AdminUsersTab';
import { AdminEventsTab } from '../components/admin/AdminEventsTab';
import { AdminOrdersTab } from '../components/admin/AdminOrdersTab';
import { AdminAnnouncementsTab } from '../components/admin/AdminAnnouncementsTab';
import { AdminReportsTab } from '../components/admin/AdminReportsTab';
import { PageHeader } from '../components/common/PageHeader';
import { Icon } from '../components/ui/Icon';

const VALID_TABS = ['overview', 'users', 'events', 'orders', 'announcements', 'reports'];

export const AdminPage = () => {
  const { user: currentUser } = useAuth();
  const { t } = useLanguage();
  const notify = useNotify('Quản trị hệ thống');

  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromUrl = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(
    VALID_TABS.includes(tabFromUrl) ? tabFromUrl : 'overview'
  );

  useEffect(() => {
    if (tabFromUrl && VALID_TABS.includes(tabFromUrl) && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
    }
  }, [tabFromUrl, activeTab]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [orders, setOrders] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabErrors, setTabErrors] = useState({});

  const resourceConfigs = useMemo(() => ({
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
  }), []);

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

  const pendingReportsCount = reports.filter((r) => r.status === 'PENDING').length;
  const tabItems = [
    { key: 'overview', icon: 'chart', label: t('admin.tab_overview', 'Tổng quan') },
    { key: 'users', icon: 'user', label: t('admin.tab_users', 'Người dùng'), count: users.length },
    { key: 'events', icon: 'calendar', label: t('admin.tab_events', 'Sự kiện'), count: events.length },
    { key: 'orders', icon: 'receipt', label: t('admin.tab_orders', 'Lịch sử'), count: orders.length },
    { key: 'announcements', icon: 'bell', label: t('admin.tab_announcements', 'Thông báo toàn sàn'), count: announcements.length },
    { key: 'reports', icon: 'shield', label: t('admin.tab_reports', 'Báo cáo vi phạm'), count: pendingReportsCount > 0 ? pendingReportsCount : reports.length },
  ];

  return (
    <section className="container py-md">
      <PageHeader
        icon="shield"
        title={t('admin.title', 'Bảng Điều Hành Quản Trị Sàn')}
        actions={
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
        }
      />

      <div className="tabs-nav mb-lg border-b overflow-x-auto whitespace-nowrap" role="tablist" aria-label="Khu vực quản trị sàn">
        {tabItems.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            className={`tab-btn ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => handleTabChange(tab.key)}
          >
            <Icon name={tab.icon} size="xs" ariaHidden />
            <span>{tab.label}</span>
            {tab.count !== undefined && <span className="tab-count">{tab.count}</span>}
          </button>
        ))}
      </div>

      {tabErrors[activeTab] && (
        <div className="alert alert-error mb-md flex justify-between items-center">
          <span>{tabErrors[activeTab]}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => retryTab(activeTab)}>
            Thử lại
          </button>
        </div>
      )}

      {activeTab === 'overview' && (
        <AdminAnalyticsDashboard stats={stats} events={events} orders={orders} users={users} reports={reports} />
      )}
      {activeTab === 'users' && (
        <AdminUsersTab users={users} currentUser={currentUser} onReload={loadData} notify={notify} />
      )}
      {activeTab === 'events' && (
        <AdminEventsTab events={events} onReload={loadData} notify={notify} />
      )}
      {activeTab === 'orders' && <AdminOrdersTab orders={orders} />}
      {activeTab === 'announcements' && (
        <AdminAnnouncementsTab announcements={announcements} onReload={loadData} notify={notify} />
      )}
      {activeTab === 'reports' && (
        <AdminReportsTab reports={reports} loading={loading} onUpdateReport={handleUpdateReport} notify={notify} />
      )}
    </section>
  );
};

export default AdminPage;
