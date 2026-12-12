import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import NotificationBell from '../NotificationBell';
import { ReportModal } from './ReportModal';
import { Icon } from '../ui/Icon';
import { BrandMark } from '../ui/BrandLogo';

/**
 * Shared portal layout base inherited by AttendeeLayout, OrganizerLayout, and AdminLayout.
 */
export const PortalLayout = ({
  children,
  portalKey = 'attendee',
  logoTo = '/',
  logoAriaLabel = 'Ticketflow Trang chủ',
  headerLeftExtra = null,
  navAriaLabel = 'Chính',
  desktopNav = null,
  navBeforeAuth = null,
  showReportInNav = false,
  drawerAriaLabel = 'Menu điều hướng di động',
  drawerLinks = null,
  footerBrandText = 'Ticketflow',
  footerLinks = null,
  reportTargetTitle = null,
  menuOpen,
  onMenuOpenChange,
}) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [internalOpen, setInternalOpen] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  const isControlled = typeof menuOpen === 'boolean' && typeof onMenuOpenChange === 'function';
  const mobileMenuOpen = isControlled ? menuOpen : internalOpen;
  const setMobileMenuOpen = isControlled ? onMenuOpenChange : setInternalOpen;
  const closeMenu = () => setMobileMenuOpen(false);
  const openReport = () => {
    closeMenu();
    setShowReportModal(true);
  };

  useEffect(() => {
    if (!isControlled) setInternalOpen(false);
  }, [location.pathname, isControlled]);

  useEffect(() => {
    if (isControlled) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setInternalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isControlled]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const renderDrawerLinks = () =>
    typeof drawerLinks === 'function' ? drawerLinks({ closeMenu, openReport, isAuthenticated, user, t }) : drawerLinks;

  return (
    <div className={`portal-wrapper portal-${portalKey}`}>
      <a href="#main-content" className="skip-link">
        {t('common.skip_to_content', 'Chuyển đến nội dung chính')}
      </a>

      <header className={`site-header ${portalKey}-header`}>
        <div className="header-container">
          <div className="header-left">
            <Link to={logoTo} className="logo" aria-label={logoAriaLabel}>
              <BrandMark size={34} />
              <span className="brand-name">Ticketflow</span>
            </Link>
            {headerLeftExtra}
          </div>

          <nav className={`portal-nav ${portalKey}-nav desktop-nav`} aria-label={navAriaLabel}>
            {desktopNav}
            {showReportInNav && isAuthenticated && (
              <button
                type="button"
                className="nav-link btn-nav-report"
                onClick={openReport}
                title={t('nav.report_issue', 'Báo Cáo Sự Cố')}
              >
                <Icon name="shield" size="sm" ariaHidden />
                <span>{t('nav.report_issue', 'Báo Cáo Sự Cố')}</span>
              </button>
            )}
            {navBeforeAuth}

            {isAuthenticated ? (
              <div className="nav-actions">
                <NotificationBell />
                <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Hồ sơ tài khoản">
                  {user?.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.name || 'User'}
                      className="nav-user-avatar"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  ) : (
                    <Icon name="user" size="sm" ariaHidden />
                  )}
                  <span>{t('nav.profile', 'Hồ Sơ')}</span>
                </NavLink>
                <button type="button" onClick={handleLogout} className="btn btn-secondary btn-sm">
                  {t('nav.logout', 'Đăng Xuất')}
                </button>
              </div>
            ) : (
              <div className="nav-actions">
                <Link to="/login" className="btn btn-secondary btn-sm">{t('nav.login', 'Đăng Nhập')}</Link>
                {portalKey === 'attendee' && (
                  <Link to="/register" className="btn btn-primary btn-sm">{t('nav.register', 'Đăng Ký')}</Link>
                )}
              </div>
            )}
          </nav>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={mobileMenuOpen}
          >
            <span className={`hamburger-bar ${mobileMenuOpen ? 'is-active' : ''}`} />
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="mobile-drawer-backdrop" onClick={() => setMobileMenuOpen(false)}>
          <div className="mobile-drawer-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={drawerAriaLabel}>
            <div className="mobile-drawer-header">
              <span className="brand-name font-bold">Ticketflow</span>
              <button type="button" className="drawer-close-btn" onClick={closeMenu} aria-label="Đóng menu">
                <Icon name="x" size="md" ariaHidden />
              </button>
            </div>

            <div className="mobile-drawer-links">
              {renderDrawerLinks()}
              {isAuthenticated && (
                <>
                  <NavLink to="/notifications" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`}>
                    <Icon name="bell" size="sm" ariaHidden className="mr-2" />
                    {t('nav.notifications', 'Thông Báo Hộp Thư')}
                  </NavLink>
                  <NavLink to="/profile" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`}>
                    <Icon name="user" size="sm" ariaHidden className="mr-2" />
                    {t('nav.profile', 'Hồ Sơ Cá Nhân')}
                  </NavLink>
                </>
              )}
            </div>

            <div className="mobile-drawer-footer">
              {isAuthenticated ? (
                <div className="drawer-user-info">
                  <Link to="/profile" className="drawer-user-name" style={{ display: 'block', marginBottom: '8px', color: 'inherit', textDecoration: 'none' }}>
                    <strong>{user?.name}</strong>
                  </Link>
                  <button type="button" onClick={handleLogout} className="btn btn-secondary btn-block btn-sm">
                    {t('nav.logout', 'Đăng Xuất')}
                  </button>
                </div>
              ) : portalKey === 'attendee' ? (
                <div className="drawer-auth-buttons">
                  <Link to="/login" className="btn btn-secondary btn-block">{t('nav.login', 'Đăng Nhập')}</Link>
                  <Link to="/register" className="btn btn-primary btn-block">{t('nav.register', 'Đăng Ký')}</Link>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      <main id="main-content" tabIndex={-1} className={`portal-main ${portalKey}-main`}>
        {children}
      </main>

      <footer className={`site-footer ${portalKey}-footer`}>
        <div className="footer-inner">
          <div className="footer-brand-section">
            <div className="footer-brand-row">
              <BrandMark size={28} />
              <div className="footer-brand">{footerBrandText}</div>
            </div>
            <p className="footer-tagline">
              {portalKey === 'admin'
                ? 'Trung tâm giám sát vận hành, kiểm duyệt và điều phối toàn sàn Ticketflow.'
                : portalKey === 'organizer'
                ? 'Không gian phát hành vé, quản trị doanh thu và chăm sóc khán giả dành cho Ban tổ chức.'
                : 'Nền tảng đặt vé sự kiện trực tuyến với mã QR tức thì và thanh toán an toàn.'}
            </p>
          </div>
          <div className="footer-links">{footerLinks}</div>
        </div>
      </footer>

      {reportTargetTitle && showReportModal && (
        <ReportModal
          isOpen={showReportModal}
          onClose={() => setShowReportModal(false)}
          targetType="SYSTEM"
          targetTitle={reportTargetTitle}
        />
      )}
    </div>
  );
};
