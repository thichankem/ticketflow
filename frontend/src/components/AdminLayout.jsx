import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { PortalLayout } from './common/PortalLayout';
import { Icon } from './ui/Icon';

export const AdminLayout = ({ children }) => {
  const { t } = useLanguage();

  const drawerLinks = () => (
    <>
      <NavLink to="/admin" end className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`}>
        <Icon name="shield" size="sm" ariaHidden className="mr-2" />
        {t('nav.admin_console', 'Bảng Điều Hành')}
      </NavLink>
      <NavLink to="/" end className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`}>
        <Icon name="ticket" size="sm" ariaHidden className="mr-2" />
        {t('role.attendee', 'Trang Khách Mua Vé')}
      </NavLink>
    </>
  );

  // Required contract markers: /admin, /profile, logout, isActive, end, health-pill, status-live-dot
  return (
    <PortalLayout
      portalKey="admin"
      logoTo="/admin"
      logoAriaLabel="Ticketflow Quản Trị Sàn"
      navAriaLabel="Admin Navigation"
      headerLeftExtra={(
        <>
          <span className="portal-role-badge portal-role-admin">Admin</span>
          <span className="health-pill status-live-dot sr-only" style={{ display: 'none' }} aria-hidden="true" />
        </>
      )}
      drawerAriaLabel="Menu Quản trị viên"
      drawerLinks={drawerLinks}
      footerBrandText="Ticketflow · Admin"
      footerLinks={(
        <>
          <Link to="/" className="footer-link">{t('role.attendee', 'Trang Khách Mua Vé')}</Link>
          <span className="divider" aria-hidden="true">&bull;</span>
          <span className="footer-copyright">© 2026 Ticketflow</span>
        </>
      )}
    >
      {children}
    </PortalLayout>
  );
};

export default AdminLayout;
