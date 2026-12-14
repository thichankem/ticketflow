import React from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDate, SUPABASE_DEFAULT_EVENT_COVER } from '../../utils/display';
import { useTableState } from '../../hooks/useTableState';
import { HighlightText } from '../common/HighlightText';
import { StatusBadge } from '../common/StatusBadge';
import { SearchInput, PaginationBar } from '../common/FormControls';
import { LoadingState, EmptyState } from '../common/SectionCard';
import { Icon } from '../ui/Icon';

export const OrganizerEventsTab = ({ events = [], loading = false, onSelectEvent }) => {
  const navigate = useNavigate();

  const table = useTableState(events, {
    pageSize: 9,
    searchFields: (ev) => [
      ev.title || ev.name,
      ev.category || ev.genre,
      ev.location || ev.venue || ev.address || ev.city,
      ev.description || ev.short_description,
      ev.status,
    ],
  });

  return (
    <div className="stack">
      <div className="toolbar toolbar-row-flex flex items-center justify-between flex-wrap gap-md mb-lg">
        <div className="flex items-center gap-sm">
          <h2 className="panel-title m-0">Sự Kiện Của Tôi</h2>
          <span className="badge badge-primary">
            {table.search ? `${table.filteredItems.length}/${events.length} sự kiện` : `${events.length} sự kiện`}
          </span>
        </div>

        <SearchInput
          id="organizer-events-search"
          variant="inline"
          value={table.search}
          onChange={table.setSearch}
          placeholder="Tìm theo tên, thể loại, địa điểm..."
          ariaLabel="Tìm kiếm sự kiện theo tên, thể loại hoặc địa điểm"
        />
      </div>

      {loading ? (
        <LoadingState message="Đang tải danh sách sự kiện..." />
      ) : table.filteredItems.length === 0 ? (
        <EmptyState
          icon="calendar"
          title="Không tìm thấy sự kiện nào"
          action={
            table.search ? (
              <button type="button" className="btn btn-secondary" onClick={table.resetAll}>
                Xóa tìm kiếm
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => navigate('/organizer/events/new')}>
                Tạo Sự Kiện Mới
              </button>
            )
          }
        />
      ) : (
        <>
          <div className="grid-cards">
            {table.paginatedItems.map((ev) => {
              const sold = Number(ev.tickets_sold) || 0;
              const total = Number(ev.total_tickets) || (sold > 0 ? sold + 20 : 100);
              const soldPct = Math.min(100, Math.round((sold / total) * 100));

              return (
                <article key={ev.id} className="event-card">
                  <div
                    className="event-cover"
                    style={{ cursor: 'pointer' }}
                    onClick={() => onSelectEvent(String(ev.id))}
                    title="Xem chi tiết sự kiện"
                  >
                    {ev.cover || ev.banner ? (
                      <img
                        src={ev.cover || ev.banner}
                        alt={ev.title}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = SUPABASE_DEFAULT_EVENT_COVER;
                        }}
                      />
                    ) : (
                      <div className="event-thumb-placeholder">{ev.category || 'Event'}</div>
                    )}
                    <div className="cover-meta">
                      <StatusBadge status={ev.status || 'DRAFT'} />
                    </div>
                  </div>

                  <div className="event-card-body">
                    <h3
                      className="event-card-heading-clamp"
                      style={{ cursor: 'pointer' }}
                      onClick={() => onSelectEvent(String(ev.id))}
                      title={ev.title}
                    >
                      <HighlightText text={ev.title} query={table.search} />
                    </h3>
                    <p className="muted text-xs event-card-meta-clamp" title={ev.location || 'Online / TBA'}>
                      {formatDate(ev.start_date || ev.starts_at)} · <HighlightText text={ev.location || 'Online / TBA'} query={table.search} />
                    </p>

                    <div className="event-card-bottom">
                      <div className="stack gap-xs">
                        <div className="flex justify-between text-xs muted">
                          <span>Đã bán: {sold} vé</span>
                          <span>{soldPct}%</span>
                        </div>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${soldPct}%` }} />
                        </div>
                      </div>

                      <div className="event-card-footer">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm w-full flex items-center justify-center gap-1.5"
                          onClick={() => onSelectEvent(String(ev.id))}
                          title="Xem chi tiết sự kiện"
                        >
                          <Icon name="eye" size="xs" ariaHidden />
                          <span>Chi tiết sự kiện</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <PaginationBar {...table.paginationProps} itemLabel="sự kiện" />
        </>
      )}
    </div>
  );
};

export default OrganizerEventsTab;
