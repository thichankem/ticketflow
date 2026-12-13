import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import {
  NEWS_CATEGORIES,
  getNewsCategoryMeta,
  newsCoverImage,
  getNewsFallbackCover,
  estimateReadingTime,
  formatRelativeTime,
  getInitials,
} from '../utils/display';
import { Icon } from '../components/ui/Icon';
import { VectorSpinner } from '../components/ui/VectorAnimation';
import { NewsPostForm } from '../components/news/NewsPostForm';
import { HighlightText } from '../components/common/HighlightText';
import { matchesSearchTokens } from '../utils/location';

export const NewsPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();

  const initialCategory = searchParams.get('category') || 'ALL';
  const initialEventId = searchParams.get('event_id') || '';
  const initialSearch = searchParams.get('search') || '';

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [activeEventId, setActiveEventId] = useState(initialEventId);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [submittedSearch, setSubmittedSearch] = useState(initialSearch);

  // Create Modal State
  const [showEditorModal, setShowEditorModal] = useState(false);

  const canPost = isAuthenticated && (user?.role === 'ORGANIZER' || user?.role === 'ADMIN');

  // Sync with URL changes
  useEffect(() => {
    setActiveCategory(searchParams.get('category') || 'ALL');
    setActiveEventId(searchParams.get('event_id') || '');
    const q = searchParams.get('search') || '';
    setSearchQuery(q);
    setSubmittedSearch(q);
  }, [searchParams]);

  // Close editor modal on Escape
  useEffect(() => {
    if (!showEditorModal) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowEditorModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showEditorModal]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.news.list({
        category: activeCategory !== 'ALL' ? activeCategory : undefined,
        event_id: activeEventId || undefined,
        limit: 200,
      });
      setPosts(res.posts || []);
    } catch (err) {
      setError(err.message || 'Không thể tải bảng tin tức');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [activeCategory, activeEventId]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return posts;
    return posts.filter((p) =>
      matchesSearchTokens(q, [p.title, p.summary, p.content, p.author_name, p.event_title])
    );
  }, [posts, searchQuery]);

  const updateUrlParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (!v || v === 'ALL') next.delete(k);
      else next.set(k, v);
    });
    setSearchParams(next, { replace: true });
  };

  const handleCategorySelect = (catId) => {
    setActiveCategory(catId);
    updateUrlParams({ category: catId });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSubmittedSearch(trimmed);
    updateUrlParams({ search: trimmed });
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSubmittedSearch('');
    updateUrlParams({ search: '' });
  };

  const handleClearEventFilter = () => {
    setActiveEventId('');
    updateUrlParams({ event_id: '' });
  };

  const handleResetAll = () => {
    setSearchQuery('');
    setSubmittedSearch('');
    setActiveCategory('ALL');
    setActiveEventId('');
    setSearchParams({}, { replace: true });
  };

  const activeEventTitle = useMemo(() => {
    if (!activeEventId) return '';
    return posts.find((p) => String(p.event_id) === String(activeEventId))?.event_title || `Sự kiện #${activeEventId}`;
  }, [activeEventId, posts]);

  const activeQuery = searchQuery.trim() || submittedSearch.trim();
  const showFeaturedHero = filteredPosts.length > 1 && !activeQuery && activeCategory === 'ALL' && !activeEventId;
  const featuredPost = showFeaturedHero ? filteredPosts[0] : null;
  const gridPosts = showFeaturedHero ? filteredPosts.slice(1) : filteredPosts;

  return (
    <div className="home-container pt-lg pb-4xl">
      {/* Breadcrumb Navigation */}
      <nav className="breadcrumb-nav" aria-label="Đường dẫn">
        <Link to="/" className="text-muted no-underline">{t('nav.explore', 'Trang chủ')}</Link>
        <span>/</span>
        <span className="text-ink font-semibold">{t('nav.news', 'Tin Tức')}</span>
      </nav>

      {/* Editorial Header */}
      <header className="news-hub-header">
        <div className="news-hub-header-copy">
          <span className="news-hub-eyebrow">Bản tin TicketFlow</span>
          <h1 className="news-hub-title">Tin tức, Lịch trình &amp; Cẩm nang Sự kiện</h1>
          <p className="news-hub-subtitle">
            Cập nhật thông báo chính thức từ Ban tổ chức, dàn nghệ sĩ khách mời, ưu đãi vé và hướng dẫn check-in nhanh.
          </p>
        </div>

        {canPost && (
          <button
            type="button"
            className="btn btn-primary flex items-center gap-1.5 font-semibold"
            onClick={() => setShowEditorModal(true)}
          >
            <Icon name="plus" size="xs" ariaHidden />
            <span>Đăng bài viết mới</span>
          </button>
        )}
      </header>

      {/* Search & Category Filter Bar */}
      <div className="news-controls-stack">
        <form onSubmit={handleSearchSubmit} className="hero-search-wrapper mb-0" role="search" aria-label="Tìm kiếm tin tức">
          <div className="hero-search-field">
            <Icon name="search" size="md" className="search-icon" ariaHidden />
            <label htmlFor="news-search-input" className="sr-only">Tìm kiếm tin tức</label>
            <input
              id="news-search-input"
              type="search"
              className="hero-search-input"
              placeholder={t('news.search_placeholder', 'Tìm bài viết theo tiêu đề, tên sự kiện hoặc ban tổ chức...')}
              aria-label={t('news.search_placeholder', 'Tìm bài viết theo tiêu đề, tên sự kiện hoặc ban tổ chức...')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="btn-clear-search flex items-center justify-center"
                onClick={handleClearSearch}
                title="Xóa tìm kiếm"
                aria-label="Xóa nội dung tìm kiếm"
              >
                <Icon name="x" size="xs" ariaHidden />
              </button>
            )}
          </div>
          <button type="submit" className="btn btn-primary news-search-submit-btn">
            Tìm kiếm
          </button>
        </form>

        {/* Category Filter Pills */}
        <div className="news-category-pills" role="tablist" aria-label="Lọc theo chuyên mục tin tức">
          {NEWS_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`news-category-pill ${isActive ? 'is-active' : ''}`}
                onClick={() => handleCategorySelect(cat.id)}
              >
                <Icon name={cat.icon} size="xs" ariaHidden />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Event Filter Strip */}
        {activeEventId && (
          <div className="news-active-filter-bar">
            <div className="flex items-center gap-2 flex-wrap">
              <Icon name="calendar" size="xs" className="text-primary" ariaHidden />
              <span>
                Đang lọc tin tức thuộc sự kiện: <strong>{activeEventTitle}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link to={`/events/${activeEventId}`} className="btn btn-outline btn-xs">
                Xem sự kiện
              </Link>
              <button type="button" className="btn btn-secondary btn-xs" onClick={handleClearEventFilter}>
                Xem tất cả tin
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Results Meta */}
      {!loading && !error && filteredPosts.length > 0 && (
        <div className="news-results-meta">
          <span>
            {activeQuery
              ? `Tìm thấy ${filteredPosts.length} bài viết cho "${activeQuery}"`
              : `Hiển thị ${filteredPosts.length} bài viết`}
          </span>
        </div>
      )}

      {/* Main Content Area */}
      {loading ? (
        <div className="loading-state card p-12 text-center flex flex-col items-center justify-center">
          <VectorSpinner size={40} />
          <p className="muted mt-4">Đang tải bảng tin và thông báo mới nhất...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error mb-lg">
          {error}. <button type="button" onClick={fetchPosts} className="underline font-bold ml-2">Thử lại</button>
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="card empty-state text-center p-12 my-8">
          <div className="empty-state-icon mx-auto mb-3 text-muted">
            <Icon name="newspaper" size="xl" ariaHidden />
          </div>
          <h2 className="text-xl font-bold mb-2">Không tìm thấy bài viết phù hợp</h2>
          <p className="text-sm muted max-w-md mx-auto mb-4">
            {activeQuery || activeCategory !== 'ALL' || activeEventId
              ? 'Không có bài viết nào khớp với bộ lọc hiện tại. Hãy thử từ khóa khác hoặc xem toàn bộ bản tin.'
              : 'Hiện chưa có bài viết nào. Hãy quay lại sau để cập nhật thông báo mới nhất từ Ban tổ chức!'}
          </p>
          {(activeQuery || activeCategory !== 'ALL' || activeEventId) && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleResetAll}>
              Xem tất cả bài viết
            </button>
          )}
        </div>
      ) : (
        <div className="news-hub-content">
          {/* Featured Hero Article */}
          {featuredPost && (() => {
            const catMeta = getNewsCategoryMeta(featuredPost.category);
            const readingMins = estimateReadingTime(featuredPost);
            return (
              <article className="news-featured-hero">
                <Link to={`/news/${featuredPost.id}`} className="news-featured-media">
                  <img
                    src={newsCoverImage(featuredPost)}
                    alt={featuredPost.title}
                    className="news-featured-img"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = getNewsFallbackCover(featuredPost);
                    }}
                  />
                  <div className="news-featured-badges">
                    {featuredPost.is_pinned && (
                      <span className="news-pin-pill">
                        <Icon name="star" size="xs" ariaHidden />
                        <span>Nổi bật</span>
                      </span>
                    )}
                    <span className={`badge ${catMeta.tone || 'badge-primary'}`}>
                      {catMeta.label}
                    </span>
                  </div>
                </Link>

                <div className="news-featured-copy">
                  <div className="news-editorial-meta">
                    <span>{formatRelativeTime(featuredPost.created_at, true)}</span>
                    <span aria-hidden="true">•</span>
                    <span>{readingMins} phút đọc</span>
                    <span aria-hidden="true">•</span>
                    <span className="inline-flex items-center gap-1">
                      <Icon name="eye" size="xs" ariaHidden />
                      <span>{featuredPost.views_count || 0}</span>
                    </span>
                  </div>

                  <h2 className="news-featured-title">
                    <Link to={`/news/${featuredPost.id}`}>{featuredPost.title}</Link>
                  </h2>

                  <p className="news-featured-summary">
                    {featuredPost.summary || featuredPost.content}
                  </p>

                  {featuredPost.event_id && featuredPost.event_title && (
                    <Link to={`/events/${featuredPost.event_id}`} className="news-event-pill">
                      <Icon name="calendar" size="xs" ariaHidden />
                      <span>Sự kiện: {featuredPost.event_title}</span>
                    </Link>
                  )}

                  <div className="news-featured-footer">
                    <div className="news-author-chip">
                      <span className="news-author-initials" aria-hidden="true">
                        {getInitials(featuredPost.author_name, 'TF')}
                      </span>
                      <span className="news-author-label">{featuredPost.author_name}</span>
                    </div>

                    <Link to={`/news/${featuredPost.id}`} className="btn btn-primary btn-sm inline-flex items-center gap-1.5">
                      <span>Đọc bài viết</span>
                      <Icon name="arrow-right" size="xs" ariaHidden />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })()}

          {/* Editorial Grid */}
          {gridPosts.length > 0 && (
            <div className="news-editorial-grid">
              {gridPosts.map((post) => {
                const catMeta = getNewsCategoryMeta(post.category);
                const readingMins = estimateReadingTime(post);
                return (
                  <article key={post.id} className="news-editorial-card">
                    <Link to={`/news/${post.id}`} className="news-editorial-cover-wrap">
                      <img
                        src={newsCoverImage(post)}
                        alt={post.title}
                        className="news-editorial-cover"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = getNewsFallbackCover(post);
                        }}
                      />
                      <span className={`badge ${catMeta.tone || 'badge-primary'} news-cover-badge`}>
                        {catMeta.label}
                      </span>
                    </Link>

                    <div className="news-editorial-body">
                      <div className="news-editorial-meta">
                        <span>{formatRelativeTime(post.created_at, true)}</span>
                        <span aria-hidden="true">•</span>
                        <span>{readingMins} phút đọc</span>
                        <span aria-hidden="true">•</span>
                        <span className="inline-flex items-center gap-1">
                          <Icon name="eye" size="xs" ariaHidden />
                          <span>{post.views_count || 0}</span>
                        </span>
                      </div>

                      <h2 className="news-editorial-title">
                        <Link to={`/news/${post.id}`}>
                          <HighlightText text={post.title} query={activeQuery} />
                        </Link>
                      </h2>

                      <p className="news-editorial-summary">
                        <HighlightText text={post.summary || post.content} query={activeQuery} />
                      </p>

                      <div className="news-editorial-footer">
                        {post.event_id && post.event_title ? (
                          <Link
                            to={`/events/${post.event_id}`}
                            className="news-event-pill"
                            title={`Xem sự kiện ${post.event_title}`}
                          >
                            <Icon name="calendar" size="xs" ariaHidden />
                            <span>
                              <HighlightText text={post.event_title} query={activeQuery} />
                            </span>
                          </Link>
                        ) : (
                          <div className="news-author-chip">
                            <span className="news-author-initials" aria-hidden="true">
                              {getInitials(post.author_name, 'TF')}
                            </span>
                            <span className="news-author-label">
                              <HighlightText text={post.author_name} query={activeQuery} />
                            </span>
                          </div>
                        )}

                        <Link
                          to={`/news/${post.id}`}
                          className="news-read-more-link"
                          aria-label={`Đọc bài viết ${post.title}`}
                        >
                          <span>Đọc tiếp</span>
                          <Icon name="arrow-right" size="xs" ariaHidden />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* CREATE POST MODAL */}
      {showEditorModal && (
        <div className="news-editor-backdrop" onClick={() => setShowEditorModal(false)}>
          <div
            className="news-editor-modal news-editor-modal-wide card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="editor-modal-title"
          >
            <div className="modal-header flex items-center justify-between pb-3 border-b">
              <h2 id="editor-modal-title" className="text-lg font-bold m-0 flex items-center gap-2">
                <Icon name="newspaper" size="sm" className="text-primary" ariaHidden />
                <span>Đăng Bài Viết Tin Tức Mới</span>
              </h2>
              <button
                type="button"
                className="btn-modal-close"
                onClick={() => setShowEditorModal(false)}
                aria-label="Đóng hộp thoại"
              >
                <Icon name="close" size="sm" ariaHidden />
              </button>
            </div>

            <div className="news-editor-modal-scroll">
              <NewsPostForm
                compact
                onCancel={() => setShowEditorModal(false)}
                onSuccess={(createdPost) => {
                  setShowEditorModal(false);
                  toast.success('Đã đăng bài viết mới thành công!', 'Tin tức');
                  if (createdPost?.id) {
                    navigate(`/news/${createdPost.id}`);
                  } else {
                    fetchPosts();
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewsPage;
