import React from 'react';
import { SectionCard, KeyValueList } from '../../common/SectionCard';
import { StatusBadge } from '../../common/StatusBadge';
import { formatDate, formatDateTime } from '../../../utils/display';

export const AdminEventSidebar = ({ event }) => {
  const organizerId = event.account_id || event.organizer_id || 1;
  const organizerName = event.organizer_name || `Organizer #${organizerId}`;

  return (
    <aside className="tf-detail-aside">
      <SectionCard title="Thông tin Ban tổ chức" icon="user">
        <div className="tf-org-summary">
          <div className="tf-org-avatar" aria-hidden="true">
            {(event.organizer_name || 'DO').slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="font-bold text-sm text-main truncate" title={organizerName}>
              {organizerName}
            </div>
            <div className="text-xs text-muted truncate" title={event.organizer_email || '—'}>
              {event.organizer_email || 'Email chưa cập nhật'}
            </div>
            <div className="text-2xs text-muted mt-02">ID Tài khoản BTC: #{organizerId}</div>
          </div>
        </div>

        <KeyValueList
          items={[
            { label: 'Vai trò:', value: 'Ban tổ chức' },
            { label: 'Trạng thái BTC:', value: <StatusBadge status="ACTIVE" label="Hoạt động" tone="success" /> },
          ]}
        />
      </SectionCard>

      <SectionCard title="Thông số kỹ thuật & Kiểm toán" icon="shield">
        <KeyValueList
          items={[
            { label: 'Mã ID sàn:', value: `#${event.id}`, mono: true },
            {
              label: 'Đường dẫn Slug:',
              value: event.slug || `event-${event.id}`,
              mono: true,
              truncate: true,
              maxWidth: '160px',
              title: event.slug || `event-${event.id}`,
            },
            { label: 'Ngày khởi tạo:', value: formatDate(event.created_at), mono: true },
            { label: 'Bắt đầu:', value: formatDateTime(event.starts_at || event.start_date) || '—', mono: true },
            { label: 'Kết thúc:', value: formatDateTime(event.ends_at || event.end_date) || '—', mono: true },
          ]}
        />
      </SectionCard>
    </aside>
  );
};

export default AdminEventSidebar;
