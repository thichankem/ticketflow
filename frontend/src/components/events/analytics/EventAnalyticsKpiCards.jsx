import React from 'react';
import { KpiStatGrid } from '../../common/PageHeader';
import { formatVND } from '../../../utils/display';

export const EventAnalyticsKpiCards = ({
  totalRevenue = 0,
  avgOrderValue = 0,
  totalPurchasesCount = 0,
  totalTicketsSold = 0,
  totalCapacity = 100,
  soldPercent = 0,
  attendees = [],
  tierList = [],
}) => {
  const activeAttendeesCount = attendees.filter((a) => a.status !== 'CANCELLED').length;

  return (
    <KpiStatGrid
      cards={[
        {
          cardClass: 'revenue-card',
          icon: 'dollar',
          bg: 'rgba(15, 118, 110, 0.1)',
          color: '#0f766e',
          title: 'Tổng Doanh Thu (GMV)',
          value: formatVND(totalRevenue),
          valueCls: 'text-primary',
          footLeft: 'Giá trị đơn TB:',
          footRight: formatVND(avgOrderValue),
          footCls: 'text-main',
        },
        {
          cardClass: 'orders-card',
          icon: 'ticket',
          bg: 'rgba(99, 102, 241, 0.1)',
          color: '#6366f1',
          title: 'Số Lượt Mua Vé',
          value: `${totalPurchasesCount} lượt mua`,
          footLeft: 'Tình trạng:',
          footRight: '100% thanh toán trực tuyến',
          footCls: 'note good',
        },
        {
          cardClass: 'tickets-card',
          icon: 'ticket',
          bg: 'rgba(245, 158, 11, 0.1)',
          color: '#d97706',
          title: 'Tiến Độ Phát Hành Vé',
          value: `${totalTicketsSold} / ${totalCapacity} vé`,
          middle: (
            <div className="mt-02">
              <progress className="progress-bar-element w-full" value={soldPercent} max={100} />
            </div>
          ),
          footLeft: <span className="font-bold note good">{soldPercent}% đã bán</span>,
          footRight: <span className="font-normal">Còn lại: {Math.max(0, totalCapacity - totalTicketsSold)} vé</span>,
        },
        {
          cardClass: 'attendees-card',
          icon: 'users',
          bg: 'rgba(16, 185, 129, 0.1)',
          color: '#10b981',
          title: 'Khách Tham Dự Hợp Lệ',
          value: `${activeAttendeesCount} khách`,
          valueCls: 'text-primary',
          footLeft: 'Cơ cấu vé:',
          footRight: `${tierList.length} hạng vé mở bán`,
          footCls: 'text-main',
        },
      ]}
    />
  );
};
