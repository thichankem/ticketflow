import React from 'react';
import { KpiStatGrid } from '../../common/PageHeader';
import { formatVND } from '../../../utils/display';

export const AnalyticsKpiCards = ({
  openEventsStats = { openCount: 0, totalCount: 0, percent: 0 },
  userReportsStats = { totalReports: 0, resolvedReports: 0, pendingReports: 0 },
  users = [],
  orders = [],
  stats = {},
  eventPurchasesList = [],
}) => {
  const attendeeCount = users.filter((u) => u.role === 'ATTENDEE').length;
  const organizerCount = users.filter((u) => u.role === 'ORGANIZER').length;
  const adminCount = users.filter((u) => u.role === 'ADMIN').length;
  const completedOrdersSum = orders
    .filter((o) => o.status === 'COMPLETED' || o.status === 'PAID')
    .reduce((acc, o) => acc + Number(o.total_gross || o.total || 0), 0);
  const totalGrossRevenue =
    stats?.total_revenue ??
    stats?.gross_sales ??
    stats?.grossRevenue ??
    (eventPurchasesList.reduce((acc, curr) => acc + (curr.revenue || 0), 0) || completedOrdersSum);

  return (
    <KpiStatGrid
      cards={[
        {
          icon: 'calendar',
          bg: 'rgba(13, 148, 136, 0.1)',
          color: '#0d9488',
          title: 'Sự kiện đang mở',
          value: openEventsStats.openCount.toLocaleString('vi-VN'),
          unit: 'sự kiện',
          footLeft: 'Tỷ lệ mở bán:',
          footRight: `${openEventsStats.percent}%`,
          footCls: 'text-good',
        },
        {
          icon: 'report',
          bg: 'rgba(245, 158, 11, 0.1)',
          color: '#d97706',
          title: 'Báo cáo & khiếu nại',
          value: userReportsStats.totalReports.toLocaleString('vi-VN'),
          unit: 'báo cáo',
          footLeft: (
            <>
              Đã xử lý: <span className="text-good font-bold tabular-nums">{userReportsStats.resolvedReports}</span>
            </>
          ),
          footRight: (
            <span className="font-normal">
              Chờ duyệt: <span className="text-amber font-bold tabular-nums">{userReportsStats.pendingReports}</span>
            </span>
          ),
        },
        {
          icon: 'users',
          bg: 'rgba(99, 102, 241, 0.1)',
          color: '#6366f1',
          title: 'Người dùng sàn',
          value: users.length.toLocaleString('vi-VN'),
          unit: 'tài khoản',
          footLeft: (
            <>
              Khán giả: <span className="text-main font-bold tabular-nums">{attendeeCount}</span>
            </>
          ),
          footRight: (
            <span className="font-normal">
              BTC: <span className="text-main font-bold tabular-nums">{organizerCount}</span> · Admin:{' '}
              <span className="text-main font-bold tabular-nums">{adminCount}</span>
            </span>
          ),
        },
        {
          icon: 'dollar',
          bg: 'rgba(16, 185, 129, 0.1)',
          color: '#10b981',
          title: 'Tổng doanh thu sàn',
          value: formatVND(totalGrossRevenue),
          footLeft: (
            <>
              Tổng đơn: <span className="text-main font-bold tabular-nums">{orders.length}</span>
            </>
          ),
          footRight: (
            <span className="text-muted font-normal">
              {stats?.platform_fee ? `Phí: ${formatVND(stats.platform_fee)}` : 'Phí sàn 10%'}
            </span>
          ),
        },
      ]}
    />
  );
};

export default AnalyticsKpiCards;
