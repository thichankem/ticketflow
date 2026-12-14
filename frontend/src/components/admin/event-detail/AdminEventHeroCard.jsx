import React from 'react';
import { Icon } from '../../ui/Icon';
import { KpiStatGrid } from '../../common/PageHeader';
import { formatRange, money } from '../../../utils/display';

export const AdminEventHeroCard = ({ event, metrics }) => {
  const coverImage = event.cover || event.image_url || event.banner || event.banner_url;
  const tierCount = (event.ticket_tiers || []).length;

  const kpiCards = [
    {
      icon: 'ticket',
      bg: 'rgba(100, 116, 139, 0.12)',
      color: '#475569',
      title: 'Tổng vé phát hành',
      value: metrics.totalTickets.toLocaleString('vi-VN'),
      footLeft: 'Hạng vé tạo',
      footRight: `${tierCount} hạng`,
    },
    {
      icon: 'check-circle',
      bg: 'rgba(16, 185, 129, 0.12)',
      color: '#10b981',
      title: 'Vé đã bán',
      value: metrics.soldTickets.toLocaleString('vi-VN'),
      valueCls: 'text-good',
      footLeft: 'Tỷ lệ lấp đầy',
      footRight: `${metrics.fillRate}%`,
      footCls: 'text-good',
    },
    {
      icon: 'clock',
      bg: 'rgba(245, 158, 11, 0.12)',
      color: '#f59e0b',
      title: 'Vé còn lại',
      value: metrics.remainingTickets.toLocaleString('vi-VN'),
      valueCls: 'text-amber',
      footLeft: 'Tồn kho',
      footRight: `${100 - metrics.fillRate}%`,
      footCls: 'text-amber',
    },
    {
      icon: 'dollar',
      bg: 'rgba(59, 130, 246, 0.12)',
      color: '#2563eb',
      title: 'Doanh thu ước tính',
      value: money(metrics.totalRevenue),
      valueTitle: money(metrics.totalRevenue),
      valueCls: 'text-info',
      footLeft: 'Nguồn thu',
      footRight: 'Từ vé đã bán',
    },
  ];

  return (
    <>
      <section className="tf-section-card">
        {coverImage ? (
          <div className="tf-hero-media">
            <img
              src={coverImage}
              alt={event.title}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="tf-hero-overlay">
              <span className="tf-hero-category">{event.category || 'Sự kiện'}</span>
              <h2 className="tf-hero-title">{event.title}</h2>
            </div>
          </div>
        ) : (
          <div className="tf-hero-fallback">
            <span className="tf-hero-category">{event.category || 'Sự kiện'}</span>
            <h2 className="tf-hero-title">{event.title}</h2>
          </div>
        )}

        <div className="tf-hero-facts">
          <div className="tf-fact-item">
            <div className="tf-fact-icon is-teal">
              <Icon name="calendar" size="sm" ariaHidden />
            </div>
            <div className="min-w-0">
              <div className="text-xs text-muted font-medium">Thời gian sự kiện</div>
              <div className="text-sm font-semibold text-main">{formatRange(event)}</div>
            </div>
          </div>

          <div className="tf-fact-item">
            <div className="tf-fact-icon is-blue">
              <Icon name="map-pin" size="sm" ariaHidden />
            </div>
            <div className="min-w-0">
              <div className="text-xs text-muted font-medium">Địa điểm tổ chức</div>
              <div className="text-sm font-semibold text-main truncate" title={event.location || 'Online'}>
                {event.location || 'Online / Trực tuyến'}
              </div>
            </div>
          </div>
        </div>
      </section>

      <KpiStatGrid cards={kpiCards} />
    </>
  );
};

export default AdminEventHeroCard;
