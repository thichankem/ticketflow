import React, { useRef, useState, useEffect, useCallback, useId } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './ui/Icon';
import { eventProvinceLabel } from '../utils/location';
import {
  eventStart,
  formatDate,
  money,
  startingPrice,
  toneClass,
  eventCoverImage,
  SUPABASE_DEFAULT_EVENT_COVER,
  plainText,
} from '../utils/display';

export const EventSliderCard = ({ event, ctaTo, ctaLabel = 'Xem vé & Chi tiết' }) => {
  const from = startingPrice(event.ticket_tiers || event.tiers);
  const rawDesc = plainText(event.description || event.summary || '');
  const excerpt = rawDesc
    ? rawDesc.length > 165
      ? `${rawDesc.slice(0, 165).trim()}...`
      : rawDesc
    : 'Khám phá thông tin chi tiết, lịch trình và các hạng vé đang mở bán cho sự kiện này.';
  return (
    <article className="tkb-card">
      <div className={`tkb-card-cover ${toneClass(event.category)}`}>
        <img
          src={eventCoverImage(event)}
          alt={event.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = SUPABASE_DEFAULT_EVENT_COVER;
          }}
        />
      </div>
      <div className="tkb-card-body">
        <span className="tkb-card-price">
          {from === null ? 'Đang cập nhật' : from === 0 ? 'Miễn phí' : `Từ ${money(from)}`}
        </span>
        <h3 className="tkb-card-title">
          <Link to={`/events/${event.id}`}>{event.title}</Link>
        </h3>
        <div className="tkb-card-meta">
          <span className="tkb-meta-item">{formatDate(eventStart(event))}</span>
          <span className="tkb-meta-item">{eventProvinceLabel(event)}</span>
        </div>
        <p className="tkb-card-excerpt">{excerpt}</p>
        <div className="tkb-card-action">
          <Link to={ctaTo || `/events/${event.id}`} className="tkb-btn-book">
            {ctaLabel}
          </Link>
        </div>
      </div>
    </article>
  );
};

/**
 * Modern Accessible Slider / Carousel Section
 * Compliant with modern-web-guidance / carousel
 * - Native CSS scroll snap with x mandatory
 * - Accessible HTML buttons with aria-label & pointer-events isolation
 * - touch-action: manipulation to eliminate double-tap delays
 * - prefers-reduced-motion respected for smooth scrolling
 * - State synchronization on scroll and scrollend
 */
export const SliderSection = ({
  id,
  title,
  subtitle,
  actionButton,
  children,
  className = '',
  cardBasis = 'default', // 'portrait' | 'wide' | 'member' | 'star' | 'default'
}) => {
  const trackRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Sync arrow buttons disabled state based on track scroll position
  const updateScrollState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const { scrollLeft, scrollWidth, clientWidth } = track;
    // Allow small epsilon tolerance for float rounding
    const atStart = scrollLeft <= 4;
    const atEnd = scrollLeft + clientWidth >= scrollWidth - 6;

    setCanScrollLeft(!atStart);
    setCanScrollRight(!atEnd);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    updateScrollState();

    let scrollTimeout;
    const handleScroll = () => {
      // Immediate rough check
      updateScrollState();
      // Debounced settle check for browsers without scrollend
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(updateScrollState, 120);
    };

    // Native scrollend listener when supported
    track.addEventListener('scroll', handleScroll, { passive: true });
    if ('onscrollend' in window) {
      track.addEventListener('scrollend', updateScrollState, { passive: true });
    }

    const resizeObserver = new ResizeObserver(() => {
      updateScrollState();
    });
    resizeObserver.observe(track);

    return () => {
      track.removeEventListener('scroll', handleScroll);
      if ('onscrollend' in window) {
        track.removeEventListener('scrollend', updateScrollState);
      }
      resizeObserver.disconnect();
      clearTimeout(scrollTimeout);
    };
  }, [updateScrollState, children]);

  // Scroll by one view segment or standard distance
  const scroll = (direction) => {
    const track = trackRef.current;
    if (!track) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scrollAmount = track.clientWidth * 0.75; // scroll 75% of visible view for natural peek
    const delta = direction === 'next' ? scrollAmount : -scrollAmount;

    track.scrollBy({
      left: delta,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const reactId = useId();
  const carouselId = id || `carousel-${reactId.replace(/:/g, '')}`;

  return (
    <section
      id={carouselId}
      className={`tkb-slider-section ${className}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={typeof title === 'string' ? title : 'Danh sách sự kiện'}
    >
      {/* Header Row */}
      <div className="tkb-slider-header">
        <div className="tkb-slider-title-col">
          <div className="tkb-title-row">
            <h2 className="tkb-section-title">{title}</h2>
          </div>
          {subtitle && <p className="tkb-section-subtitle">{subtitle}</p>}
        </div>

        {/* Actions & Header Controls */}
        <div className="tkb-slider-nav-wrapper">
          {actionButton}
          <div className="tkb-slider-header-arrows">
            <button
              type="button"
              className="tkb-arrow-btn flex items-center justify-center"
              onClick={() => scroll('prev')}
              disabled={!canScrollLeft}
              aria-label="Cuộn sang trái"
              title="Xem các mục trước"
            >
              <Icon name="chevron-left" size={18} ariaHidden />
            </button>
            <button
              type="button"
              className="tkb-arrow-btn flex items-center justify-center"
              onClick={() => scroll('next')}
              disabled={!canScrollRight}
              aria-label="Cuộn sang phải"
              title="Xem các mục tiếp theo"
            >
              <Icon name="chevron-right" size={18} ariaHidden />
            </button>
          </div>
        </div>
      </div>

      {/* Slider Viewport */}
      <div className="tkb-slider-viewport">
        {/* Scrolling Track */}
        <div
          ref={trackRef}
          className={`tkb-slider-track tkb-track-${cardBasis}`}
          tabIndex={0}
          role="group"
          aria-label="Các slide danh sách"
        >
          {React.Children.map(children, (child, index) => {
            if (!child) return null;
            return (
              <div
                className="tkb-slide-item"
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${React.Children.count(children)}`}
              >
                {child}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default SliderSection;
