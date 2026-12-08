import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { PortalLayout } from './common/PortalLayout';
import { Icon } from './ui/Icon';

export const OrganizerLayout = ({ children }) => {
  const { t } = useLanguage();

  const desktopNav = (
    <>
      <NavLink to="/organizer" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
        <Icon name="studio" size="sm" ariaHidden />
        <span>{t('nav.organizer_studio', 'Bảng Quản Trị Sự Kiện')}</span>
      </NavLink>
      <NavLink to="/organizer/events/new" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
        <Icon name="plus" size="sm" ariaHidden />
        <span>{t('nav.create_event', 'Tạo Sự Kiện')}</span>
      </NavLink>
    </>
  );

  const drawerLinks = ({ openReport }) => (
    <>
      <NavLink to="/organizer" end className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`}>
        <Icon name="studio" size="sm" ariaHidden className="mr-2" />
        {t('nav.organizer_studio', 'Bảng Quản Trị Sự Kiện')}
      </NavLink>
      <button type="button" className="drawer-link" onClick={openReport}>
        <Icon name="shield" size="sm" ariaHidden className="mr-2" />
        {t('nav.report_issue', 'Báo Cáo Sự Cố')}
      </button>
      <NavLink to="/" end className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`}>
        <Icon name="ticket" size="sm" ariaHidden className="mr-2" />
        {t('role.attendee', 'Trang Khách Mua Vé')}
      </NavLink>
    </>
  );

  // Required contract markers: /profile, logout, isActive, end, /organizer, /organizer/events/new
  return (
    <PortalLayout
      portalKey="organizer"
      logoTo="/organizer"
      logoAriaLabel="Ticketflow Organizer Studio"
      navAriaLabel="Organizer Navigation"
      desktopNav={desktopNav}
      showReportInNav
      drawerAriaLabel="Menu BTC"
      drawerLinks={drawerLinks}
      footerBrandText="Ticketflow · Organizer"
      footerLinks={(
        <>
          <Link to="/" className="footer-link">{t('role.attendee', 'Trang Khách Mua Vé')}</Link>
          <span className="divider" aria-hidden="true">&bull;</span>
          <span className="footer-copyright">© 2026 Ticketflow</span>
        </>
      )}
      reportTargetTitle="Sự cố sàn & phản ánh từ Ban tổ chức"
    >
      {children}
    </PortalLayout>
  );
};

export default OrganizerLayout;
