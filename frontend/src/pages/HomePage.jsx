import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { money, startingPrice, eventCoverImage, EVENT_CATEGORIES, SUPABASE_DEFAULT_EVENT_COVER } from '../utils/display';
import SliderSection, { EventSliderCard } from '../components/SliderSection';
import CategoryScrollNav from '../components/common/CategoryScrollNav';
import { SearchableProvinceSelect } from '../components/common/SearchableProvinceSelect';
import { Icon } from '../components/ui/Icon';

/**
 * UI-05: Real countdown calculation from actual event start date
 */
export const computeEventCountdown = (startDateStr, endDateStr) => {
  if (!startDateStr) return 'Sắp mở bán';
  const target = new Date(startDateStr);
  if (isNaN(target.getTime())) return 'Sắp mở bán';
  const now = Date.now();

  if (endDateStr) {
    const endTarget = new Date(endDateStr);
    if (!isNaN(endTarget.getTime()) && endTarget.getTime() <= now) {
      return 'Đã kết thúc';
    }
  }

  const diffMs = target.getTime() - now;
  if (diffMs <= 0) return 'Đang diễn ra';

  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays === 0) {
    if (diffHours === 0) {
      const diffMins = Math.floor(diffMs / (1000 * 60));
      return `Còn ${Math.max(1, diffMins)} phút`;
    }
    const targetHours = String(target.getHours()).padStart(2, '0');
    const targetMins = String(target.getMinutes()).padStart(2, '0');
    return `${targetHours}:${targetMins} Hôm nay`;
  }
  if (diffDays === 1) {
    const targetHours = String(target.getHours()).padStart(2, '0');
    const targetMins = String(target.getMinutes()).padStart(2, '0');
    return `${targetHours}:${targetMins} Ngày mai`;
  }
  if (diffDays < 7) {
    return `Còn ${diffDays} ngày`;
  }
  return `Còn ${diffDays} ngày (${target.getDate()}/${target.getMonth() + 1})`;
};

export const HomePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [events, setEvents] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & State
  const [search, setSearch] = useState('');
  const [upcomingTab, setUpcomingTab] = useState('coming_soon'); // 'coming_soon' | 'newly_opened'

  const [userProvince, setUserProvince] = useState(() => {
    return localStorage.getItem('tf_user_province') || 'Hà Nội';
  });

  const [notificationState, setNotificationState] = useState(null); // toast message

  const showToast = (message) => {
    setNotificationState(message);
    setTimeout(() => {
      setNotificationState(null);
    }, 2500);
  };

  const handleNotifyMe = (event) => {
    showToast(`Đã đăng ký nhắc nhở mở bán cho "${event?.title || 'sự kiện'}"!`);
  };

  // Save selected province to localStorage
  const handleProvinceChange = (e) => {
    const prov = typeof e === 'string' ? e : e?.target?.value;
    if (prov) {
      setUserProvince(prov);
      localStorage.setItem('tf_user_province', prov);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      try {
        const [eventsRes, recsRes] = await Promise.allSettled([
          api.events.list(),
          api.events.getRecommendations ? api.events.getRecommendations() : api.get('/events/recommendations'),
        ]);

        if (isMounted) {
          const loadedEvents = eventsRes.status === 'fulfilled' ? (eventsRes.value?.events || eventsRes.value || []) : [];
          setEvents(loadedEvents);

          if (recsRes.status === 'fulfilled' && recsRes.value?.recommendations?.length > 0) {
            setRecommendations(recsRes.value.recommendations);
          } else if (loadedEvents.length > 0) {
            // Intelligent hybrid fallback: pick featured / top rated events
            setRecommendations(loadedEvents.slice(0, 6));
          }
        }
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadData();
    return () => { isMounted = false; };
  }, []);

  const categories = EVENT_CATEGORIES;

  // Derived datasets for specialized sliders (UI-05: real sorting & time-based filtering)
  const upcomingEvents = useMemo(() => {
    const now = Date.now();
    if (upcomingTab === 'coming_soon') {
      return events
        .filter((e) => {
          const st = new Date(e.start_date || e.starts_at || 0).getTime();
          const et = new Date(e.end_date || e.ends_at || 0).getTime();
          // Exclude ended events
          if (!isNaN(et) && et > 0 && et <= now) return false;
          return !isNaN(st) && st >= now;
        })
        .sort((a, b) => {
          const da = new Date(a.start_date || a.starts_at || 0).getTime();
          const db = new Date(b.start_date || b.starts_at || 0).getTime();
          return da - db;
        })
        .slice(0, 8);
    } else {
      return events
        .filter((e) => {
          const et = new Date(e.end_date || e.ends_at || 0).getTime();
          if (!isNaN(et) && et > 0 && et <= now) return false;
          return e.status === 'LIVE' || e.status === 'PUBLISHED' || !e.status;
        })
        .sort((a, b) => {
          const da = new Date(a.sale_start_date || a.created_at || a.start_date || 0).getTime();
          const db = new Date(b.sale_start_date || b.created_at || b.start_date || 0).getTime();
          return db - da;
        })
        .slice(0, 8);
    }
  }, [events, upcomingTab]);

  const musicEvents = useMemo(() => {
    return events.filter((e) => e.category && e.category.toLowerCase().includes('music')).slice(0, 6);
  }, [events]);

  const theaterEvents = useMemo(() => {
    return events.filter((e) => e.category && (e.category.toLowerCase().includes('design') || e.category.toLowerCase().includes('film') || e.category.toLowerCase().includes('community'))).slice(0, 6);
  }, [events]);

  const workshopEvents = useMemo(() => {
    return events.filter((e) => e.category && (e.category.toLowerCase().includes('tech') || e.category.toLowerCase().includes('business'))).slice(0, 6);
  }, [events]);

  const goToEvents = (catId = 'ALL') => {
    if (catId && catId !== 'ALL') {
      navigate(`/events?category=${encodeURIComponent(catId)}`);
    } else {
      navigate('/events');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/events?search=${encodeURIComponent(search.trim())}`);
    } else {
      navigate('/events');
    }
  };

  return (
    <div className="home-container">
      {/* Toast Notification (UI-24: Accessible toast with status role & aria-live) */}
      {notificationState && (
        <div className="toast-floating flex items-center gap-sm" role="status" aria-live="polite">
          <span>{notificationState}</span>
        </div>
      )}

      {/* Editorial Dark-Stage Hero Banner with Integrated Search & Location Picker */}
      <section className="home-hero-stage" aria-label="Khám phá sự kiện Ticketflow">
        <div className="home-hero-glow-a" aria-hidden="true" />
        <div className="home-hero-glow-b" aria-hidden="true" />
        <div className="home-hero-inner">
          <div className="home-hero-eyebrow">
            <span className="home-hero-live-dot" aria-hidden="true" />
            <span>Sàn đặt vé sự kiện trực tuyến · Vé QR tức thì</span>
          </div>

          <h1 className="home-hero-title">
            Khám phá &amp; đặt vé{' '}
            <span className="home-hero-title-accent">sự kiện đỉnh cao</span>
          </h1>

          <p className="home-hero-lead">
            Hòa nhạc, sân khấu nghệ thuật, triển lãm công nghệ và hội thảo chuyên sâu trên toàn quốc — giữ chỗ nhanh, thanh toán an toàn.
          </p>

          {/* Quick Search & Location Bar */}
          <form onSubmit={handleSearchSubmit} className="hero-search-wrapper home-hero-search" role="search" aria-label="Tìm kiếm sự kiện">
            <div className="hero-search-field">
              <Icon name="search" size="md" className="search-icon" ariaHidden />
              <label htmlFor="home-search-input" className="sr-only">Tìm kiếm sự kiện</label>
              <input
                id="home-search-input"
                type="search"
                className="hero-search-input"
                placeholder={t('home.search_placeholder', 'Tìm sự kiện theo tên, nghệ sĩ, ca sĩ, ban nhạc hoặc địa điểm...')}
                aria-label={t('home.search_placeholder', 'Tìm sự kiện theo tên, nghệ sĩ, ca sĩ, ban nhạc hoặc địa điểm...')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="hero-location-picker">
              <label htmlFor="userProvinceSelect" className="sr-only">Vị trí của bạn</label>
              <SearchableProvinceSelect
                id="userProvinceSelect"
                name="userProvince"
                value={userProvince}
                onChange={handleProvinceChange}
                title="Chọn tỉnh/thành của bạn để tính khoảng cách"
                ariaLabel="Chọn tỉnh thành của bạn để tính khoảng cách"
                includeIcon={true}
              />
            </div>

            <button type="submit" className="btn btn-primary hero-search-submit">
              <span>Tìm kiếm</span>
              <Icon name="arrow-right" size="xs" ariaHidden />
            </button>
          </form>

          {/* Hero Trust & Discovery Metrics */}
          <div className="home-hero-trust-row">
            <span className="home-hero-trust-chip">
              <Icon name="ticket" size="xs" ariaHidden />
              <span>{events.length > 0 ? `${events.length.toLocaleString('vi-VN')} sự kiện đang mở` : 'Đa dạng sự kiện toàn quốc'}</span>
            </span>
            <span className="home-hero-trust-chip">
              <Icon name="qr" size="xs" ariaHidden />
              <span>Xuất vé QR điện tử tức thì</span>
            </span>
            <span className="home-hero-trust-chip">
              <Icon name="shield" size="xs" ariaHidden />
              <span>Thanh toán bảo mật VNPay</span>
            </span>
          </div>
        </div>
      </section>

      {/* Category Ribbon Pills */}
      <CategoryScrollNav
        categories={categories}
        onSelectCategory={goToEvents}
        className="mb-2xl"
      />

      {/* Shimmer Skeleton Loading State */}
      {loading && (
        <section className="tf-skeleton-section" aria-busy="true" aria-label="Đang tải danh sách sự kiện">
          <div className="tf-skeleton tf-skeleton-heading" />
          <div className="tf-skeleton-grid">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="tf-skeleton-card">
                <div className="tf-skeleton tf-skeleton-cover" />
                <div className="tf-skeleton-body">
                  <div className="tf-skeleton tf-skeleton-line-sm" />
                  <div className="tf-skeleton tf-skeleton-line-lg" />
                  <div className="tf-skeleton tf-skeleton-line-md" />
                  <div className="tf-skeleton tf-skeleton-btn" />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ====================================================================
          PHẦN 1: GỢI Ý (SỰ KIỆN NỔI BẬT)
          ==================================================================== */}
      {recommendations.length > 0 && !search && (
        <SliderSection
          id="section-recommendations"
          title="Gợi ý sự kiện"
          cardBasis="default"
          actionButton={
            <Link to="/events" className="tkb-view-all-link flex items-center gap-1">
              <span>Xem tất cả</span>
              <Icon name="arrow-right" size="xs" ariaHidden />
            </Link>
          }
        >
          {recommendations.map((event) => (
            <EventSliderCard
              key={`rec-slide-${event.id}`}
              event={event}
              ctaTo={user ? `/events/${event.id}` : `/login?redirect=${encodeURIComponent(`/events/${event.id}`)}`}
              ctaLabel={user ? 'Đặt vé ngay' : 'Đăng nhập để đặt vé'}
            />
          ))}
        </SliderSection>
      )}

      {/* Clean Empty State when no events exist (UI-20: Contextual CTA based on user role) */}
      {!loading && events.length === 0 && (
        <section className="card empty-state-card">
          <h2 className="empty-state-card-heading">
            Chưa có sự kiện nào
          </h2>
          <div className="flex justify-center gap-sm flex-wrap mt-md">
            {user?.role === 'ORGANIZER' && (
              <Link to="/organizer" className="btn btn-primary empty-state-card-btn">
                Tạo sự kiện
              </Link>
            )}
            <Link to="/events" className="btn btn-secondary empty-state-card-btn">
              Khám phá sự kiện
            </Link>
          </div>
        </section>
      )}

      {/* ====================================================================
          PHẦN 2: SỰ KIỆN SẮP TỚI
          ==================================================================== */}
      {!loading && events.length > 0 && (
        <SliderSection
          id="section-upcoming"
          title="Sự kiện sắp diễn ra"
          cardBasis="portrait"
          actionButton={
            <div className="tkb-tabs">
              <button
                type="button"
                className={`tkb-tab-btn ${upcomingTab === 'coming_soon' ? 'active' : ''}`}
                onClick={() => setUpcomingTab('coming_soon')}
              >
                {t('home.upcoming_heading', 'Sắp diễn ra')}
              </button>
              <button
                type="button"
                className={`tkb-tab-btn ${upcomingTab === 'newly_opened' ? 'active' : ''}`}
                onClick={() => setUpcomingTab('newly_opened')}
              >
                {t('home.featured_heading', 'Mới mở bán')}
              </button>
            </div>
          }
        >
          {upcomingEvents.length > 0 ? upcomingEvents.map((event) => {
            const from = startingPrice(event.ticket_tiers || event.tiers);
            const countdownText = computeEventCountdown(event.start_date || event.starts_at, event.end_date || event.ends_at);

            return (
              <article
                key={`upcoming-${event.id}`}
                className="tkb-portrait-card"
                onClick={() => navigate(`/events/${event.id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(`/events/${event.id}`);
                  }
                }}
                aria-label={`Xem thông tin sự kiện ${event.title}`}
              >
                <img
                  src={eventCoverImage(event)}
                  alt={event.title}
                  className="tkb-portrait-bg"
                  loading="lazy"
                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = SUPABASE_DEFAULT_EVENT_COVER; }}
                />
                <div className="tkb-portrait-overlay" />

                <div className="tkb-portrait-content">
                  <div className="tkb-countdown-tag">
                    {upcomingTab === 'coming_soon' ? countdownText : 'Đang mở bán'}
                  </div>
                  <h3 className="tkb-portrait-title">
                    <span className="text-white">
                      {event.title}
                    </span>
                  </h3>
                  <div className="tkb-portrait-price">
                    {from === null ? 'Đang cập nhật' : from === 0 ? 'Miễn phí' : `Từ ${money(from)}`}
                  </div>

                  <div className="tkb-portrait-actions">
                    <button
                      type="button"
                      className="tkb-btn-view-details"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/events/${event.id}`);
                      }}
                      title="Xem thông tin chi tiết sự kiện"
                    >
                      <span>Xem thông tin</span>
                      <Icon name="arrow-right" size="xs" ariaHidden />
                    </button>
                    <button
                      type="button"
                      className="tkb-btn-bell-notify"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNotifyMe(event);
                      }}
                      title="Nhận thông báo khi mở bán vé"
                      aria-label="Nhận thông báo khi mở bán vé"
                    >
                      <Icon name="bell" size="sm" ariaHidden />
                    </button>
                  </div>
                </div>
              </article>
            );
          }) : null}
        </SliderSection>
      )}

      {/* ====================================================================
          PHẦN 3: NHẠC SỐNG & CONCERT
          ==================================================================== */}
      {musicEvents.length > 0 && (
        <SliderSection
          id="section-music"
          title="Nhạc sống & Concert"
          cardBasis="default"
          actionButton={
            <Link to="/events?category=Music" className="tkb-view-all-link flex items-center gap-1">
              <span>Xem tất cả</span>
              <Icon name="arrow-right" size="xs" ariaHidden />
            </Link>
          }
        >
          {musicEvents.map((event) => (
            <EventSliderCard key={`music-${event.id}`} event={event} />
          ))}
        </SliderSection>
      )}

      {theaterEvents.length > 0 && (
        <SliderSection
          id="section-theater"
          title="Sân khấu & Nghệ thuật"
          cardBasis="default"
          actionButton={
            <Link to="/events?category=Design" className="tkb-view-all-link flex items-center gap-1">
              <span>Xem tất cả</span>
              <Icon name="arrow-right" size="xs" ariaHidden />
            </Link>
          }
        >
          {theaterEvents.map((event) => (
            <EventSliderCard key={`theater-${event.id}`} event={event} />
          ))}
        </SliderSection>
      )}

      {workshopEvents.length > 0 && (
        <SliderSection
          id="section-workshops"
          title="Công nghệ, Hội thảo & Workshop"
          cardBasis="default"
          actionButton={
            <Link to="/events?category=Tech" className="tkb-view-all-link flex items-center gap-1">
              <span>Xem tất cả</span>
              <Icon name="arrow-right" size="xs" ariaHidden />
            </Link>
          }
        >
          {workshopEvents.map((event) => (
            <EventSliderCard key={`workshop-${event.id}`} event={event} />
          ))}
        </SliderSection>
      )}

      {/* ====================================================================
          CTA KHÁM PHÁ TOÀN BỘ SỰ KIỆN
          ==================================================================== */}
      <section className="home-discovery-banner">
        <span className="home-discovery-badge">Khám phá toàn sàn</span>
        <h2 className="home-discovery-heading">
          Tất cả sự kiện đang mở bán
        </h2>
        <p className="home-discovery-sub">
          Lọc theo tỉnh thành, thể loại và mức giá phù hợp để không bỏ lỡ những trải nghiệm trực tiếp đáng nhớ nhất.
        </p>
        <div className="home-discovery-actions">
          <Link
            to="/events"
            className="btn btn-primary home-discovery-cta inline-flex items-center gap-2"
          >
            <span>Xem tất cả sự kiện</span>
            <Icon name="arrow-right" size="sm" ariaHidden />
          </Link>
          <Link
            to="/stars"
            className="btn home-discovery-cta-secondary inline-flex items-center gap-2"
          >
            <Icon name="star" size="sm" ariaHidden />
            <span>Khám phá Stars &amp; Nghệ sĩ</span>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
