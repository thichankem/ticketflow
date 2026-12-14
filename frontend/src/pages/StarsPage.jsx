import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import {
  STARS_CATALOG_CACHE_KEY,
  fetchWithSWR,
  getSwrEntry,
  prefetchStarDetailRoute,
} from '../utils/swrCache';
import { useLanguage } from '../context/LanguageContext';
import { formatFollowers, starAvatarImage, starCoverImage, SUPABASE_DEFAULT_STAR_AVATAR, SUPABASE_DEFAULT_STAR_COVER } from '../utils/display';
import { matchesSearchTokens } from '../utils/location';
import { HighlightText } from '../components/common/HighlightText';
import { Icon } from '../components/ui/Icon';

const ROLE_FILTERS = [
  { id: 'ALL', label: 'Tất cả vai trò' },
  { id: 'ARTIST', label: 'Nghệ sĩ solo' },
  { id: 'BAND', label: 'Ban nhạc' },
  { id: 'ORGANIZER', label: 'Ban tổ chức' },
];

const SKELETON_COUNT = 8;

const StarCardSkeleton = () => (
  <article className="star-card star-skeleton-card" aria-hidden="true">
    <div className="star-card-cover star-skeleton-block" />
    <div className="star-card-body">
      <div className="star-avatar-wrap star-skeleton-avatar" />
      <div className="star-meta-header flex flex-col items-center gap-2">
        <div className="star-skeleton-pill" style={{ width: '58%' }} />
        <div className="star-skeleton-pill" style={{ width: '36%', height: '14px' }} />
      </div>
      <div className="star-skeleton-line mb-2" style={{ width: '92%' }} />
      <div className="star-skeleton-line mb-4" style={{ width: '74%' }} />
      <div className="star-stats-row">
        <div className="star-stat-item flex flex-col items-center gap-1">
          <div className="star-skeleton-pill" style={{ width: '48px', height: '20px' }} />
          <div className="star-skeleton-line" style={{ width: '68px', height: '12px' }} />
        </div>
        <div className="star-stat-sep" />
        <div className="star-stat-item flex flex-col items-center gap-1">
          <div className="star-skeleton-pill" style={{ width: '32px', height: '20px' }} />
          <div className="star-skeleton-line" style={{ width: '46px', height: '12px' }} />
        </div>
      </div>
      <div className="star-actions-row">
        <div className="star-skeleton-block" style={{ height: '40px', borderRadius: '12px' }} />
      </div>
    </div>
  </article>
);

export const StarsPage = () => {
  const { t } = useLanguage();

  const initialCatalog = useMemo(() => getSwrEntry(STARS_CATALOG_CACHE_KEY, 300000), []);
  const [stars, setStars] = useState(() => initialCatalog?.data?.stars || []);
  const [catalogTotal, setCatalogTotal] = useState(() => Number(initialCatalog?.data?.total || 0));
  const [loading, setLoading] = useState(() => !initialCatalog?.data?.stars);
  const [search, setSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState('ALL'); // 'ALL' | 'ARTIST' | 'BAND' | 'ORGANIZER'
  const detailChunkPrefetchedRef = useRef(false);

  const shouldFilterClientSide = catalogTotal === 0 || catalogTotal <= 100;
  const activeServerRoleKey = shouldFilterClientSide ? 'ALL' : selectedRole;

  useEffect(() => {
    let isMounted = true;
    const useFullCatalog = activeServerRoleKey === 'ALL';
    const cacheKey = useFullCatalog ? STARS_CATALOG_CACHE_KEY : `stars:list:${activeServerRoleKey}`;
    const existing = getSwrEntry(cacheKey, 300000);

    if (existing?.data?.stars && useFullCatalog) {
      setStars(existing.data.stars);
      setCatalogTotal(Number(existing.data.total || existing.data.stars.length || 0));
      setLoading(false);
    } else if (!existing && stars.length === 0) {
      setLoading(true);
    }

    const endpoint = useFullCatalog
      ? '/stars?limit=100'
      : `/stars?role=${encodeURIComponent(activeServerRoleKey)}&limit=100`;

    fetchWithSWR(
      cacheKey,
      () => api.get(endpoint, existing?.data ? { priority: 'low' } : undefined),
      { ttlMs: 30000 }
    )
      .then((res) => {
        if (!isMounted) return;
        const list = res?.stars || [];
        setStars(list);
        if (useFullCatalog) {
          setCatalogTotal(Number(res?.total || list.length || 0));
        }
      })
      .catch((err) => {
        console.error('Failed to load stars:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [activeServerRoleKey]);

  const handlePrefetchStar = useCallback((star) => {
    if (!detailChunkPrefetchedRef.current) {
      detailChunkPrefetchedRef.current = true;
      import('./StarDetailPage').catch(() => {});
    }
    prefetchStarDetailRoute(api, star?.slug || star?.id);
  }, []);

  const filteredStars = useMemo(() => {
    const roleMatched =
      selectedRole === 'ALL'
        ? stars
        : stars.filter((star) => String(star.role_type || '').toUpperCase() === selectedRole);

    if (!search.trim()) return roleMatched;
    return roleMatched.filter((star) =>
      matchesSearchTokens(search, [star.name, star.genre, star.bio, star.role_type])
    );
  }, [stars, search, selectedRole]);

  return (
    <div className="home-container pt-lg pb-4xl">
      {/* Breadcrumb Navigation - Unified across Ticketflow */}
      <nav className="breadcrumb-nav" aria-label="Đường dẫn trang">
        <Link to="/" className="text-muted no-underline">{t('nav.explore', 'Trang chủ')}</Link>
        <span>/</span>
        <span className="text-ink font-semibold">{t('nav.stars', 'Stars')}</span>
      </nav>

      {/* Hero Header */}
      <header className="stars-hero-banner">
        <h1 className="stars-hero-title">{t('stars.page_title', 'Khám Phá Stars & Nghệ Sĩ')}</h1>

        {/* Search Bar */}
        <div className="stars-search-box mt-6">
          <div className="stars-search-input-wrap">
            <input
              type="search"
              className="stars-search-input"
              placeholder={t('stars.search_placeholder', 'Tìm kiếm nghệ sĩ, ban nhạc, ca sĩ hoặc thể loại...')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Tìm kiếm nghệ sĩ"
            />
            <Icon name="search" size={20} className="stars-search-icon" ariaHidden />
            {search && (
              <button
                type="button"
                className="stars-search-clear"
                onClick={() => setSearch('')}
                aria-label="Xóa từ khóa tìm kiếm"
              >
                <Icon name="x" size="sm" ariaHidden />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <section className="stars-grid-section my-8" aria-label="Danh sách nghệ sĩ">
        {/* Sub Toolbar: Role Filter Tabs & Count (always interactive, 0ms local switching) */}
        <div className="stars-toolbar">
          <div className="stars-role-tabs" role="tablist" aria-label="Lọc theo vai trò">
            {ROLE_FILTERS.map((r) => (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={selectedRole === r.id}
                className={`stars-role-tab ${selectedRole === r.id ? 'active' : ''}`}
                onClick={() => setSelectedRole(r.id)}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="stars-count-badge">
            <span><strong>{loading ? '...' : filteredStars.length}</strong> nghệ sĩ</span>
          </div>
        </div>

        {loading ? (
          <div className="stars-grid" aria-busy="true" aria-label="Đang tải danh sách nghệ sĩ">
            {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
              <StarCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredStars.length === 0 ? (
          <div className="card empty-state text-center p-12 my-8">
            <div className="empty-state-icon mx-auto mb-3">
              <Icon name="star" size="xl" className="text-muted" ariaHidden />
            </div>
            <h3 className="text-lg font-bold mb-4">
              {t('stars.empty_search', 'Không tìm thấy nghệ sĩ nào khớp với từ khóa tìm kiếm.')}
            </h3>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSearch('');
                setSelectedRole('ALL');
              }}
            >
              Đặt lại bộ lọc
            </button>
          </div>
        ) : (
          <div className="stars-grid">
            {filteredStars.map((star, idx) => {
              const eventsCount = star.events_count ?? star.events?.length ?? 0;
              const isAboveFold = idx < 4;
              const isLcpCandidate = idx < 2;
              const isDeferredRender = idx >= 8;

              return (
                <article
                  key={star.id}
                  className={`star-card${isDeferredRender ? ' star-card-deferred' : ''}`}
                  onMouseEnter={() => handlePrefetchStar(star)}
                  onFocus={() => handlePrefetchStar(star)}
                >
                  {/* Card Cover Banner */}
                  <div className="star-card-cover">
                    <img
                      src={starCoverImage(star)}
                      alt=""
                      aria-hidden="true"
                      width={320}
                      height={120}
                      decoding="async"
                      {...(isLcpCandidate ? { fetchpriority: 'high' } : {})}
                      {...(!isAboveFold ? { loading: 'lazy' } : {})}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = SUPABASE_DEFAULT_STAR_COVER;
                      }}
                    />
                    <div className="star-card-cover-overlay" />
                  </div>

                  {/* Card Body */}
                  <div className="star-card-body">
                    {/* Centered Floating Avatar */}
                    <div className="star-avatar-wrap">
                      <img
                        src={starAvatarImage(star)}
                        alt={star.name}
                        className="star-avatar-img"
                        width={80}
                        height={80}
                        decoding="async"
                        {...(!isAboveFold ? { loading: 'lazy' } : {})}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = SUPABASE_DEFAULT_STAR_AVATAR;
                        }}
                      />
                    </div>

                    {/* Star Info */}
                    <div className="star-meta-header">
                      <div className="star-name-row">
                        <Link to={`/stars/${star.slug || star.id}`} className="star-name-link">
                          <h2 className="star-name">
                            <HighlightText text={star.name} query={search} />
                          </h2>
                        </Link>
                        {star.verified && (
                          <span className="star-tick-icon" title="Đã xác thực">
                            <Icon name="check" size={12} ariaHidden />
                          </span>
                        )}
                      </div>
                      <div className="star-role-text text-xs text-muted">
                        <span>
                          <HighlightText
                            text={star.genre || (star.role_type === 'ORGANIZER' ? 'Ban tổ chức' : 'Nghệ sĩ')}
                            query={search}
                          />
                        </span>
                      </div>
                    </div>

                    {star.bio && (
                      <p className="star-bio-excerpt">
                        <HighlightText text={star.bio} query={search} />
                      </p>
                    )}

                    {/* Stats Row */}
                    <div className="star-stats-row">
                      <div className="star-stat-item">
                        <span className="star-stat-val">{formatFollowers(star.followers_count)}</span>
                        <span className="star-stat-lbl">Người theo dõi</span>
                      </div>
                      <div className="star-stat-sep" />
                      <div className="star-stat-item">
                        <span className="star-stat-val highlight">{eventsCount}</span>
                        <span className="star-stat-lbl">Sự kiện</span>
                      </div>
                    </div>

                    {/* Action Controls */}
                    <div className="star-actions-row">
                      <Link
                        to={`/stars/${star.slug || star.id}`}
                        className="star-view-btn star-view-btn-full"
                        aria-label={`Xem lịch hoạt động của ${star.name}`}
                      >
                        <span>{t('stars.activity_schedule', 'Lịch hoạt động & sự kiện')}</span>
                        <Icon name="chevron-right" size="xs" ariaHidden className="star-view-arrow" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default StarsPage;
