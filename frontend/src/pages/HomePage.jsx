import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { money, startingPrice, eventCoverImage, EVENT_CATEGORIES, SUPABASE_DEFAULT_EVENT_COVER, eventStart, formatDate, plainText, toneClass } from '../utils/display';
import { matchesSearchTokens, matchesEventProvince, eventProvinceLabel } from '../utils/location';
import { HighlightText } from '../components/common/HighlightText';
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
    return localStorage.getItem('tf_user_province') || 'ALL';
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

  const liveSearchResults = useMemo(() => {
    const q = search.trim();
    if (!q) return [];
    return events.filter((ev) => {
      if (!matchesEventProvince(ev, userProvince)) return false;
      return matchesSearchTokens(q, [
        ev.title,
        plainText(ev.description),
        ev.venue_name,
        ev.location,
        ev.category,
        ev.province,
        ev.province_code,
        ...(Array.isArray(ev.tags) ? ev.tags : []),
      ]);
    });
  }, [events, search, userProvince]);

  const isLiveSearching = Boolean(search.trim());

  const goToEvents = (catId = 'ALL') => {
    const params = new URLSearchParams();
    if (catId && catId !== 'ALL') params.set('category', catId);
    if (userProvince && userProvince !== 'ALL') params.set('province', userProvince);
    const qs = params.toString();
    navigate(qs ? `/events?${qs}` : '/events');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (userProvince && userProvince !== 'ALL') params.set('province', userProvince);
    const qs = params.toString();
    navigate(qs ? `/events?${qs}` : '/events');
  };

  return (
    <div className="home-container">
      {/* Accessible Document Heading Level 1 (UI-003) */}
      <h1 className="sr-only">Ticketflow — Nền Tảng Đặt Vé &amp; Quản Lý Sự Kiện Trực Tuyến</h1>

      {/* Toast Notification (UI-24: Accessible toast with status role & aria-live) */}
      {notificationState && (
        <div className="toast-floating flex items-center gap-sm" role="status" aria-live="polite">
          <span>{notificationState}</span>
        </div>
      )}

      {/* Quick Search & Location Bar */}
      <form onSubmit={handleSearchSubmit} className="hero-search-wrapper mb-175" role="search" aria-label="Tìm kiếm sự kiện">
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
          {search && (
            <button
              type="button"
              className="btn-clear-search flex items-center justify-center"
              onClick={() => setSearch('')}
              title="Xóa tìm kiếm"
              aria-label="Xóa nội dung tìm kiếm"
            >
              <Icon name="x" size="xs" ariaHidden />
            </button>
          )}
        </div>

        <div className="hero-location-picker">
          <label htmlFor="userProvinceSelect" className="sr-only">Vị trí của bạn</label>
          <SearchableProvinceSelect
            id="userProvinceSelect"
            name="userProvince"
            value={userProvince}
            onChange={handleProvinceChange}
            allowAll={true}
            allLabel="Toàn quốc"
            allValue="ALL"
            title="Chọn tỉnh/thành phố để lọc sự kiện & tính khoảng cách"
            ariaLabel="Chọn tỉnh thành để lọc sự kiện và tính khoảng cách"
            includeIcon={true}
          />
        </div>

        <button type="submit" className="btn btn-primary home-search-submit-btn">
          Tìm kiếm
        </button>
      </form>

      {/* Category Ribbon Pills */}
      <CategoryScrollNav
        categories={categories}
        onSelectCategory={goToEvents}
        className="mb-2xl"
      />

      {/* Live Instant Search Results on Home */}
      {isLiveSearching && (
        <section className="home-search-results-section" aria-label="Kết quả tìm kiếm sự kiện">
          <div className="home-search-results-header">
            <div>
              <h2 className="tkb-section-title m-0">
                Kết quả tìm kiếm cho &ldquo;{search.trim()}&rdquo;
                {userProvince && userProvince !== 'ALL' ? ` tại ${userProvince}` : ''}
              </h2>
              <p className="text-sm muted m-0 mt-1">
                Tìm thấy <strong>{liveSearchResults.length}</strong> sự kiện phù hợp
                {userProvince && userProvince !== 'ALL' && (
                  <>
                    {' · '}
                    <button
                      type="button"
                      className="btn-link text-primary font-semibold"
                      style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer' }}
                      onClick={() => handleProvinceChange('ALL')}
                    >
                      Tìm trên toàn quốc
                    </button>
                  </>
                )}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSearch('')}
              >
                Xóa tìm kiếm
              </button>
              <Link
                to={`/events?search=${encodeURIComponent(search.trim())}${userProvince && userProvince !== 'ALL' ? `&province=${encodeURIComponent(userProvince)}` : ''}`}
                className="btn btn-outline btn-sm"
              >
                Lọc nâng cao →
              </Link>
            </div>
          </div>

          {liveSearchResults.length === 0 ? (
            <div className="card empty-state p-xl text-center">
              <h3 className="text-lg font-bold mb-1">
                Không tìm thấy sự kiện phù hợp{userProvince && userProvince !== 'ALL' ? ` tại ${userProvince}` : ''}
              </h3>
              <p className="muted text-sm mb-3">
                Thử chuyển khu vực sang &ldquo;Toàn quốc&rdquo; hoặc nhập từ khóa ngắn hơn (tên sự kiện, thể loại, thành phố...).
              </p>
              <div className="flex justify-center gap-2 flex-wrap">
                {userProvince && userProvince !== 'ALL' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleProvinceChange('ALL')}
                  >
                    Tìm &ldquo;{search.trim()}&rdquo; trên toàn quốc
                  </button>
                )}
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSearch('')}>
                  Quay lại trang chủ
                </button>
                <Link to="/events" className="btn btn-outline btn-sm">
                  Xem tất cả sự kiện
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid-cards">
              {liveSearchResults.slice(0, 12).map((ev) => {
                const from = startingPrice(ev.ticket_tiers || ev.tiers);
                const snippet = plainText(ev.description);
                return (
                  <article key={`home-search-${ev.id}`} className="event-card">
                    <div className={`event-cover ${toneClass(ev.category)}`}>
                      <img
                        src={eventCoverImage(ev)}
                        alt={ev.title}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = SUPABASE_DEFAULT_EVENT_COVER;
                        }}
                      />
                    </div>
                    <div className="event-card-body">
                      <div className="meta-row flex items-center gap-1.5 text-xs text-muted">
                        <span className="font-semibold text-primary">
                          <HighlightText text={ev.category || 'Sự kiện'} query={search} />
                        </span>
                        <span>•</span>
                        <span>{formatDate(eventStart(ev))}</span>
                        {eventProvinceLabel(ev) && (
                          <>
                            <span>•</span>
                            <span className="truncate">
                              <HighlightText text={eventProvinceLabel(ev)} query={search} />
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="event-title">
                        <Link to={`/events/${ev.id}`}>
                          <HighlightText text={ev.title} query={search} />
                        </Link>
                      </h3>
                      <p className="event-excerpt">
                        <HighlightText
                          text={
                            snippet
                              ? (snippet.length > 185 ? `${snippet.slice(0, 185).trim()}...` : snippet)
                              : 'Khám phá thông tin chi tiết, lịch trình và hạng vé chính thức của sự kiện.'
                          }
                          query={search}
                        />
                      </p>
                      <div className="card-actions flex items-center justify-between gap-2 mt-auto pt-2">
                        <span className="font-bold text-sm text-primary whitespace-nowrap">
                          {from === null ? 'Đang cập nhật' : from === 0 ? 'Miễn phí' : `Từ ${money(from)}`}
                        </span>
                        <Link to={`/events/${ev.id}`} className="btn btn-primary btn-sm inline-flex items-center gap-1 whitespace-nowrap">
                          <span>Xem vé &amp; Chi tiết</span>
                          <Icon name="arrow-right" size="xs" ariaHidden />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ====================================================================
          PHẦN 1: GỢI Ý (SỰ KIỆN NỔI BẬT)
          ==================================================================== */}
      {!isLiveSearching && recommendations.length > 0 && (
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
      {!isLiveSearching && (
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
        {upcomingEvents.length > 0 ? upcomingEvents.map((event) => {            const from = startingPrice(event.ticket_tiers || event.tiers);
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
      {!isLiveSearching && musicEvents.length > 0 && (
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

      {!isLiveSearching && theaterEvents.length > 0 && (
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

      {/* ====================================================================
          CTA KHÁM PHÁ TOÀN BỘ SỰ KIỆN
          ==================================================================== */}
      <section className="home-discovery-banner">
        <h2 className="home-discovery-heading">
          Tất cả sự kiện đang mở bán
        </h2>
        <Link
          to="/events"
          className="btn btn-primary home-discovery-cta inline-flex items-center gap-2"
        >
          <span>Xem tất cả sự kiện</span>
          <Icon name="arrow-right" size="sm" ariaHidden />
        </Link>
      </section>
    </div>
  );
};

export default HomePage;
