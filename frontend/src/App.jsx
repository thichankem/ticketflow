import React, { Suspense, lazy } from 'react';
import { Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import AttendeeLayout from './components/AttendeeLayout';
import OrganizerLayout from './components/OrganizerLayout';
import AdminLayout from './components/AdminLayout';

const HomePage = lazy(() => import('./pages/HomePage'));
const EventsPage = lazy(() => import('./pages/EventsPage'));
const EventDetailsPage = lazy(() => import('./pages/EventDetailsPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const MyTicketsPage = lazy(() => import('./pages/MyTicketsPage'));
const ReceiptPage = lazy(() => import('./pages/ReceiptPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const AdminEventDetailPage = lazy(() => import('./pages/AdminEventDetailPage'));
const OrganizerPage = lazy(() => import('./pages/OrganizerPage'));
const OrganizerNewsPage = lazy(() => import('./pages/OrganizerNewsPage'));
const OrganizerFinancePage = lazy(() => import('./pages/OrganizerFinancePage'));
const CreateEventPage = lazy(() => import('./pages/CreateEventPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const NewsPage = lazy(() => import('./pages/NewsPage'));
const NewsDetailPage = lazy(() => import('./pages/NewsDetailPage'));
const StarsPage = lazy(() => import('./pages/StarsPage'));
const StarDetailPage = lazy(() => import('./pages/StarDetailPage'));

/**
 * Route guard requiring authenticated session
 */
const RequireAuth = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="page-suspense-fallback" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!user) {
    const redirectUrl = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirectUrl}`} replace />;
  }

  return children;
};

/**
 * Access gate guard for RBAC isolation
 */
const RoleGate = ({ allowedRoles, title, children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="page-suspense-fallback" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!user) {
    const redirectUrl = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirectUrl}`} replace />;
  }

  const currentRole = user?.role || 'GUEST';

  const isAllowed = allowedRoles.includes(currentRole);

  if (isAllowed) {
    return children;
  }

  return (
    <div className="role-denied-shell">
      <div className="card role-denied-card">
        <h2>Giới hạn quyền truy cập</h2>
        <p className="muted">
          {currentRole === 'ADMIN'
            ? 'Quản trị viên sàn (Super Admin) không có quyền truy cập vào giao diện Ban tổ chức sự kiện.'
            : `Không gian làm việc dành cho ${title}.`}
        </p>

        <div className="role-diff-info">
          <p>
            Vai trò hiện tại: <span className="badge badge-warning">{currentRole}</span>
          </p>
          <p>
            Yêu cầu vai trò: <span className="badge badge-primary">{allowedRoles.join(' hoặc ')}</span>
          </p>
        </div>

        <div className="denied-actions">
          {currentRole === 'ADMIN' ? (
            <Link to="/admin" className="btn btn-primary">
              Quay Về Bảng Quản Trị Sàn
            </Link>
          ) : currentRole === 'ORGANIZER' ? (
            <Link to="/organizer" className="btn btn-primary">
              Quay Về Studio Ban Tổ Chức
            </Link>
          ) : (
            <Link to="/login" className="btn btn-primary">
              Đăng Nhập Bằng Tài Khoản Khác
            </Link>
          )}
          <Link to="/" className="btn btn-secondary">
            Quay Về Trang Chủ
          </Link>
        </div>
      </div>
    </div>
  );
};

/**
 * Role-aware layout for /news and /news/:id:
 * Keeps the active role's header (Organizer / Admin) unless ?public=1 is explicitly requested
 * to preview the unauthenticated public guest view.
 */
const NewsPortalLayout = ({ children }) => {
  const { user } = useAuth();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const isPublicGuestPreview = params.get('public') === '1';

  if (isPublicGuestPreview) {
    return <AttendeeLayout forceGuest>{children}</AttendeeLayout>;
  }
  if (user?.role === 'ORGANIZER') {
    return <OrganizerLayout>{children}</OrganizerLayout>;
  }
  if (user?.role === 'ADMIN') {
    return <AdminLayout>{children}</AdminLayout>;
  }
  return <AttendeeLayout>{children}</AttendeeLayout>;
};

export function App() {
  return (
    <>
      <Suspense fallback={<div className="page-suspense-fallback" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div className="spinner" /></div>}>
        <Routes>
        {/* ============================================================== */}
        {/* ROLE 1: ATTENDEE & CUSTOMER INTERFACES                         */}
        {/* ============================================================== */}
        <Route
          path="/"
          element={
            <AttendeeLayout>
              <HomePage />
            </AttendeeLayout>
          }
        />
        <Route
          path="/events"
          element={
            <AttendeeLayout>
              <EventsPage />
            </AttendeeLayout>
          }
        />
        <Route
          path="/events/:id"
          element={
            <AttendeeLayout>
              <EventDetailsPage />
            </AttendeeLayout>
          }
        />
        <Route
          path="/stars"
          element={
            <AttendeeLayout>
              <StarsPage />
            </AttendeeLayout>
          }
        />
        <Route
          path="/stars/:id"
          element={
            <AttendeeLayout>
              <StarDetailPage />
            </AttendeeLayout>
          }
        />
        <Route
          path="/news"
          element={
            <NewsPortalLayout>
              <NewsPage />
            </NewsPortalLayout>
          }
        />
        <Route
          path="/news/:id"
          element={
            <NewsPortalLayout>
              <NewsDetailPage />
            </NewsPortalLayout>
          }
        />
        <Route
          path="/checkout"
          element={
            <RoleGate allowedRoles={['ATTENDEE']} title="Khách Hàng Đặt Vé">
              <AttendeeLayout>
                <CheckoutPage />
              </AttendeeLayout>
            </RoleGate>
          }
        />
        <Route
          path="/my-tickets"
          element={
            <RoleGate allowedRoles={['ATTENDEE']} title="Khách Hàng Đặt Vé">
              <AttendeeLayout>
                <MyTicketsPage />
              </AttendeeLayout>
            </RoleGate>
          }
        />
        <Route
          path="/orders"
          element={<Navigate to="/my-tickets" replace />}
        />
        <Route
          path="/receipt/:id"
          element={
            <AttendeeLayout>
              <ReceiptPage />
            </AttendeeLayout>
          }
        />
        <Route
          path="/orders/:id/receipt"
          element={
            <AttendeeLayout>
              <ReceiptPage />
            </AttendeeLayout>
          }
        />
        <Route
          path="/login"
          element={
            <AttendeeLayout>
              <LoginPage />
            </AttendeeLayout>
          }
        />
        <Route
          path="/register"
          element={
            <AttendeeLayout>
              <RegisterPage />
            </AttendeeLayout>
          }
        />
        <Route
          path="/profile"
          element={
            <RequireAuth>
              <ProfilePage />
            </RequireAuth>
          }
        />
        <Route
          path="/notifications"
          element={
            <RoleGate allowedRoles={['ATTENDEE', 'ORGANIZER', 'ADMIN']} title="Thông Báo Hộp Thư">
              <NotificationsPage />
            </RoleGate>
          }
        />

        {/* ============================================================== */}
        {/* ROLE 2: EVENT ORGANIZER STUDIO INTERFACES                     */}
        {/* ============================================================== */}
        <Route
          path="/organizer"
          element={
            <OrganizerLayout>
              <RoleGate allowedRoles={['ORGANIZER']} title="Ban Tổ Chức Sự Kiện">
                <OrganizerPage />
              </RoleGate>
            </OrganizerLayout>
          }
        />
        <Route
          path="/organizer/news"
          element={
            <OrganizerLayout>
              <RoleGate allowedRoles={['ORGANIZER']} title="Quản Lý Tin Tức Ban Tổ Chức">
                <OrganizerNewsPage />
              </RoleGate>
            </OrganizerLayout>
          }
        />
        <Route
          path="/organizer/finance"
          element={
            <OrganizerLayout>
              <RoleGate allowedRoles={['ORGANIZER']} title="Doanh Thu & Đối Soát">
                <OrganizerFinancePage />
              </RoleGate>
            </OrganizerLayout>
          }
        />
        <Route
          path="/organizer/events/:id"
          element={
            <OrganizerLayout>
              <RoleGate allowedRoles={['ORGANIZER']} title="Chi Tiết Sự Kiện">
                <OrganizerPage />
              </RoleGate>
            </OrganizerLayout>
          }
        />
        <Route
          path="/organizer/events/new"
          element={
            <OrganizerLayout>
              <RoleGate allowedRoles={['ORGANIZER']} title="Ban Tổ Chức Sự Kiện">
                <CreateEventPage />
              </RoleGate>
            </OrganizerLayout>
          }
        />
        <Route
          path="/organizer/create"
          element={<Navigate to="/organizer/events/new" replace />}
        />

        {/* ============================================================== */}
        {/* ROLE 3: PLATFORM EXECUTIVE ADMIN CONSOLE                       */}
        {/* ============================================================== */}
        <Route
          path="/admin"
          element={
            <AdminLayout>
              <RoleGate allowedRoles={['ADMIN']} title="Quản Trị Viên Sàn">
                <AdminPage />
              </RoleGate>
            </AdminLayout>
          }
        />
        <Route
          path="/admin/events/:id"
          element={
            <AdminLayout>
              <RoleGate allowedRoles={['ADMIN']} title="Chi Tiết Giám Sát Sự Kiện">
                <AdminEventDetailPage />
              </RoleGate>
            </AdminLayout>
          }
        />

        {/* Fallback */}
        <Route
          path="*"
          element={
            <AttendeeLayout>
              <HomePage />
            </AttendeeLayout>
          }
        />
      </Routes>
      </Suspense>
    </>
  );
}

export default App;
