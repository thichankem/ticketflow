import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { getNewsCategoryMeta, newsCoverImage, getNewsFallbackCover, formatRelativeTime } from '../../../utils/display';
import { Icon } from '../../ui/Icon';

export const EventNewsSection = ({ eventId, posts = [] }) => {
  if (!posts.length) return null;
  return (
    <section className="card event-news-updates-card" aria-label="Cập nhật và tin tức từ Ban tổ chức">
      <div className="event-news-updates-header">
        <h2 className="section-title m-0">Cập nhật &amp; Tin tức từ Ban tổ chức</h2>
        <Link to={`/news?event_id=${eventId}`} className="tkb-view-all-link flex items-center gap-1">
          <span>Xem tất cả</span>
          <Icon name="arrow-right" size="xs" ariaHidden />
        </Link>
      </div>

      <div className="event-news-updates-list">
        {posts.slice(0, 3).map((post) => {
          const catMeta = getNewsCategoryMeta(post.category);
          return (
            <Link key={post.id} to={`/news/${post.id}`} className="event-news-update-item">
              <div className="event-news-update-thumb-wrap">
                <img
                  src={newsCoverImage(post)}
                  alt={post.title}
                  className="event-news-update-thumb"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getNewsFallbackCover(post);
                  }}
                />
              </div>
              <div className="event-news-update-copy">
                <div className="event-news-update-meta">
                  <span className={`badge ${catMeta.tone || 'badge-primary'}`}>{catMeta.label}</span>
                  <span>{formatRelativeTime(post.created_at, true)}</span>
                </div>
                <h3 className="event-news-update-title">{post.title}</h3>
                {(post.summary || post.content) && (
                  <p className="event-news-update-summary">{post.summary || post.content}</p>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export const EventVenueSection = ({ event, distInfo, distanceOriginProvince }) => (
  <section className="card event-venue-detail-card" aria-label="Địa điểm tổ chức và chỉ đường">
    <div className="event-venue-header">
      <div>
        <h2 className="section-title m-0">Địa điểm tổ chức</h2>
        <p className="event-venue-name">
          {event.venue_name || event.location_name || event.location || 'Đang cập nhật'}
        </p>
      </div>
      {event.location && (
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.map_query || event.location)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary btn-sm inline-flex items-center gap-1.5"
        >
          <Icon name="map-pin" size="xs" ariaHidden />
          <span>Mở Google Maps</span>
        </a>
      )}
    </div>

    <div className="event-venue-meta-grid">
      <div className="event-venue-row">
        <Icon name="location" size="sm" className="text-primary shrink-0" ariaHidden />
        <div>
          <span className="event-venue-label">Địa chỉ</span>
          <div className="event-venue-val">{event.location || 'Đang cập nhật'}</div>
        </div>
      </div>

      {event.checkin_note && (
        <div className="event-venue-row">
          <Icon name="info" size="sm" className="text-primary shrink-0" ariaHidden />
          <div>
            <span className="event-venue-label">Lưu ý cổng vào &amp; Gửi xe</span>
            <div className="event-venue-val">{event.checkin_note}</div>
          </div>
        </div>
      )}

      {distInfo?.label && (
        <div className="event-venue-row">
          <Icon name="compass" size="sm" className="text-primary shrink-0" ariaHidden />
          <div>
            <span className="event-venue-label">Khoảng cách từ {distanceOriginProvince}</span>
            <div className="event-venue-val">{distInfo.label}</div>
          </div>
        </div>
      )}
    </div>
  </section>
);

export const EventSeatMapSection = ({ seatMapUrl }) => {
  const [seatMapImgError, setSeatMapImgError] = useState(false);

  if (!seatMapUrl || seatMapImgError) return null;

  return (
    <section className="card seatmap-card">
      <h2 className="section-title">Sơ đồ chỗ ngồi</h2>
      <div className="seat-map-preview-box">
        <img
          src={seatMapUrl}
          alt="Sơ đồ phân khu sự kiện"
          className="seat-map-custom-img"
          onError={() => setSeatMapImgError(true)}
        />
      </div>
    </section>
  );
};
