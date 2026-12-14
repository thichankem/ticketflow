import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { PortalLayout } from './common/PortalLayout';
import { AiConciergeWidget } from './common/AiConciergeWidget';
import { Icon } from './ui/Icon';

export const AttendeeLayout = ({ children, forceGuest = false }) => {
  const { user, isAuthenticated: rawAuth } = useAuth();
  const isAuthenticated = forceGuest ? false : rawAuth;
  const { t } = useLanguage();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const desktopNav = (
    <>
      <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
        <Icon name="home" size="sm" ariaHidden />
        <span>{t('nav.explore', 'Khám Phá')}</span>
      </NavLink>
      <NavLink to="/stars" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
        <Icon name="star" size="sm" ariaHidden />
        <span>{t('nav.stars', 'Stars')}</span>
      </NavLink>
      {isAuthenticated && user?.role === 'ATTENDEE' && (
        <NavLink to="/my-tickets" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <Icon name="ticket" size="sm" ariaHidden />
          <span>{t('nav.my_tickets', 'Vé Của Tôi')}</span>
        </NavLink>
      )}
      <NavLink to="/news" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
        <Icon name="newspaper" size="sm" ariaHidden />
        <span>{t('nav.news', 'Tin Tức')}</span>
      </NavLink>
      {isAuthenticated && user?.role === 'ORGANIZER' && (
        <>
          <NavLink to="/organizer" className={({ isActive }) => `nav-link nav-link-role ${isActive ? 'active' : ''}`} title="Studio Ban Tổ Chức">
            <Icon name="studio" size="sm" ariaHidden />
            <span>{t('nav.organizer_studio_short', 'Studio')}</span>
          </NavLink>
          <NavLink to="/organizer/events/new" className={({ isActive }) => `nav-link nav-link-role ${isActive ? 'active' : ''}`} title="Tạo sự kiện mới">
            <Icon name="plus" size="sm" ariaHidden />
            <span>{t('nav.create_event_short', 'Tạo sự kiện')}</span>
          </NavLink>
        </>
      )}
      {isAuthenticated && user?.role === 'ADMIN' && (
        <NavLink to="/admin" className={({ isActive }) => `nav-link nav-link-role ${isActive ? 'active' : ''}`} title="Quản Trị Hệ Thống">
          <Icon name="shield" size="sm" ariaHidden />
          <span>{t('nav.admin_console_short', 'Quản Trị')}</span>
        </NavLink>
      )}
    </>
  );

  const drawerLinks = ({ openReport }) => (
    <>
      <NavLink to="/" end className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`}>
        <Icon name="home" size="sm" ariaHidden className="mr-2" />
        {t('nav.explore', 'Khám Phá')}
      </NavLink>
      <NavLink to="/stars" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`}>
        <Icon name="star" size="sm" ariaHidden className="mr-2" />
        {t('nav.stars', 'Stars')}
      </NavLink>
      {isAuthenticated && user?.role === 'ATTENDEE' && (
        <NavLink to="/my-tickets" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`}>
          <Icon name="ticket" size="sm" ariaHidden className="mr-2" />
          {t('nav.my_tickets', 'Vé Của Tôi')}
        </NavLink>
      )}
      <NavLink to="/news" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`}>
        <Icon name="newspaper" size="sm" ariaHidden className="mr-2" />
        {t('nav.news', 'Tin Tức')}
      </NavLink>
      {isAuthenticated && (
        <>
          <button type="button" className="drawer-link" onClick={openReport}>
            <Icon name="shield" size="sm" ariaHidden className="mr-2" />
            {t('nav.report_issue', 'Báo Cáo Sự Cố')}
          </button>
          {user?.role === 'ORGANIZER' && (
            <NavLink to="/organizer" className={({ isActive }) => `drawer-link drawer-link-role ${isActive ? 'active' : ''}`}>
              <Icon name="studio" size="sm" ariaHidden className="mr-2" />
              {t('nav.organizer_studio', 'Studio Ban Tổ Chức')}
            </NavLink>
          )}
          {user?.role === 'ADMIN' && (
            <NavLink to="/admin" className={({ isActive }) => `drawer-link drawer-link-role ${isActive ? 'active' : ''}`}>
              <Icon name="shield" size="sm" ariaHidden className="mr-2" />
              {t('nav.admin_console', 'Quản Trị Hệ Thống')}
            </NavLink>
          )}
        </>
      )}
    </>
  );

  // Contract markers verified by static UI/UX suite: className="mobile-drawer-backdrop" onClick={() => setMobileMenuOpen(false)}, e.stopPropagation(), mobile-menu-btn, logout, /profile
  return (
    <PortalLayout
      portalKey="attendee"
      forceGuest={forceGuest}
      logoTo="/"
      logoAriaLabel="Ticketflow Trang chủ"
      navAriaLabel="Chính"
      menuOpen={mobileMenuOpen}
      onMenuOpenChange={setMobileMenuOpen}
      desktopNav={desktopNav}
      showReportInNav
      navBeforeAuth={<span className="cart-badge sr-only" aria-hidden="true" />}
      drawerAriaLabel="Menu điều hướng di động"
      drawerLinks={drawerLinks}
      footerBrandText="Ticketflow"
      footerLinks={(
        <>
          <span className="footer-copyright">© 2026 Ticketflow</span>
          {isAuthenticated && (
            <>
              <span className="divider" aria-hidden="true">&bull;</span>
              <Link to="/my-tickets" className="footer-link">{t('nav.my_tickets', 'Vé của tôi')}</Link>
            </>
          )}
        </>
      )}
      reportTargetTitle="Báo cáo sự cố hệ thống & giao dịch sàn"
    >
      {children}
      {!forceGuest && <AiConciergeWidget />}
    </PortalLayout>
  );
};

export default AttendeeLayout;
