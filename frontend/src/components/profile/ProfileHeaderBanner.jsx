import React from 'react';
import { Icon } from '../ui/Icon';
import { StatusBadge } from '../common/StatusBadge';

const ROLE_LABELS = {
  ORGANIZER: 'Ban tổ chức',
  ADMIN: 'Quản trị viên',
  ATTENDEE: 'Khách mua vé',
};

export const ProfileHeaderBanner = ({ user, name, email, phone, avatarUrl, userInitial, logoutLabel, onLogout }) => (
  <section className="profile-header-banner">
    <div className="profile-header-main">
      <div className="profile-avatar-circle" aria-label="Avatar người dùng">
        {avatarUrl ? (
          <img src={avatarUrl} alt={name || user.name || 'Avatar'} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        ) : null}
        <span className="profile-avatar-fallback">{userInitial}</span>
      </div>
      <div className="profile-user-details">
        <div className="profile-user-title-row">
          <h1 className="profile-user-name">{name || user.name}</h1>
          <StatusBadge
            status={user.role || 'ATTENDEE'}
            tone="primary"
            label={ROLE_LABELS[user.role] || 'Khách mua vé'}
          />
        </div>
        <div className="profile-user-info-row">
          <span className="profile-info-item">
            <Icon name="mail" size={14} ariaHidden />
            <span>{email || user.email}</span>
          </span>
          {phone && (
            <>
              <span className="profile-info-divider">•</span>
              <span className="profile-info-item">
                <Icon name="phone" size={14} ariaHidden />
                <span>{phone}</span>
              </span>
            </>
          )}
          <span className="profile-info-divider">•</span>
          <span className="profile-info-item profile-info-status">
            <span className="profile-status-dot" aria-hidden="true" />
            <span>Tài khoản hoạt động</span>
          </span>
        </div>
      </div>
    </div>

    <div className="profile-header-actions">
      <button type="button" onClick={onLogout} className="btn btn-secondary btn-sm flex items-center gap-2" title="Đăng xuất khỏi tài khoản">
        <Icon name="logout" size={14} ariaHidden />
        <span>{logoutLabel}</span>
      </button>
    </div>
  </section>
);

export default ProfileHeaderBanner;
