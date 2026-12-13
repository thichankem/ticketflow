import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { formatFollowers, starAvatarImage, starCoverImage, SUPABASE_DEFAULT_STAR_AVATAR, SUPABASE_DEFAULT_STAR_COVER } from '../utils/display';
import { matchesSearchTokens } from '../utils/location';
import { HighlightText } from '../components/common/HighlightText';
import { Icon } from '../components/ui/Icon';
import { VectorSpinner } from '../components/ui/VectorAnimation';

const ROLE_FILTERS = [
  { id: 'ALL', label: 'Tất cả vai trò' },
  { id: 'ARTIST', label: 'Nghệ sĩ solo' },
  { id: 'BAND', label: 'Ban nhạc' },
  { id: 'ORGANIZER', label: 'Ban tổ chức' },
];

export const StarsPage = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [stars, setStars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState('ALL'); // 'ALL' | 'ARTIST' | 'BAND' | 'ORGANIZER'
  const [followedStars, setFollowedStars] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('tf_followed_stars') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let isMounted = true;
    const fetchStars = async () => {
      try {
        setLoading(true);
        const res = await api.stars.list({
          role: selectedRole !== 'ALL' ? selectedRole : '',
          limit: 100,
        });
        if (isMounted) {
          setStars(res.stars || []);
        }
      } catch (err) {
        console.error('Failed to load stars:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchStars();
    return () => {
      isMounted = false;
    };
  }, [selectedRole]);

  const filteredStars = useMemo(() => {
    if (!search.trim()) return stars;
    return stars.filter((star) =>
      matchesSearchTokens(search, [star.name, star.genre, star.bio, star.role_type])
    );
  }, [stars, search]);

  const handleToggleFollow = async (star, e) => {
    e.preventDefault();
    e.stopPropagation();

    const starId = star.id;
    const isCurrentlyFollowed = followedStars.includes(starId);
    const nextFollowed = isCurrentlyFollowed
      ? followedStars.filter((id) => id !== starId)
      : [...followedStars, starId];

    setFollowedStars(nextFollowed);
    try {
      localStorage.setItem('tf_followed_stars', JSON.stringify(nextFollowed));
    } catch {}

    // Optimistically update star follower count
    setStars((prev) =>
      prev.map((s) => {
        if (s.id === starId) {
          const delta = isCurrentlyFollowed ? -1 : 1;
          return { ...s, followers_count: Math.max(0, (s.followers_count || 0) + delta) };
        }
        return s;
      })
    );

    try {
      await api.stars.toggleFollow(starId);
    } catch (err) {
      console.error('Follow sync error:', err);
    }
  };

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
      {loading ? (
        <div className="card loading-state flex flex-col items-center justify-center p-12 text-center my-8">
          <VectorSpinner size={36} />
          <p className="muted mt-3">Đang tải danh sách nghệ sĩ và lịch hoạt động...</p>
        </div>
      ) : filteredStars.length === 0 ? (
        <div className="card empty-state text-center p-12 my-8">
          <div className="empty-state-icon mx-auto mb-3">
            <Icon name="star" size="xl" className="text-muted" ariaHidden />
          </div>
          <h3 className="text-lg font-bold mb-2">
            {t('stars.empty_search', 'Không tìm thấy nghệ sĩ nào khớp với từ khóa tìm kiếm.')}
          </h3>
          <p className="text-sm muted mb-4">Hãy thử tìm với tên gọi khác hoặc chọn xem tất cả thể loại.</p>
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
        <section className="stars-grid-section my-8" aria-label="Danh sách nghệ sĩ">
          {/* Sub Toolbar: Role Filter Tabs & Count */}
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
              <span>Hiển thị <strong>{filteredStars.length}</strong> gương mặt nổi bật</span>
            </div>
          </div>

          <div className="stars-grid">
            {filteredStars.map((star) => {
              const isFollowed = followedStars.includes(star.id);
              const eventsCount = star.events?.length || 0;

              return (
                <article key={star.id} className="star-card">
                  {/* Card Cover Banner */}
                  <div className="star-card-cover">
                    <img
                      src={starCoverImage(star)}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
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
                        loading="lazy"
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
        </section>
      )}
    </div>
  );
};

export default StarsPage;
