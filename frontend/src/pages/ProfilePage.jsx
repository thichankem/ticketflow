import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { invalidateSwrPrefix } from '../utils/swrCache';
import { isValidVnPhone } from '../utils/display';
import { validateImageFile } from '../utils/imageOptimizer';
import { RolePortalLayout } from '../components/common/RolePortalLayout';
import { LoadingState } from '../components/common/SectionCard';
import { ProfileHeaderBanner } from '../components/profile/ProfileHeaderBanner';
import { OrganizerBrandingSection } from '../components/profile/OrganizerBrandingSection';
import { PasswordChangeCard } from '../components/profile/PasswordChangeCard';
import { Icon } from '../components/ui/Icon';

export const ProfilePage = () => {
  const { user, isAuthenticated, loading: authLoading, updateProfile, changePassword, logout } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [description, setDescription] = useState('');

  const [organizerStar, setOrganizerStar] = useState(null);
  const [coverUrl, setCoverUrl] = useState('');
  const [genre, setGenre] = useState('');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');

  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const avatarFileInputRef = useRef(null);
  const coverFileInputRef = useRef(null);

  const [phoneError, setPhoneError] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(null);
  const [profileError, setProfileError] = useState(null);

  const loadOrganizerStarFields = (preserveMissing = false) => {
    if (user?.role !== 'ORGANIZER') return;
    api.stars.getMy()
      .then((res) => {
        const star = res?.star;
        setOrganizerStar(star || null);
        if (!star) return;
        if (preserveMissing) {
          if (star.avatar && !user.avatar_url && !user.avatar) setAvatarUrl(star.avatar);
          if (star.bio && !user.description) setDescription(star.bio);
          if (star.contact_info?.hotline && !user.phone) setPhone(star.contact_info.hotline);
        }
        if (preserveMissing ? star.cover : true) setCoverUrl(star.cover || '');
        if (preserveMissing ? star.genre : true) setGenre(star.genre || '');
        if (preserveMissing ? star.location : true) setLocation(star.location || '');
        if (preserveMissing ? star.social_links?.website : true) setWebsite(star.social_links?.website || '');
      })
      .catch((err) => console.warn('Could not load organizer star profile:', err));
  };

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
      setAvatarUrl(user.avatar_url || user.avatar || '');
      setDescription(user.description || '');
      loadOrganizerStarFields(true);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) navigate('/login?redirect=/profile');
  }, [authLoading, isAuthenticated, navigate]);

  if (authLoading || !user) {
    return (
      <RolePortalLayout>
        <LoadingState message="Đang tải thông tin tài khoản..." />
      </RolePortalLayout>
    );
  }

  const isOrganizer = user.role === 'ORGANIZER';

  const handleMediaSelect = (mediaType, setUrl, setLoading, inputRef, label) => async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setLoading(true);
      validateImageFile(file);
      const res = mediaType === 'avatar'
        ? await api.auth.uploadAvatar({ file })
        : await api.events.uploadImage({ file, mediaType });
      if (!res?.url) throw new Error(res?.error || `Tải ${label} thất bại`);
      setUrl(res.url);
      toast.success(`Đã tải ${label} lên thành công!`, label);
    } catch (err) {
      toast.error(err.message || `Không thể tải ${label} lên`, 'Lỗi tải ảnh');
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (profileLoading) return;
    setProfileError(null);
    setProfileSuccess(null);

    if (!name.trim()) {
      setProfileError('Vui lòng nhập tên ban tổ chức hoặc họ và tên');
      return;
    }
    if (!email.trim()) {
      setProfileError('Vui lòng nhập địa chỉ email');
      return;
    }

    const cleanPhone = phone.trim().replace(/[\s.-]+/g, '');
    if (cleanPhone && !isValidVnPhone(cleanPhone)) {
      setPhoneError('Số điện thoại không hợp lệ. Vui lòng nhập số di động Việt Nam (ví dụ: 0901234567 hoặc +84901234567).');
      return;
    }
    setPhoneError(null);

    try {
      setProfileLoading(true);
      const res = await updateProfile({
        name: name.trim(),
        email: email.trim(),
        phone: cleanPhone,
        avatar_url: avatarUrl.trim(),
        cover_url: coverUrl.trim(),
        description: isOrganizer ? description.trim() : (user.description || ''),
        genre: genre.trim(),
        location: location.trim(),
        website: website.trim(),
        quote: '',
        office: '',
      });

      if (isOrganizer && organizerStar?.id) {
        try {
          const updatedStarRes = await api.stars.update(organizerStar.id, {
            name: name.trim(),
            avatar_url: avatarUrl.trim(),
            cover_url: coverUrl.trim(),
            genre: genre.trim(),
            description: description.trim(),
            location: location.trim(),
            website: website.trim(),
            quote: '',
            office: '',
            phone: cleanPhone,
            email: email.trim(),
          });
          if (updatedStarRes?.star) setOrganizerStar(updatedStarRes.star);
          invalidateSwrPrefix('stars:');
        } catch (starErr) {
          console.warn('Stars update sync:', starErr);
        }
      }

      const successMsg = isOrganizer
        ? 'Cập nhật thông tin Ban Tổ Chức & hồ sơ Stars thành công!'
        : (res?.message || t('profile.update_success', 'Cập nhật thông tin hồ sơ thành công!'));
      setProfileSuccess(successMsg);
      toast.success(successMsg, isOrganizer ? 'Hồ sơ Ban Tổ Chức' : 'Hồ sơ cá nhân');
    } catch (err) {
      const errMsg = err.message || 'Không thể cập nhật hồ sơ. Vui lòng thử lại.';
      setProfileError(errMsg);
      toast.error(errMsg, 'Lỗi cập nhật hồ sơ');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleResetProfileForm = () => {
    setName(user.name || '');
    setEmail(user.email || '');
    setPhone(user.phone || '');
    setAvatarUrl(user.avatar_url || user.avatar || '');
    setDescription(user.description || '');
    setPhoneError(null);
    setProfileError(null);
    setProfileSuccess(null);
    loadOrganizerStarFields(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch {}
  };

  const userInitial = (name || user.name || user.email || 'U').charAt(0).toUpperCase();

  return (
    <RolePortalLayout>
      <div className="profile-shell">
        <ProfileHeaderBanner
          user={user}
          name={name}
          email={email}
          phone={phone}
          avatarUrl={avatarUrl}
          userInitial={userInitial}
          logoutLabel={t('nav.logout', 'Đăng xuất')}
          onLogout={handleLogout}
        />

        <div className="profile-grid">
          <div className="card profile-card">
            <div className="profile-card-header flex items-center justify-between flex-wrap gap-sm">
              <h2 className="flex items-center gap-2 m-0 font-bold text-lg">
                <Icon name={isOrganizer ? 'store' : 'user'} size="md" ariaHidden className="text-primary" />
                <span>{isOrganizer ? 'Hồ sơ Ban tổ chức & thông tin công khai' : t('profile.personal_info', 'Thông tin cá nhân')}</span>
              </h2>
              {isOrganizer && organizerStar && (
                <a
                  href={`/stars/${organizerStar.slug || organizerStar.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm flex items-center gap-1.5 font-semibold"
                  title="Xem trang Stars công khai của Ban Tổ Chức trên sàn"
                >
                  <Icon name="external-link" size="xs" ariaHidden />
                  <span>Xem trang công khai</span>
                </a>
              )}
            </div>

            {profileSuccess && (
              <div className="alert alert-success flex items-center gap-2 mb-md" role="alert">
                <Icon name="check" size="xs" ariaHidden />
                <span>{profileSuccess}</span>
              </div>
            )}

            {profileError && (
              <div className="alert alert-error flex items-center gap-2 mb-md" role="alert">
                <Icon name="alert-circle" size="xs" ariaHidden />
                <span>{profileError}</span>
              </div>
            )}

            <form onSubmit={handleProfileSubmit} noValidate>
              <OrganizerBrandingSection
                isOrganizer={isOrganizer}
                avatarUrl={avatarUrl}
                coverUrl={coverUrl}
                userInitial={userInitial}
                isUploadingAvatar={isUploadingAvatar}
                isUploadingCover={isUploadingCover}
                avatarFileInputRef={avatarFileInputRef}
                coverFileInputRef={coverFileInputRef}
                onAvatarSelect={handleMediaSelect('avatar', setAvatarUrl, setIsUploadingAvatar, avatarFileInputRef, 'Ảnh đại diện')}
                onCoverSelect={handleMediaSelect('cover', setCoverUrl, setIsUploadingCover, coverFileInputRef, 'Ảnh bìa')}
                onClearAvatar={() => setAvatarUrl('')}
                onClearCover={() => setCoverUrl('')}
              />

              <div className="profile-form-grid">
                <div className="form-group mb-md">
                  <label htmlFor="profile-name">
                    {isOrganizer ? 'Tên Ban tổ chức / Thương hiệu *' : t('profile.name', 'Họ và tên *')}
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    className="input"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isOrganizer ? 'Ví dụ: Global Events Producer Org' : 'Nguyễn Văn A'}
                  />
                </div>

                {isOrganizer ? (
                  <div className="form-group mb-md">
                    <label htmlFor="profile-genre">Lĩnh vực &amp; thể loại sự kiện</label>
                    <input
                      id="profile-genre"
                      type="text"
                      className="input"
                      value={genre}
                      onChange={(e) => setGenre(e.target.value)}
                      placeholder="Ví dụ: Đại nhạc hội & Hội nghị quốc tế"
                    />
                  </div>
                ) : (
                  <div className="form-group mb-md">
                    <label htmlFor="profile-role">{t('profile.role', 'Vai trò tài khoản')}</label>
                    <input
                      id="profile-role"
                      type="text"
                      className="input"
                      value={user.role === 'ADMIN' ? 'Quản trị viên' : 'Khách mua vé (ATTENDEE)'}
                      readOnly
                      disabled
                      style={{ opacity: 0.85, cursor: 'not-allowed', background: 'rgba(0, 0, 0, 0.03)' }}
                    />
                  </div>
                )}

                <div className="form-group mb-md">
                  <label htmlFor="profile-email">{t('profile.email', 'Địa chỉ email *')}</label>
                  <input
                    id="profile-email"
                    type="email"
                    className="input"
                    required
                    autoCapitalize="none"
                    spellCheck="false"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contact@example.com"
                  />
                </div>

                <div className="form-group mb-md">
                  <label htmlFor="profile-phone">
                    {isOrganizer ? 'Hotline / Số điện thoại hỗ trợ' : t('profile.phone', 'Số điện thoại')}
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    className={`input ${phoneError ? 'input-error' : ''}`}
                    aria-invalid={!!phoneError}
                    aria-describedby={phoneError ? 'profile-phone-error' : undefined}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (phoneError) {
                        const cleaned = e.target.value.trim().replace(/[\s.-]+/g, '');
                        if (!cleaned || isValidVnPhone(cleaned)) setPhoneError(null);
                      }
                    }}
                    placeholder={isOrganizer ? '1900 6868 hoặc 0902345678' : 'Ví dụ: 0901234567'}
                  />
                  {phoneError && (
                    <span id="profile-phone-error" className="form-error text-danger d-block mt-xs text-xs">
                      {phoneError}
                    </span>
                  )}
                </div>

                {isOrganizer && (
                  <>
                    <div className="form-group mb-md">
                      <label htmlFor="profile-location">Khu vực / Tỉnh thành hoạt động</label>
                      <input
                        id="profile-location"
                        type="text"
                        className="input"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Ví dụ: Hà Nội / TP. Hồ Chí Minh"
                      />
                    </div>

                    <div className="form-group mb-md">
                      <label htmlFor="profile-website">Website thương hiệu</label>
                      <input
                        id="profile-website"
                        type="url"
                        className="input"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder="https://globalevents.vn"
                      />
                    </div>

                    <div className="form-group profile-form-full mb-md">
                      <div className="flex items-center justify-between mb-xs">
                        <label htmlFor="profile-description">Mô tả / Hồ sơ năng lực Ban Tổ Chức</label>
                        <span className="text-xs text-muted">{description.length}/1000</span>
                      </div>
                      <textarea
                        id="profile-description"
                        className="input textarea-description"
                        rows={3}
                        maxLength={1000}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Giới thiệu ban tổ chức..."
                        style={{ minHeight: '84px', resize: 'vertical' }}
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="profile-actions-row flex items-center justify-between flex-wrap gap-3 mt-md pt-sm border-t">
                <div className="flex items-center gap-3">
                  <button type="submit" className="btn btn-primary flex items-center gap-2" disabled={profileLoading}>
                    <Icon name="check" size={14} ariaHidden />
                    <span>{profileLoading ? t('profile.saving_btn', 'Đang lưu...') : t('profile.save_btn', 'Lưu thay đổi')}</span>
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={handleResetProfileForm} disabled={profileLoading}>
                    Đặt lại
                  </button>
                </div>
              </div>
            </form>
          </div>

          <PasswordChangeCard changePassword={changePassword} />
        </div>
      </div>
    </RolePortalLayout>
  );
};

export default ProfilePage;
