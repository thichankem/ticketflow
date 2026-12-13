import React from 'react';
import { Link } from 'react-router-dom';
import {
  eventStart,
  formatDate,
  money,
  plainText,
  startingPrice,
  toneClass,
  eventCoverImage,
  SUPABASE_DEFAULT_EVENT_COVER,
} from '../../utils/display';
import { eventProvinceLabel } from '../../utils/location';
import { HighlightText } from './HighlightText';
import { Icon } from '../ui/Icon';

/**
 * Standard public event card shared across the Events catalog and Home search.
 */
export const EventCard = ({
  event,
  searchQuery = '',
  categoryLabel,
  HeadingTag = 'h2',
}) => {
  const from = startingPrice(event.ticket_tiers || event.tiers);
  const snippet = plainText(event.description);
  const province = eventProvinceLabel(event);

  return (
    <article className="event-card">
      <div className={`event-cover ${toneClass(event.category)}`}>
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

      <div className="event-card-body">
        <div className="meta-row flex items-center gap-1.5 text-xs text-muted">
          <span className="font-semibold text-primary">
            <HighlightText text={categoryLabel || event.category || 'Sự kiện'} query={searchQuery} />
          </span>
          <span>•</span>
          <span>{formatDate(eventStart(event))}</span>
          {province && (
            <>
              <span>•</span>
              <span className="truncate">
                <HighlightText text={province} query={searchQuery} />
              </span>
            </>
          )}
        </div>

        <HeadingTag className="event-title">
          <Link to={`/events/${event.id}`}>
            <HighlightText text={event.title} query={searchQuery} />
          </Link>
        </HeadingTag>

        <p className="event-excerpt">
          <HighlightText
            text={
              snippet
                ? (snippet.length > 185 ? `${snippet.slice(0, 185).trim()}...` : snippet)
                : 'Khám phá thông tin chi tiết, lịch trình và hạng vé chính thức của sự kiện.'
            }
            query={searchQuery}
          />
        </p>

        <div className="card-actions flex items-center justify-between gap-2 mt-auto pt-2">
          <span className="font-bold text-sm text-primary whitespace-nowrap">
            {from === null ? 'Đang cập nhật' : from === 0 ? 'Miễn phí' : `Từ ${money(from)}`}
          </span>
          <Link to={`/events/${event.id}`} className="btn btn-primary btn-sm inline-flex items-center gap-1 whitespace-nowrap">
            <span>Xem vé &amp; Chi tiết</span>
            <Icon name="arrow-right" size="xs" ariaHidden />
          </Link>
        </div>
      </div>
    </article>
  );
};
