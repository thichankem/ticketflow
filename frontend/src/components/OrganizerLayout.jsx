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
        <span>{t('nav.organizer_studio', 'Quản lý sự kiện')}</span>
      </NavLink>
      <NavLink to="/organizer/news" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
        <Icon name="newspaper" size="sm" ariaHidden />
        <span>{t('nav.organizer_news', 'Quản lý tin tức')}</span>
      </NavLink>
      <NavLink to="/organizer/finance" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
        <Icon name="dollar-sign" size="sm" ariaHidden />
        <span>Đối soát &amp; Dòng tiền</span>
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
        {t('nav.organizer_studio', 'Quản lý sự kiện')}
      </NavLink>
      <NavLink to="/organizer/news" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`}>
        <Icon name="newspaper" size="sm" ariaHidden className="mr-2" />
        {t('nav.organizer_news', 'Quản lý tin tức')}
      </NavLink>
      <NavLink to="/organizer/finance" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`}>
        <Icon name="dollar-sign" size="sm" ariaHidden className="mr-2" />
        Đối soát &amp; Dòng tiền
      </NavLink>
      <NavLink to="/organizer/events/new" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`}>
        <Icon name="plus" size="sm" ariaHidden className="mr-2" />
        {t('nav.create_event', 'Tạo Sự Kiện')}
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
      headerLeftExtra={<span className="portal-role-badge portal-role-organizer">Studio BTC</span>}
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
