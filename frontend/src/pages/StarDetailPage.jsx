import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { money, formatDateTime, formatFollowers, starAvatarImage, starCoverImage, eventCoverImage, SUPABASE_DEFAULT_STAR_COVER, SUPABASE_DEFAULT_STAR_AVATAR, SUPABASE_DEFAULT_EVENT_COVER } from '../utils/display';
import { Icon } from '../components/ui/Icon';
import { eventProvinceLabel } from '../utils/location';
import { VectorSpinner } from '../components/ui/VectorAnimation';

export const StarDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();

  const [star, setStar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Sub-filter for events: 'ALL' | 'UPCOMING' | 'PAST'
  const [eventFilter, setEventFilter] = useState('ALL');

  // Follow state
  const [isFollowed, setIsFollowed] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);

  useEffect(() => {
    let isMounted = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const fetchStar = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.stars.getById(id);
        if (isMounted) {
          const s = res.star || res;
          setStar(s);
          setFollowersCount(s.followers_count || 0);

          try {
            const saved = JSON.parse(localStorage.getItem('tf_followed_stars') || '[]');
            setIsFollowed(saved.includes(s.id));
          } catch {}
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Không thể tải thông tin hồ sơ.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchStar();
    return () => {
      isMounted = false;
    };
  }, [id]);

  // Determine role type: Artist vs Organizer
  const isOrganizer = useMemo(() => {
    if (!star) return false;
    const rt = (star.role_type || '').toUpperCase();
    const roleStr = (star.role || '').toLowerCase();
    return rt === 'ORGANIZER' || roleStr.includes('tổ chức') || roleStr.includes('đơn vị');
  }, [star]);

  // Reset filter when id changes
  useEffect(() => {
    setEventFilter('ALL');
  }, [id]);

  const handleToggleFollow = async () => {
    if (!star) return;

    const nextState = !isFollowed;
    setIsFollowed(nextState);
    setFollowersCount((prev) => Math.max(0, prev + (nextState ? 1 : -1)));

    try {
      const saved = JSON.parse(localStorage.getItem('tf_followed_stars') || '[]');
      const updated = nextState
        ? [...new Set([...saved, star.id])]
        : saved.filter((sid) => sid !== star.id);
      localStorage.setItem('tf_followed_stars', JSON.stringify(updated));
    } catch {}

    try {
      await api.stars.toggleFollow(star.id);
      const entityLabel = isOrganizer ? 'Ban tổ chức' : 'Nghệ sĩ';
      if (nextState) {
        toast.success(`Đã theo dõi ${entityLabel.toLowerCase()} ${star.name}!`, entityLabel);
      } else {
        toast.info(`Đã hủy theo dõi ${entityLabel.toLowerCase()} ${star.name}.`, entityLabel);
      }
    } catch (err) {
      console.error('Follow error:', err);
      toast.error('Không thể cập nhật theo dõi', 'TicketFlow');
    }
  };

  const handleShareProfile = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Đã sao chép liên kết trang vào bộ nhớ tạm!', 'Chia sẻ');
    } catch (err) {
      toast.info(`Liên kết trang: ${window.location.href}`, 'Chia sẻ');
    }
  };

  if (loading) {
    return (
      <div className="card loading-state flex flex-col items-center justify-center p-12 text-center my-8">
        <VectorSpinner size={36} />
        <p className="muted mt-3">Đang tải hồ sơ và lịch hoạt động...</p>
      </div>
    );
  }

  if (error || !star) {
    return (
      <div className="alert alert-error my-8">
        {error || 'Không tìm thấy hồ sơ.'} <Link to="/stars">Quay lại danh sách Stars</Link>
      </div>
    );
  }

  // Filter events
  const now = Date.now();
  const allEvents = star.events || [];
  const filteredEvents = allEvents.filter((ev) => {
    if (eventFilter === 'ALL') return true;
    const isPast = ev.status === 'COMPLETED' || new Date(ev.date).getTime() < now;
    if (eventFilter === 'UPCOMING') return !isPast;
    if (eventFilter === 'PAST') return isPast;
    return true;
  });

  const upcomingCount = allEvents.filter((ev) => ev.status !== 'COMPLETED' && new Date(ev.date).getTime() >= now).length;
  const pastCount = allEvents.filter((ev) => ev.status === 'COMPLETED' || new Date(ev.date).getTime() < now).length;

  return (
    <div className="star-detail-layout">
      {/* 1. BREADCRUMB NAVIGATION */}
      <nav className="breadcrumb-nav" aria-label="Đường dẫn trang">
        <Link to="/" className="text-muted no-underline">
          {t('nav.explore', 'Trang chủ')}
        </Link>
        <span>/</span>
        <Link to="/stars" className="text-muted no-underline">
          {t('nav.stars', 'Stars')}
        </Link>
        <span>/</span>
        <span className="text-ink font-semibold">{star.name}</span>
      </nav>

      {/* 2. PANORAMIC HERO HEADER BANNER */}
      <header className={`star-hero-banner ${isOrganizer ? 'is-organizer-hero' : 'is-artist-hero'}`}>
        {/* Ambient Stage Glow Elements */}
        <div className="star-hero-ambient-glow" aria-hidden="true" />

        {/* Panoramic Background Cover Image */}
        <div className="star-hero-cover-wrap">
          <img
            src={starCoverImage(star)}
            alt=""
            aria-hidden="true"
            className="star-hero-cover-img"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = SUPABASE_DEFAULT_STAR_COVER;
            }}
          />
          <div className="star-hero-cover-gradient" />
        </div>

        {/* Hero Identity Content (Avatar + Titles + Actions) */}
        <div className="star-hero-content-inner">
          <div className="star-hero-identity-row">
            {/* Avatar Block */}
            <div
              className={`star-hero-avatar-wrap ${
                isOrganizer ? 'avatar-organizer-squircle' : 'avatar-artist-round'
              }`}
            >
              <img
                src={starAvatarImage(star)}
                alt={star.name}
                className="star-hero-avatar-img"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = SUPABASE_DEFAULT_STAR_AVATAR;
                }}
              />
              {star.verified && (
                <span
                  className="star-hero-verified-badge"
                  title={isOrganizer ? 'Đơn vị tổ chức đã được xác minh chính thức' : 'Nghệ sĩ chính thức đã xác thực'}
                >
                  <Icon name="check" size={13} ariaHidden />
                </span>
              )}
            </div>

            {/* Title & Information */}
            <div className="star-hero-info-col">
              <div className="star-hero-name-row flex items-center gap-2">
                <h1 className="star-hero-name">{star.name}</h1>
              </div>

              <div className="star-hero-submeta mt-3 flex items-center gap-2.5 flex-wrap">
                {star.location && (
                  <div className="star-hero-chip">
                    <Icon name="location" size={13} className="text-teal-400" ariaHidden />
                    <span>{star.location}</span>
                  </div>
                )}
                <div className="star-hero-chip">
                  <Icon name="users" size={13} className="text-teal-400" ariaHidden />
                  <span>
                    <strong>{formatFollowers(followersCount)}</strong> {isOrganizer ? 'khán giả quan tâm' : 'người hâm mộ'}
                  </span>
                </div>
                <div className="star-hero-chip">
                  <Icon name="calendar" size={13} className="text-teal-400" ariaHidden />
                  <span>
                    <strong>{allEvents.length}</strong> {isOrganizer ? 'sự kiện tổ chức' : 'buổi biểu diễn'}
                  </span>
                </div>
              </div>
            </div>

            {/* Hero Quick Actions */}
            <div className="star-hero-actions-col">
              {isOrganizer && (
                user?.role === 'ADMIN' ||
                (user?.role === 'ORGANIZER' && star?.organizer_account_id && Number(star.organizer_account_id) === Number(user.account_id))
              ) && (
                <Link
                  to="/profile"
                  className="btn-outline-glass flex items-center gap-1.5"
                  title="Chỉnh sửa thông tin hồ sơ Ban Tổ Chức"
                >
                  <Icon name="edit" size="sm" ariaHidden />
                  <span>Chỉnh sửa hồ sơ</span>
                </Link>
              )}

              <button
                type="button"
                className={isFollowed ? 'btn-outline-glass is-followed' : 'btn-hero-schedule-cta'}
                onClick={handleToggleFollow}
                title={isFollowed ? 'Bỏ theo dõi' : 'Theo dõi'}
              >
                <Icon name={isFollowed ? 'check' : 'heart'} size="sm" ariaHidden />
                <span>{isFollowed ? 'Đang theo dõi' : 'Theo dõi'}</span>
              </button>

              <button
                type="button"
                className="btn-outline-glass"
                onClick={handleShareProfile}
                title="Chia sẻ hồ sơ"
                aria-label="Chia sẻ hồ sơ"
              >
                <Icon name="share" size="sm" ariaHidden />
                <span>Chia sẻ</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 3. MAIN SPLIT GRID (SIDEBAR + MAIN CONTENT) */}
      <div id="star-main-grid" className="star-profile-grid">
        {/* LEFT COLUMN: Profile Meta Sidebar */}
        <aside className="star-profile-sidebar">
          <div className="card star-profile-card sticky-panel">
            {/* Persona Tag */}
            <div className="star-sidebar-entity-tag">
              <div className="star-sidebar-entity-left">
                <span className="star-sidebar-icon-badge" aria-hidden="true">
                  <Icon name={isOrganizer ? 'building' : 'user'} size={14} ariaHidden />
                </span>
                <span className="star-sidebar-entity-title">
                  {isOrganizer ? 'Hồ sơ Ban tổ chức' : 'Hồ sơ nghệ sĩ'}
                </span>
              </div>
              {star.verified && (
                <span className="star-verified-pill">
                  <Icon name="check-circle" size={12} ariaHidden />
                  <span>Chính thức</span>
                </span>
              )}
            </div>

            {/* Quick Quote / Slogan */}
            {star.quote && (
              <div className="star-quote-box">
                <div className="star-quote-mark" aria-hidden="true">&ldquo;</div>
                <p className="star-quote-text">{star.quote}</p>
                <div className="star-quote-author">— {star.name}</div>
              </div>
            )}

            {/* Bio / Giới thiệu */}
            {star.bio && (
              <div className="star-profile-bio-box">
                <div className="star-bio-heading-row">
                  <Icon name="info" size={14} className="star-bio-heading-icon" ariaHidden />
                  <h3 className="star-bio-heading">
                    {isOrganizer ? 'Về Ban tổ chức' : 'Tiểu sử & phong cách'}
                  </h3>
                </div>
                <p className="star-profile-bio-text">{star.bio}</p>
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT COLUMN: Event Schedule Main Content */}
        <section className="star-activity-main" aria-label="Lịch hoạt động và sự kiện">
          <div className="card star-activity-card">
            {/* Header Row with Filter Mode Pills */}
            <div className="star-activity-header">
              <div className="star-activity-title-group">
                <h2 className="star-activity-title">
                  {isOrganizer ? 'Danh sách sự kiện tổ chức' : t('stars.activity_schedule', 'Lịch biểu diễn & Sự kiện')}
                </h2>
                <span className="star-activity-count">({filteredEvents.length} sự kiện)</span>
              </div>

              {/* Sub Filter Tabs */}
              <div className="star-activity-tabs">
                <button
                  type="button"
                  className={`tab-btn-pill ${eventFilter === 'ALL' ? 'active' : ''}`}
                  onClick={() => setEventFilter('ALL')}
                >
                  Tất cả ({allEvents.length})
                </button>
                <button
                  type="button"
                  className={`tab-btn-pill ${eventFilter === 'UPCOMING' ? 'active' : ''}`}
                  onClick={() => setEventFilter('UPCOMING')}
                >
                  Sắp diễn ra ({upcomingCount})
                </button>
                <button
                  type="button"
                  className={`tab-btn-pill ${eventFilter === 'PAST' ? 'active' : ''}`}
                  onClick={() => setEventFilter('PAST')}
                >
                  Đã diễn ra ({pastCount})
                </button>
              </div>
            </div>

            {/* Empty State */}
            {filteredEvents.length === 0 ? (
              <div className="star-events-empty">
                <Icon name="calendar" size="xl" className="mx-auto text-muted" ariaHidden />
                <p className="star-events-empty-title">Chưa có sự kiện nào trong danh mục này</p>
                <p className="star-events-empty-desc">
                  {eventFilter !== 'ALL'
                    ? 'Thử chọn bộ lọc "Tất cả" để xem toàn bộ lịch trình sự kiện.'
                    : 'Các sự kiện mới đang được cập nhật, vui lòng quay lại sau!'}
                </p>
              </div>
            ) : (
              /* Uniform, Modern Event Grid */
              <div className="organizer-events-grid">
                {filteredEvents.map((ev) => {
                  const isCompleted = ev.status === 'COMPLETED' || new Date(ev.date).getTime() < now;
                  const formattedDate =
                    ev.display_date && !/^\d{4}-\d{2}-\d{2}T/.test(ev.display_date)
                      ? ev.display_date
                      : (formatDateTime(ev.date) || ev.date);
                  const priceStr =
                    ev.starting_price === null || ev.starting_price === undefined
                      ? 'Đang cập nhật'
                      : ev.starting_price === 0
                      ? 'Miễn phí'
                      : `Từ ${money(ev.starting_price)}`;

                  return (
                    <article key={ev.id} className="organizer-event-card">
                      <div className="organizer-event-card-cover">
                        <img
                          src={eventCoverImage(ev)}
                          alt={ev.title}
                          className="organizer-event-cover-img"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = SUPABASE_DEFAULT_EVENT_COVER;
                          }}
                        />
                        <span
                          className={`organizer-event-status-pill ${
                            isCompleted ? 'status-completed' : 'status-live'
                          }`}
                        >
                          {isCompleted ? 'Đã diễn ra' : 'Đang mở bán'}
                        </span>
                      </div>

                      <div className="organizer-event-card-body">
                        <div className="organizer-event-date-row">
                          <Icon name="calendar" size={13} className="organizer-event-date-icon" ariaHidden />
                          <time dateTime={ev.date}>{formattedDate}</time>
                        </div>

                        <h3 className="organizer-event-title">
                          <Link to={`/events/${ev.id || 1}`}>{ev.title}</Link>
                        </h3>

                        {(ev.location || ev.province || ev.province_code) && (
                          <div className="organizer-event-location">
                            <Icon name="location" size={13} className="organizer-event-location-icon" ariaHidden />
                            <span className="organizer-event-location-text">{eventProvinceLabel(ev)}</span>
                          </div>
                        )}

                        <p className="organizer-event-excerpt">
                          {ev.summary || ev.description
                            ? (ev.summary || ev.description).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 150)
                            : 'Xem thông tin chương trình, thời gian check-in và các hạng vé đang mở bán.'}
                        </p>

                        <div className="organizer-event-card-footer">
                          <div className="organizer-event-price-col">
                            <span className="organizer-event-price-label">Giá vé tham dự</span>
                            <strong className="organizer-event-price-value">{priceStr}</strong>
                          </div>

                          <Link
                            to={`/events/${ev.id || 1}`}
                            className={`btn btn-sm ${isCompleted ? 'btn-secondary' : 'btn-primary'} organizer-event-cta`}
                          >
                            {isCompleted ? 'Xem chi tiết' : 'Đặt vé ngay'}
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default StarDetailPage;
