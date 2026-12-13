import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { matchesSearchTokens } from '../../utils/location';
import { HighlightText } from '../common/HighlightText';
import { StatusBadge } from '../common/StatusBadge';
import { ConfirmModal } from '../common/ConfirmModal';
import { SearchInput, EventSelectorBar } from '../common/FormControls';
import { Icon } from '../ui/Icon';

export const OrganizerAttendeesTab = ({ selectedEventId, events = [], onSelectEvent, notify, hideEventSelector = false }) => {
  const { t } = useLanguage();
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modal states
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = async (eventId) => {
    if (!eventId) return;
    setLoading(true);
    try {
      const attRes = await api.events.getAttendees(eventId);
      setAttendees(Array.isArray(attRes) ? attRes : attRes?.attendees || []);
    } catch (err) {
      console.warn('Could not load attendees:', err.message);
      setAttendees([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedEventId) {
      loadData(selectedEventId);
    }
  }, [selectedEventId]);

  const filteredAttendees = useMemo(
    () =>
      attendees.filter((a) => {
        if (statusFilter !== 'ALL' && (a.status || 'ACTIVE').toUpperCase() !== statusFilter.toUpperCase()) {
          return false;
        }
        const displayName = a.name || `${a.first_name || ''} ${a.last_name || ''}`.trim();
        const barcode = a.barcode || a.ticket_code || (a.id ? `#${a.id}` : '');
        const tierName = a.ticket_tier_name || a.tier_name || a.tier_title || '';
        return matchesSearchTokens(search, [displayName, a.email, a.phone, barcode, tierName]);
      }),
    [attendees, search, statusFilter]
  );

  const confirmDelete = async () => {
    if (!deleteTarget || !selectedEventId) return;
    try {
      await api.events.deleteAttendee(selectedEventId, deleteTarget.id);
      notify(`Đã hủy vé của khách "${deleteTarget.name || deleteTarget.email}" thành công.`);
      setAttendees((prev) =>
        prev.map((a) => (a.id === deleteTarget.id ? { ...a, status: 'CANCELLED' } : a))
      );
      setDeleteTarget(null);
    } catch (err) {
      notify(`Lỗi hủy vé: ${err.message}`, 'error');
    }
  };

  const handleExportExcel = async () => {
    if (!selectedEventId) return;
    try {
      await api.events.exportAttendees(selectedEventId);
      notify('Đang tải về danh sách người tham dự (file Excel)...');
    } catch (err) {
      notify(`Lỗi xuất Excel: ${err.message}`, 'error');
    }
  };

  return (
    <div className="stack">
      {/* Event Selector Toolbar (when rendered standalone) */}
      <EventSelectorBar
        id="attEvSelect"
        selectedEventId={selectedEventId}
        events={events}
        onSelectEvent={onSelectEvent}
        hide={hideEventSelector}
      />

      {/* Attendees Table Section */}
      <section className="card">
        <div className="flex justify-between items-center mb-md flex-wrap gap-sm">
          <div>
            <h2 className="panel-title mb-0">Danh Sách Người Tham Dự ({attendees.length})</h2>
          </div>

          <div className="flex items-center gap-sm flex-wrap">
            <SearchInput
              id="att-search-input"
              value={search}
              onChange={setSearch}
              placeholder="Tìm theo tên, email, barcode..."
              wrapperClassName="search-box-wrap"
              inputClassName="input input-sm"
              clearClassName="search-clear"
              iconClassName="search-icon"
              ariaLabel="Tìm theo tên, email, barcode"
            />
            <label htmlFor="att-status-filter" className="sr-only">Lọc theo trạng thái</label>
            <select
              id="att-status-filter"
              className="select select-sm"
              style={{ width: '160px', minWidth: '140px', flexShrink: 0 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="ACTIVE">Hợp lệ</option>
              <option value="CANCELLED">Đã hủy</option>
            </select>

            <button
              type="button"
              className="btn btn-secondary btn-sm flex items-center gap-1.5"
              onClick={handleExportExcel}
              disabled={attendees.length === 0}
              title="Xuất danh sách người tham dự ra file Excel (.xlsx)"
            >
              <Icon name="download" size="xs" ariaHidden />
              <span>Xuất File Excel</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading-state p-lg text-center text-muted">Đang tải danh sách người tham dự...</div>
        ) : filteredAttendees.length === 0 ? (
          <div className="empty-state p-xl text-center">
            <p className="muted mb-0">
              {attendees.length === 0
                ? 'Chưa có người tham dự nào đăng ký vé cho sự kiện này.'
                : 'Không tìm thấy người tham dự nào phù hợp với bộ lọc.'}
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mã Vé</th>
                  <th>Họ và Tên</th>
                  <th>Email & SĐT</th>
                  <th>Hạng vé</th>
                  <th>Trạng thái</th>
                  <th className="text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredAttendees.map((a) => {
                  const displayName = a.name || `${a.first_name || ''} ${a.last_name || ''}`.trim() || 'Chưa đặt tên';
                  const tierName = a.ticket_tier_name || a.tier_name || a.tier_title || 'Tiêu chuẩn';
                  return (
                    <tr key={a.id}>
                      <td>
                        <code className="font-mono text-xs text-slate-700 dark:text-slate-300">
                          <HighlightText text={a.barcode || a.ticket_code || `#${a.id}`} query={search} />
                        </code>
                      </td>
                      <td>
                        <strong>
                          <HighlightText text={displayName} query={search} />
                        </strong>
                        {a.is_guest && <span className="badge badge-primary text-xs ml-xs">Khách mời</span>}
                      </td>
                      <td>
                        <div>
                          <HighlightText text={a.email || '—'} query={search} />
                        </div>
                        {a.phone && (
                          <div className="text-xs muted">
                            <HighlightText text={a.phone} query={search} />
                          </div>
                        )}
                      </td>
                      <td>
                        <HighlightText text={tierName} query={search} />
                      </td>
                      <td>
                        <StatusBadge status={a.status || 'ACTIVE'} />
                      </td>
                      <td>
                        <div className="table-actions justify-end">
                          {a.status !== 'CANCELLED' ? (
                            <button
                              type="button"
                              className="btn btn-xs btn-danger"
                              onClick={() => setDeleteTarget(a)}
                            >
                              Hủy vé
                            </button>
                          ) : (
                            <span className="text-xs text-muted">—</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Cancel Attendee Ticket Confirm Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Xác nhận hủy vé người tham dự"
        message={`Bạn có chắc chắn muốn hủy vé của "${deleteTarget?.name || deleteTarget?.email}"? Mã vé này sẽ bị vô hiệu hóa.`}
        isDanger={true}
      />
    </div>
  );
};

export default OrganizerAttendeesTab;
