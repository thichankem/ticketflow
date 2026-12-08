import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { isValidVnPhone } from '../utils/display';
import AttendeeLayout from '../components/AttendeeLayout';
import OrganizerLayout from '../components/OrganizerLayout';
import AdminLayout from '../components/AdminLayout';
import { Icon } from '../components/ui/Icon';
import { PasswordInput } from '../components/common/FormControls';
import { validateImageFile } from '../utils/imageOptimizer';

export const ProfilePage = () => {
  const { user, isAuthenticated, loading: authLoading, updateProfile, changePassword, logout } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();

  // Basic Account States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [description, setDescription] = useState('');

  // Organizer Public Stars Profile States
  const [organizerStar, setOrganizerStar] = useState(null);
  const [coverUrl, setCoverUrl] = useState('');
  const [genre, setGenre] = useState('');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');

  // Upload States & Refs
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const avatarFileInputRef = useRef(null);
  const coverFileInputRef = useRef(null);

  // Form Status States
  const [phoneError, setPhoneError] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(null);
  const [profileError, setProfileError] = useState(null);

  // Change Password Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(null);
  const [passwordError, setPasswordError] = useState(null);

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

  // Sync initial user data & fetch Organizer Stars details if applicable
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

  // Redirect to login if unauthenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login?redirect=/profile');
    }
  }, [authLoading, isAuthenticated, navigate]);

  if (authLoading || !user) {
    return (
      <AttendeeLayout>
        <div className="page-suspense-fallback" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="spinner" />
        </div>
      </AttendeeLayout>
    );
  }

  // Password rules validation
  const hasMinLength = newPassword.length >= 8;
  const hasLetterAndNumber = /(?=.*[a-zA-Z])(?=.*[0-9])/.test(newPassword);
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;
  const isPasswordValid = hasMinLength && hasLetterAndNumber && passwordsMatch;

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

  const handleAvatarFileSelect = handleMediaSelect('avatar', setAvatarUrl, setIsUploadingAvatar, avatarFileInputRef, 'Ảnh đại diện');
  const handleCoverFileSelect = handleMediaSelect('cover', setCoverUrl, setIsUploadingCover, coverFileInputRef, 'Ảnh bìa');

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

      // 1. Update user account profile via Auth API
      const res = await updateProfile({
        name: name.trim(),
        email: email.trim(),
        phone: cleanPhone,
        avatar_url: avatarUrl.trim(),
        cover_url: coverUrl.trim(),
        description: user.role === 'ORGANIZER' ? description.trim() : (user.description || ''),
        genre: genre.trim(),
        location: location.trim(),
        website: website.trim(),
        quote: '',
        office: '',
      });

      // 2. Sync to Organizer's own linked Stars profile if available
      if (user.role === 'ORGANIZER' && organizerStar?.id) {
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
        } catch (starErr) {
          console.warn('Stars update sync:', starErr);
        }
      }

      const successMsg = user.role === 'ORGANIZER'
        ? 'Cập nhật thông tin Ban Tổ Chức & hồ sơ Stars thành công!'
        : (res?.message || t('profile.update_success', 'Cập nhật thông tin hồ sơ thành công!'));
      setProfileSuccess(successMsg);
      toast.success(successMsg, user.role === 'ORGANIZER' ? 'Hồ sơ Ban Tổ Chức' : 'Hồ sơ cá nhân');
    } catch (err) {
      const errMsg = err.message || 'Không thể cập nhật hồ sơ. Vui lòng thử lại.';
      setProfileError(errMsg);
      toast.error(errMsg, 'Lỗi cập nhật hồ sơ');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleResetProfileForm = () => {
    if (!user) return;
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

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword) {
      setPasswordError('Vui lòng nhập mật khẩu hiện tại');
      return;
    }

    if (!isPasswordValid) {
      if (!hasMinLength) {
        setPasswordError('Mật khẩu mới phải có tối thiểu 8 ký tự');
      } else if (!hasLetterAndNumber) {
        setPasswordError('Mật khẩu mới phải bao gồm cả chữ cái và chữ số');
      } else if (!passwordsMatch) {
        setPasswordError('Mật khẩu xác nhận không trùng khớp');
      }
      return;
    }

    try {
      setPasswordLoading(true);
      const res = await changePassword({
        currentPassword,
        newPassword,
      });
      const successMsg = res?.message || t('profile.password_success', 'Đổi mật khẩu thành công!');
      setPasswordSuccess(successMsg);
      toast.success(successMsg, 'Bảo mật tài khoản');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      const errMsg = err.message || 'Đổi mật khẩu thất bại. Vui lòng kiểm tra lại mật khẩu hiện tại.';
      setPasswordError(errMsg);
      toast.error(errMsg, 'Lỗi đổi mật khẩu');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch {}
  };

  const userInitial = (name || user.name || user.email || 'U').charAt(0).toUpperCase();

  // Dynamic Layout selection based on user's active role
  const Layout = user.role === 'ADMIN' ? AdminLayout : user.role === 'ORGANIZER' ? OrganizerLayout : AttendeeLayout;

  return (
    <Layout>
      <div className="profile-shell">
        {/* Profile Hero Header Banner - One Clean Horizontal Row */}
        <section className="profile-header-banner">
          <div className="profile-header-main">
            <div className="profile-avatar-circle" aria-label="Avatar người dùng">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={name || user.name || 'Avatar'}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : null}
              <span className="profile-avatar-fallback">{userInitial}</span>
            </div>
            <div className="profile-user-details">
              <div className="profile-user-title-row">
                <h1 className="profile-user-name">{name || user.name}</h1>
                <span className="badge badge-primary">
                  {user.role === 'ORGANIZER'
                    ? 'Ban tổ chức'
                    : user.role === 'ADMIN'
                    ? 'Quản trị viên'
                    : 'Khách mua vé'}
                </span>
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
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-secondary btn-sm flex items-center gap-2"
              title="Đăng xuất khỏi tài khoản"
            >
              <Icon name="logout" size={14} ariaHidden />
              <span>{t('nav.logout', 'Đăng xuất')}</span>
            </button>
          </div>
        </section>

        {/* Main 2-Column Grid */}
        <div className="profile-grid">
          {/* Card 1: Thông tin cá nhân & Ban tổ chức */}
          <div className="card profile-card">
            <div className="profile-card-header flex items-center justify-between flex-wrap gap-sm">
              <h2 className="flex items-center gap-2 m-0 font-bold text-lg">
                <Icon name={user.role === 'ORGANIZER' ? 'store' : 'user'} size="md" ariaHidden className="text-primary" />
                <span>
                  {user.role === 'ORGANIZER'
                    ? 'Hồ sơ Ban tổ chức & thông tin công khai'
                    : t('profile.personal_info', 'Thông tin cá nhân')}
                </span>
              </h2>
              {user.role === 'ORGANIZER' && organizerStar && (
                <a
                  href={`/stars/${organizerStar.slug || organizerStar.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm flex items-center gap-1.5 font-semibold"
                  title="Xem trang Stars công khai của Ban Tổ Chức trên sàn (giao diện khách tham dự)"
                >
                  <Icon name="external-link" size="xs" ariaHidden />
                  <span>Xem trang công khai</span>
                </a>
              )}
            </div>

            {profileSuccess && (
              <div className="alert alert-success flex items-center gap-2" role="alert" style={{ marginBottom: '1rem' }}>
                <Icon name="check" size="xs" ariaHidden />
                <span>{profileSuccess}</span>
              </div>
            )}

            {profileError && (
              <div className="alert alert-error flex items-center gap-2" role="alert" style={{ marginBottom: '1rem' }}>
                <Icon name="alert-circle" size="xs" ariaHidden />
                <span>{profileError}</span>
              </div>
            )}

            <form onSubmit={handleProfileSubmit} noValidate>
              {/* Organizer Cover & Avatar Branding Section */}
              {user.role === 'ORGANIZER' ? (
                <div className="profile-cover-section">
                  {/* Hidden File Inputs */}
                  <input
                    type="file"
                    ref={coverFileInputRef}
                    accept="image/png,image/jpeg,image/webp"
                    style={{ display: 'none' }}
                    onChange={handleCoverFileSelect}
                  />
                  <input
                    type="file"
                    ref={avatarFileInputRef}
                    accept="image/png,image/jpeg,image/webp"
                    style={{ display: 'none' }}
                    onChange={handleAvatarFileSelect}
                  />

                  {/* Cover Banner */}
                  <div className="profile-cover-banner">
                    {coverUrl ? (
                      <img
                        src={coverUrl}
                        alt="Ảnh bìa Ban Tổ Chức"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="profile-cover-placeholder-pattern">
                        <span>Chưa có ảnh bìa thương hiệu (Khuyến nghị tỉ lệ 16:9 hoặc 3:1)</span>
                      </div>
                    )}

                    {/* Cover Actions Top-Right */}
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
                        <button
                          type="button"
                          className="profile-cover-btn text-rose-300"
                          onClick={() => setCoverUrl('')}
                          title="Xóa ảnh bìa"
                        >
                          <Icon name="close" size={12} ariaHidden />
                          <span>Xóa</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Overlapping Avatar */}
                  <div className="profile-avatar-overlay-wrap">
                    <div className="profile-avatar-squircle-preview" aria-label="Avatar Ban Tổ Chức">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt="Avatar Ban Tổ Chức"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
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
                          <button
                            type="button"
                            className="btn btn-xs btn-secondary"
                            onClick={() => setAvatarUrl('')}
                            title="Xóa ảnh đại diện"
                          >
                            <span>Xóa</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Attendee Avatar Upload: Elegant Horizontal Row */
                <div className="profile-avatar-row-box mb-5">
                  <input
                    type="file"
                    ref={avatarFileInputRef}
                    accept="image/png,image/jpeg,image/webp"
                    style={{ display: 'none' }}
                    onChange={handleAvatarFileSelect}
                  />
                  <div className="profile-avatar-circle" style={{ width: 68, height: 68, fontSize: '1.5rem' }}>
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt="Preview Avatar"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : null}
                    <span className="profile-avatar-fallback">{userInitial}</span>
                  </div>
                  <div className="profile-avatar-row-info">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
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
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary flex items-center gap-1"
                          onClick={() => setAvatarUrl('')}
                        >
                          <Icon name="trash" size={13} ariaHidden />
                          <span>Gỡ ảnh</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Form Fields: Grid 2 Columns */}
              <div className="profile-form-grid">
                {/* Field 1: Name */}
                <div className="form-group mb-4">
                  <label htmlFor="profile-name">
                    {user.role === 'ORGANIZER' ? 'Tên Ban tổ chức / Thương hiệu *' : t('profile.name', 'Họ và tên *')}
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    className="input"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={user.role === 'ORGANIZER' ? 'Ví dụ: Global Events Producer Org' : 'Nguyễn Văn A'}
                  />
                </div>

                {/* Organizer Field: Genre / Attendee Field: Account Role */}
                {user.role === 'ORGANIZER' ? (
                  <div className="form-group mb-4">
                    <label htmlFor="profile-genre">Lĩnh vực & thể loại sự kiện</label>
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
                  <div className="form-group mb-4">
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

                {/* Field: Email */}
                <div className="form-group mb-4">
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

                {/* Field: Phone */}
                <div className="form-group mb-4">
                  <label htmlFor="profile-phone">
                    {user.role === 'ORGANIZER' ? 'Hotline / Số điện thoại hỗ trợ' : t('profile.phone', 'Số điện thoại')}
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
                        if (!cleaned || isValidVnPhone(cleaned)) {
                          setPhoneError(null);
                        }
                      }
                    }}
                    placeholder={user.role === 'ORGANIZER' ? '1900 6868 hoặc 0902345678' : 'Ví dụ: 0901234567'}
                  />
                  {phoneError && (
                    <span id="profile-phone-error" className="form-error text-danger block mt-1 text-xs">
                      {phoneError}
                    </span>
                  )}
                </div>

                {/* Organizer Fields: Location & Website */}
                {user.role === 'ORGANIZER' && (
                  <>
                    <div className="form-group mb-4">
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

                    <div className="form-group mb-4">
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
                  </>
                )}

                {/* Full Width Row: Description (Chỉ dành cho Ban Tổ Chức, Khách không có trường này) */}
                {user.role === 'ORGANIZER' && (
                  <div className="form-group profile-form-full mb-4">
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="profile-description">
                        Mô tả / Hồ sơ năng lực Ban Tổ Chức
                      </label>
                      <span className="text-xs text-muted">{description.length}/1000</span>
                    </div>
                    <textarea
                      id="profile-description"
                      className="input textarea-description"
                      rows={3}
                      maxLength={1000}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Giới thiệu về quy mô ban tổ chức, các sự kiện tiêu biểu, kinh nghiệm sản xuất đại nhạc hội, giải pháp an ninh vận hành..."
                      style={{ minHeight: '84px', resize: 'vertical' }}
                    />
                  </div>
                )}
              </div>

              {/* Form Action Row */}
              <div className="profile-actions-row flex items-center justify-between flex-wrap gap-3 mt-5 pt-4 border-t border-default">
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className="btn btn-primary flex items-center gap-2"
                    disabled={profileLoading}
                  >
                    <Icon name="check" size={14} ariaHidden />
                    <span>{profileLoading ? t('profile.saving_btn', 'Đang lưu...') : t('profile.save_btn', 'Lưu thay đổi')}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleResetProfileForm}
                    disabled={profileLoading}
                  >
                    Đặt lại
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Card 2: Đổi Mật Khẩu */}
          <div className="card profile-card">
            <div className="profile-card-header flex items-center justify-between flex-wrap gap-sm">
              <h2 className="flex items-center gap-2 m-0 font-bold text-lg">
                <Icon name="lock" size="md" ariaHidden className="text-primary" />
                <span>{t('profile.security_info', 'Đổi mật khẩu')}</span>
              </h2>
            </div>

            {passwordSuccess && (
              <div className="alert alert-success flex items-center gap-2" role="alert" style={{ marginBottom: '1rem' }}>
                <Icon name="check" size="xs" ariaHidden />
                <span>{passwordSuccess}</span>
              </div>
            )}

            {passwordError && (
              <div className="alert alert-error flex items-center gap-2" role="alert" style={{ marginBottom: '1rem' }}>
                <Icon name="alert-circle" size="xs" ariaHidden />
                <span>{passwordError}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="current-password">{t('profile.current_password', 'Mật khẩu hiện tại *')}</label>
                <PasswordInput id="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" />
              </div>

              <div className="form-group">
                <label htmlFor="new-password">{t('profile.new_password', 'Mật khẩu mới *')}</label>
                <PasswordInput id="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" />
              </div>

              <div className="form-group">
                <label htmlFor="confirm-password">{t('profile.confirm_password', 'Xác nhận mật khẩu mới *')}</label>
                <PasswordInput id="confirm-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" />
              </div>

              {/* Password Requirement Checklist */}
              <ul className="pw-requirements-list">
                {[
                  [hasMinLength, 'Độ dài tối thiểu 8 ký tự'],
                  [hasLetterAndNumber, 'Bao gồm cả chữ cái và chữ số'],
                  [passwordsMatch, 'Hai mật khẩu mới trùng khớp'],
                ].map(([ok, label]) => (
                  <li key={label} className={`pw-req-item flex items-center gap-2 ${ok ? 'is-valid' : ''}`}>
                    <Icon name={ok ? 'check-circle' : 'circle'} size="xs" ariaHidden className={ok ? 'text-success' : 'text-muted'} />
                    <span>{label}</span>
                  </li>
                ))}
              </ul>

              <div className="profile-actions-row mt-6">
                <button
                  type="submit"
                  className="btn btn-primary w-full flex items-center justify-center gap-2"
                  disabled={passwordLoading || !currentPassword || !newPassword || !confirmPassword || !isPasswordValid}
                >
                  <Icon name="lock" size={14} ariaHidden />
                  <span>{passwordLoading ? t('profile.changing_password_btn', 'Đang cập nhật...') : t('profile.change_password_btn', 'Cập nhật mật khẩu')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ProfilePage;
