import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { eventStart, formatDate, money, plainText, startingPrice, toneClass, eventCoverImage, EVENT_CATEGORIES, SUPABASE_DEFAULT_EVENT_COVER } from '../utils/display';
import { Icon } from '../components/ui/Icon';
import { EmptyStateIllustration } from '../components/ui/EmptyStateIllustration';
import CategoryScrollNav from '../components/common/CategoryScrollNav';
import { SearchableProvinceSelect } from '../components/common/SearchableProvinceSelect';

const CATEGORIES = EVENT_CATEGORIES;

export const EventsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Initial state from URL params
  const initialCategory = searchParams.get('category') || 'ALL';
  const initialSearch = searchParams.get('search') || searchParams.get('q') || '';
  const initialProvince = searchParams.get('province') || 'ALL';

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Sorting
  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedProvinceFilter, setSelectedProvinceFilter] = useState(initialProvince);
  const [sortBy, setSortBy] = useState('date_asc'); // 'date_asc' | 'date_desc' | 'price_asc' | 'price_desc' | 'title_asc'
  const [visibleCount, setVisibleCount] = useState(12);

  // Toast feedback
  const [notificationState, setNotificationState] = useState(null);

  const showToast = (message) => {
    setNotificationState(message);
    setTimeout(() => {
      setNotificationState(null);
    }, 2500);
  };

  // UI-17: Sync state when URL params change from external navigation
  useEffect(() => {
    const cat = searchParams.get('category') || 'ALL';
    const q = searchParams.get('search') || searchParams.get('q') || '';
    const prov = searchParams.get('province') || 'ALL';
    setSelectedCategory(cat);
    setSearch(q);
    setSelectedProvinceFilter(prov);
  }, [searchParams]);

  // Sync params with URL when filter changes
  const updateUrlParam = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (!value || value === 'ALL') {
      nextParams.delete(key);
    } else {
      nextParams.set(key, value);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    setVisibleCount(12);
    updateUrlParam('category', catId);
  };

  const handleSearchChange = (val) => {
    setSearch(val);
    setVisibleCount(12);
    updateUrlParam('search', val);
  };

  const handleProvinceChange = (prov) => {
    setSelectedProvinceFilter(prov);
    setVisibleCount(12);
    updateUrlParam('province', prov);
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('ALL');
    setSelectedProvinceFilter('ALL');
    setSortBy('date_asc');
    setVisibleCount(12);
    setSearchParams({}, { replace: true });
  };

  // Fetch events
  useEffect(() => {
    let isMounted = true;
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const res = await api.events.list();
        if (isMounted) {
          const list = Array.isArray(res) ? res : res?.events || [];
          setEvents(list);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Không thể tải danh sách sự kiện.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchEvents();
    return () => {
      isMounted = false;
    };
  }, []);

  // Filter & Sort Logic
  const filteredEvents = useMemo(() => {
    let list = events.filter((ev) => {
      const query = search.trim().toLowerCase();
      const matchesSearch =
        !query ||
        (ev.title && ev.title.toLowerCase().includes(query)) ||
        (ev.description && ev.description.toLowerCase().includes(query)) ||
        (ev.location && ev.location.toLowerCase().includes(query));

      const matchesCategory =
        selectedCategory === 'ALL' ||
        (ev.category && ev.category.toLowerCase() === selectedCategory.toLowerCase());

      const matchesProvince =
        selectedProvinceFilter === 'ALL' ||
        (ev.province_code && ev.province_code.toLowerCase() === selectedProvinceFilter.toLowerCase()) ||
        (ev.province && ev.province.toLowerCase() === selectedProvinceFilter.toLowerCase()) ||
        (ev.location && ev.location.toLowerCase().includes(selectedProvinceFilter.toLowerCase()));

      return matchesSearch && matchesCategory && matchesProvince;
    });

    // Sorting
    list = [...list].sort((a, b) => {
      if (sortBy === 'date_asc') {
        const da = new Date(eventStart(a) || 0).getTime();
        const db = new Date(eventStart(b) || 0).getTime();
        return da - db;
      }
      if (sortBy === 'date_desc') {
        const da = new Date(eventStart(a) || 0).getTime();
        const db = new Date(eventStart(b) || 0).getTime();
        return db - da;
      }
      if (sortBy === 'price_asc') {
        const pa = startingPrice(a.ticket_tiers || a.tiers) ?? 999999999;
        const pb = startingPrice(b.ticket_tiers || b.tiers) ?? 999999999;
        return pa - pb;
      }
      if (sortBy === 'price_desc') {
        const pa = startingPrice(a.ticket_tiers || a.tiers) ?? -1;
        const pb = startingPrice(b.ticket_tiers || b.tiers) ?? -1;
        return pb - pa;
      }
      if (sortBy === 'title_asc') {
        return (a.title || '').localeCompare(b.title || '');
      }
      return 0;
    });

    return list;
  }, [events, search, selectedCategory, selectedProvinceFilter, sortBy]);

  const displayedEvents = filteredEvents.slice(0, visibleCount);

  const getCategoryLabel = (cat) => {
    if (!cat) return 'Sự kiện';
    const found = CATEGORIES.find((c) => c.id.toLowerCase() === cat.toLowerCase());
    if (found) return found.label;
    return cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase();
  };

  return (
    <div className="home-container pt-lg pb-4xl">
      {/* Toast Notification (UI-24: Accessible toast) */}
      {notificationState && (
        <div className="toast-floating flex items-center gap-sm" role="status" aria-live="polite">
          <span>{notificationState}</span>
        </div>
      )}

      {/* Breadcrumb Navigation */}
      <nav className="breadcrumb-nav">
        <Link to="/" className="text-muted no-underline">Trang chủ</Link>
        <span>/</span>
        <span className="text-ink font-semibold">Tất cả sự kiện</span>
      </nav>

      {/* Search Bar & Quick Filters */}
      <div className="hero-search-wrapper mb-175">
        <div className="hero-search-field">
          <Icon name="search" size="md" className="search-icon" ariaHidden />
          <label htmlFor="events-search-input" className="sr-only">Tìm kiếm sự kiện</label>
          <input
            id="events-search-input"
            type="search"
            className="hero-search-input"
            placeholder="Tìm theo tên sự kiện, nghệ sĩ, ca sĩ, ban nhạc hoặc địa điểm..."
            aria-label="Tìm theo tên sự kiện, nghệ sĩ, ca sĩ, ban nhạc hoặc địa điểm..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
          {search && (
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              className="btn-clear-search flex items-center justify-center"
              title="Xóa tìm kiếm"
              aria-label="Xóa nội dung tìm kiếm"
            >
              <Icon name="x" size="xs" ariaHidden />
            </button>
          )}
        </div>

        <div className="hero-location-picker">
          <label htmlFor="events-province-select" className="sr-only">Lọc theo tỉnh thành</label>
          <SearchableProvinceSelect
            id="events-province-select"
            name="eventsProvince"
            value={selectedProvinceFilter}
            onChange={(e) => handleProvinceChange(e.target.value)}
            allowAll={true}
            allLabel="Toàn quốc (Tất cả tỉnh/thành)"
            allValue="ALL"
            title="Lọc sự kiện theo tỉnh/thành"
            ariaLabel="Lọc sự kiện theo tỉnh thành"
            includeIcon={true}
          />
        </div>
      </div>

      {/* Category Pills Navigation */}
      <CategoryScrollNav
        categories={CATEGORIES}
        selectedCategory={selectedCategory}
        onSelectCategory={handleCategoryChange}
        className="mb-xl"
        ariaLabel="Lọc theo thể loại sự kiện"
      />

      {/* Catalog Header Section Matching Screenshot */}
      <div className="section-header-row section-header-flex">
        <div>
          <h1
            className="section-title catalog-title"
          >
            {selectedCategory === 'ALL'
              ? 'Tất cả sự kiện đang mở bán'
              : `Sự kiện: ${CATEGORIES.find((c) => c.id === selectedCategory)?.label || selectedCategory}`}
          </h1>
          <p
            className="results-count results-count-text"
          >
            Tìm thấy {filteredEvents.length} sự kiện
          </p>
        </div>

        <div className="flex items-center gap-md flex-wrap">
          {/* Sorting Dropdown */}
          <div className="flex items-center gap-xs">
            <label htmlFor="events-sort-select" className="muted text-sm font-semibold">Sắp xếp:</label>
            <select
              id="events-sort-select"
              className="select select-compact"
              aria-label="Sắp xếp danh sách sự kiện"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="date_asc">Sắp diễn ra</option>
              <option value="date_desc">Mới cập nhật</option>
              <option value="price_asc">Giá vé: Thấp đến Cao</option>
              <option value="price_desc">Giá vé: Cao đến Thấp</option>
              <option value="title_asc">Tên A-Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading state with Shimmer Skeletons */}
      {loading && (
        <div className="tf-skeleton-grid tf-skeleton-grid-3" aria-busy="true" aria-label="Đang tải danh sách sự kiện">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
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
      )}

      {/* Active Filters Summary Bar */}
      {!loading && (search || selectedCategory !== 'ALL' || selectedProvinceFilter !== 'ALL') && (
        <div className="events-active-filters" aria-label="Bộ lọc đang áp dụng">
          <span className="events-active-filters-label">Đang lọc:</span>
          {selectedCategory !== 'ALL' && (
            <span className="events-filter-chip">
              <span>{getCategoryLabel(selectedCategory)}</span>
              <button type="button" onClick={() => handleCategoryChange('ALL')} aria-label="Xóa lọc thể loại">
                <Icon name="x" size="xs" ariaHidden />
              </button>
            </span>
          )}
          {selectedProvinceFilter !== 'ALL' && (
            <span className="events-filter-chip">
              <Icon name="map-pin" size="xs" ariaHidden />
              <span>{selectedProvinceFilter}</span>
              <button type="button" onClick={() => handleProvinceChange('ALL')} aria-label="Xóa lọc tỉnh thành">
                <Icon name="x" size="xs" ariaHidden />
              </button>
            </span>
          )}
          {search && (
            <span className="events-filter-chip">
              <Icon name="search" size="xs" ariaHidden />
              <span>&ldquo;{search}&rdquo;</span>
              <button type="button" onClick={() => handleSearchChange('')} aria-label="Xóa từ khóa tìm kiếm">
                <Icon name="x" size="xs" ariaHidden />
              </button>
            </span>
          )}
          <button type="button" className="events-filter-reset-link" onClick={handleResetFilters}>
            Xóa tất cả
          </button>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="alert alert-error">
          Không thể tải danh mục sự kiện: {error}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && filteredEvents.length === 0 && (
        <div className="card empty-state empty-state-dashed text-center p-6">
          <EmptyStateIllustration type="empty-search" size={110} />
          <h2 className="empty-state-card-heading">
            {events.length === 0 ? 'Chưa có sự kiện nào' : 'Không tìm thấy sự kiện phù hợp'}
          </h2>
          <p className="muted empty-state-card-desc">
            {events.length === 0
              ? 'Hệ thống hiện tại chưa có sự kiện nào đang mở bán.'
              : 'Hãy thử thay đổi từ khóa tìm kiếm hoặc chọn thể loại khác.'}
          </p>
          <div className="flex gap-sm justify-center flex-wrap mt-3">
            {events.length === 0 ? (
              <Link to="/organizer" className="btn btn-primary btn-pill">
                Tạo sự kiện
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-secondary btn-sm btn-pill-sm"
                onClick={handleResetFilters}
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        </div>
      )}

      {/* Grid of Event Cards */}
      {!loading && displayedEvents.length > 0 && (
        <div className="grid-cards">
          {displayedEvents.map((event) => {
            const from = startingPrice(event.ticket_tiers || event.tiers);

            return (
              <article key={event.id} className="event-card">
                <Link to={`/events/${event.id}`} className={`event-cover ${toneClass(event.category)}`} tabIndex={-1} aria-hidden="true">
                  <img
                    src={eventCoverImage(event)}
                    alt={event.title}
                    loading="lazy"
                    onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = SUPABASE_DEFAULT_EVENT_COVER; }}
                  />
                  <span className="tkb-card-cover-vignette" aria-hidden="true" />
                  <span className="tkb-card-cover-badge">{getCategoryLabel(event.category)}</span>
                </Link>

                <div className="event-card-body">
                  <div className="event-card-meta-row">
                    <span className="event-card-meta-chip">
                      <Icon name="calendar" size="xs" ariaHidden />
                      <span>{formatDate(eventStart(event))}</span>
                    </span>
                    {event.location && (
                      <span className="event-card-meta-chip truncate">
                        <Icon name="map-pin" size="xs" ariaHidden />
                        <span className="truncate">{event.location.split(',')[0]}</span>
                      </span>
                    )}
                  </div>

                  <h2 className="event-title">
                    <Link to={`/events/${event.id}`}>{event.title}</Link>
                  </h2>

                  <p className="event-excerpt">
                    {plainText(event.description).slice(0, 130)}...
                  </p>

                  <div className="card-actions event-card-footer">
                    <div className="event-price-stack">
                      <span className="event-price-micro">Giá từ</span>
                      <span className="event-price-val">
                        {from === null ? 'Đang cập nhật' : from === 0 ? 'Miễn phí' : money(from)}
                      </span>
                    </div>
                    <Link to={`/events/${event.id}`} className="btn btn-primary btn-sm inline-flex items-center gap-1">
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

      {/* Pagination & Load More */}
      {!loading && visibleCount < filteredEvents.length && (
        <div className="pagination-bar text-center mt-2xl">
          <p className="muted text-sm mb-085">
            Đang hiển thị {displayedEvents.length} trên tổng số {filteredEvents.length} sự kiện
          </p>
          <div className="flex justify-center gap-sm flex-wrap">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setVisibleCount((prev) => prev + 12)}
            >
              + Xem thêm 12 sự kiện
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setVisibleCount(filteredEvents.length)}
            >
              Xem tất cả ({filteredEvents.length})
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsPage;
