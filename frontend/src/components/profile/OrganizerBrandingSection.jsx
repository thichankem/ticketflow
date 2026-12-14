import React from 'react';
import { Icon } from '../ui/Icon';

export const OrganizerBrandingSection = ({
  isOrganizer,
  avatarUrl,
  coverUrl,
  userInitial,
  isUploadingAvatar,
  isUploadingCover,
  avatarFileInputRef,
  coverFileInputRef,
  onAvatarSelect,
  onCoverSelect,
  onClearAvatar,
  onClearCover,
}) => {
  if (!isOrganizer) {
    return (
      <div className="profile-avatar-row-box mb-md">
        <input
          type="file"
          ref={avatarFileInputRef}
          accept="image/png,image/jpeg,image/webp"
          style={{ display: 'none' }}
          onChange={onAvatarSelect}
        />
        <div className="profile-avatar-circle" style={{ width: 68, height: 68, fontSize: '1.5rem' }}>
          {avatarUrl ? (
            <img src={avatarUrl} alt="Preview Avatar" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          ) : null}
          <span className="profile-avatar-fallback">{userInitial}</span>
        </div>
        <div className="profile-avatar-row-info">
          <div className="flex items-center gap-2 mb-xs flex-wrap">
            <button
              type="button"
              className="btn btn-sm btn-primary flex items-center gap-1.5"
              onClick={() => avatarFileInputRef.current?.click()}
              disabled={isUploadingAvatar}
            >
              <Icon name="upload" size={13} ariaHidden />
              <span>{isUploadingAvatar ? 'Đang tải...' : avatarUrl ? 'Đổi ảnh đại diện' : 'Tải ảnh đại diện'}</span>
            </button>
            {avatarUrl && (
              <button type="button" className="btn btn-sm btn-secondary flex items-center gap-1" onClick={onClearAvatar}>
                <Icon name="trash" size={13} ariaHidden />
                <span>Gỡ ảnh</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-cover-section">
      <input type="file" ref={coverFileInputRef} accept="image/png,image/jpeg,image/webp" style={{ display: 'none' }} onChange={onCoverSelect} />
      <input type="file" ref={avatarFileInputRef} accept="image/png,image/jpeg,image/webp" style={{ display: 'none' }} onChange={onAvatarSelect} />

      <div className="profile-cover-banner">
        {coverUrl ? (
          <img src={coverUrl} alt="Ảnh bìa Ban Tổ Chức" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        ) : (
          <div className="profile-cover-placeholder-pattern">
            <span>Chưa có ảnh bìa</span>
          </div>
        )}

        <div className="profile-cover-actions">
          <button
            type="button"
            className="profile-cover-btn"
            onClick={() => coverFileInputRef.current?.click()}
            disabled={isUploadingCover}
          >
            <Icon name="upload" size={12} ariaHidden />
            <span>{isUploadingCover ? 'Đang tải...' : coverUrl ? 'Đổi ảnh bìa' : 'Tải ảnh bìa'}</span>
          </button>
          {coverUrl && (
            <button type="button" className="profile-cover-btn text-danger" onClick={onClearCover} title="Xóa ảnh bìa">
              <Icon name="close" size={12} ariaHidden />
              <span>Xóa</span>
            </button>
          )}
        </div>
      </div>

      <div className="profile-avatar-overlay-wrap">
        <div className="profile-avatar-squircle-preview" aria-label="Avatar Ban Tổ Chức">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Avatar Ban Tổ Chức" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          ) : null}
          <span className="profile-avatar-fallback">{userInitial}</span>
        </div>

        <div className="profile-avatar-controls-right">
          <div className="profile-avatar-badge-actions">
            <button
              type="button"
              className="btn btn-xs btn-primary"
              onClick={() => avatarFileInputRef.current?.click()}
              disabled={isUploadingAvatar}
            >
              <Icon name="upload" size="xs" ariaHidden />
              <span>{isUploadingAvatar ? 'Đang tải...' : avatarUrl ? 'Đổi avatar' : 'Tải avatar'}</span>
            </button>
            {avatarUrl && (
              <button type="button" className="btn btn-xs btn-secondary" onClick={onClearAvatar} title="Xóa ảnh đại diện">
                <span>Xóa</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrganizerBrandingSection;
