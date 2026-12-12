import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDate, SUPABASE_DEFAULT_EVENT_COVER } from '../../utils/display';
import { matchesSearchTokens } from '../../utils/location';
import { HighlightText } from '../common/HighlightText';
import { StatusBadge } from '../common/StatusBadge';
import { SearchInput } from '../common/FormControls';
import { Icon } from '../ui/Icon';

export const OrganizerEventsTab = ({
  events = [],
  loading = false,
  onSelectEvent,
}) => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const itemsPerPage = 9;

  const filtered = useMemo(
    () =>
      events.filter((ev) =>
        matchesSearchTokens(search, [
          ev.title || ev.name,
          ev.category || ev.genre,
          ev.location || ev.venue || ev.address || ev.city,
          ev.description || ev.short_description,
          ev.status,
        ])
      ),
    [events, search]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const paginated = filtered.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  return (
    <div className="stack">
      {/* Search and Action Toolbar */}
      <div className="toolbar toolbar-row-flex flex items-center justify-between flex-wrap gap-md mb-lg">
        <div className="flex items-center gap-sm">
          <h2 className="panel-title m-0">Sự Kiện Của Tôi</h2>
          <span className="badge badge-primary">
            {search ? `${filtered.length}/${events.length} sự kiện` : `${events.length} sự kiện`}
          </span>
        </div>

        <div className="flex items-center gap-sm flex-wrap">
          <SearchInput
            id="organizer-events-search"
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Tìm theo tên, thể loại, địa điểm..."
            wrapperClassName="search-box-wrap"
            inputClassName="input input-sm"
            clearClassName="search-clear"
            iconClassName="search-icon"
            ariaLabel="Tìm kiếm sự kiện theo tên, thể loại hoặc địa điểm"
          />
        </div>
      </div>

      {/* Events Grid */}
      {loading ? (
        <div className="card loading-state p-xl text-center text-muted">
          Đang tải danh sách sự kiện...
        </div>
      ) : filtered.length === 0 ? (
        <div className="card empty-state p-xl text-center">
          <h3>Không tìm thấy sự kiện nào</h3>
          <p className="muted mb-md">
            {search
              ? `Không có sự kiện nào khớp với từ khóa "${search}". Hãy thử từ khóa khác.`
              : 'Hãy thử từ khóa khác hoặc tạo một sự kiện mới ngay.'}
          </p>
          {search ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSearch('');
                setPage(1);
              }}
            >
              Xóa tìm kiếm
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/organizer/events/new')}
            >
              Tạo Sự Kiện Mới
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid-cards">
            {paginated.map((ev) => {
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
                      <HighlightText text={ev.title} query={search} />
                    </h3>
                    <p className="muted text-xs event-card-meta-clamp" title={ev.location || 'Online / TBA'}>
                      {formatDate(ev.start_date || ev.starts_at)} · <HighlightText text={ev.location || 'Online / TBA'} query={search} />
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center mt-lg p-md">
              <span className="text-sm muted">
                Trang {page} / {totalPages}
              </span>
              <div className="flex gap-xs">
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Trang trước
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Trang sau
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default OrganizerEventsTab;
