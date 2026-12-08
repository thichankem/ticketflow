import React, { useMemo } from 'react';
import { Icon } from '../../ui/Icon';
import { ChartCard, SvgChartGrid, getFloatingTooltipStyle } from '../../common/PageHeader';

const LEGEND = [
  { color: '#0d9488', label: 'Đăng ký mới' },
  { color: '#8b5cf6', label: 'Khán giả' },
  { color: '#f59e0b', label: 'Ban tổ chức' },
];

const buildPath = (pts, key) => pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p[key]}`).join(' ');

export const UserGrowthAreaChart = ({
  monthBuckets = [],
  lineChartMax = 10,
  lineChartScale = null,
  totalUsersCount = 0,
  activeUserMonth = null,
  setActiveUserMonth,
}) => {
  const n = monthBuckets.length;
  const pointSpacing = n > 1 ? 440 / (n - 1) : 440;
  const effectiveMax = lineChartScale?.max || lineChartMax || 10;
  const ticks = lineChartScale?.ticks || [0, 0.25, 0.5, 0.75, 1].map((p) => Math.round(effectiveMax * p));

  const points = useMemo(() => monthBuckets.map((bucket, idx) => {
    const x = 60 + idx * (440 / Math.max(n - 1, 1));
    const calcY = (v) => 180 - ((v || 0) / effectiveMax) * 150;
    return { x, y: calcY(bucket.usersNew), attendeeY: calcY(bucket.attendeesNew), organizerY: calcY(bucket.organizersNew), bucket };
  }), [monthBuckets, effectiveMax, n]);

  const lineD = useMemo(() => buildPath(points, 'y'), [points]);
  const attendeeLineD = useMemo(() => buildPath(points, 'attendeeY'), [points]);
  const organizerLineD = useMemo(() => buildPath(points, 'organizerY'), [points]);
  const areaD = points.length ? `${lineD} L ${points[points.length - 1].x} 180 L ${points[0].x} 180 Z` : '';
  const activePt = activeUserMonth ? points.find((p) => p.bucket.key === activeUserMonth) : null;

  return (
    <ChartCard
      title="Tăng Trưởng Người Dùng"
      icon="users"
      iconClass="text-teal"
      legend={LEGEND}
      legendLabel="Chú thích người dùng"
      headerRight={(
        <div className="text-right flex items-center gap-1.5 text-xs text-muted shrink-0 whitespace-nowrap pt-0.5">
          <span>Tổng cộng:</span>
          <strong className="text-sm text-teal font-bold tabular-nums">{totalUsersCount.toLocaleString('vi-VN')} tài khoản</strong>
        </div>
      )}
    >
      <svg viewBox="0 0 540 220" className="analytics-svg-chart" role="img" aria-label="Biểu đồ đường tăng trưởng số người dùng đăng ký ứng dụng theo tháng">
        <defs>
          <linearGradient id="userAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0d9488" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#0d9488" stopOpacity="0.02" />
          </linearGradient>
          <filter id="lineGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0d9488" floodOpacity="0.3" />
          </filter>
        </defs>

        <SvgChartGrid ticks={ticks} max={effectiveMax} />

        {points.length > 0 && (
          <g>
            <path d={areaD} fill="url(#userAreaGrad)" />
            <path d={attendeeLineD} fill="none" stroke="#8b5cf6" strokeWidth="1.75" strokeDasharray="4 3" opacity="0.85" />
            <path d={organizerLineD} fill="none" stroke="#f59e0b" strokeWidth="1.75" strokeDasharray="3 3" opacity="0.85" />
            <path d={lineD} fill="none" stroke="#0d9488" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" filter="url(#lineGlow)" />

            {points.map((pt) => {
              const isHovered = activeUserMonth === pt.bucket.key;
              return (
                <g
                  key={pt.bucket.key}
                  className="chart-circle-group"
                  tabIndex={0}
                  role="graphics-symbol"
                  aria-label={`${pt.bucket.fullLabel}: ${pt.bucket.usersNew} người đăng ký mới`}
                  onMouseEnter={() => setActiveUserMonth(pt.bucket.key)}
                  onMouseLeave={() => setActiveUserMonth(null)}
                  onFocus={() => setActiveUserMonth(pt.bucket.key)}
                  onBlur={() => setActiveUserMonth(null)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect x={pt.x - pointSpacing / 2} y="20" width={pointSpacing} height="165" fill="transparent" />
                  {isHovered && (
                    <>
                      <rect x={pt.x - pointSpacing / 2} y="25" width={pointSpacing} height="155" fill="rgba(13, 148, 136, 0.08)" rx="4" />
                      <line x1={pt.x} y1="25" x2={pt.x} y2="180" stroke="#0d9488" strokeDasharray="3 3" strokeWidth="1" opacity="0.6" />
                      <circle cx={pt.x} cy={pt.y} r="12" fill="#0d9488" opacity="0.2" />
                    </>
                  )}
                  {pt.bucket.attendeesNew > 0 && <circle cx={pt.x} cy={pt.attendeeY} r={isHovered ? 4 : 2.5} fill="#8b5cf6" stroke="#ffffff" strokeWidth="1" />}
                  {pt.bucket.organizersNew > 0 && <circle cx={pt.x} cy={pt.organizerY} r={isHovered ? 4 : 2.5} fill="#f59e0b" stroke="#ffffff" strokeWidth="1" />}
                  <circle cx={pt.x} cy={pt.y} r={isHovered ? 7 : 4.5} fill="#ffffff" stroke="#0d9488" strokeWidth={isHovered ? 3.5 : 2.5} className="chart-circle-point" />
                  {pt.bucket.usersNew > 0 && (
                    <text x={pt.x} y={Math.max(pt.y - 10, 25)} textAnchor="middle" fontSize="10" fontWeight="bold" fill="var(--text-main, #0f172a)" fontFamily="var(--font, sans-serif)" style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {pt.bucket.usersNew}
                    </text>
                  )}
                  <text x={pt.x} y="200" textAnchor="middle" fontSize="10" fontWeight={isHovered ? 'bold' : 'normal'} fill={isHovered ? '#0d9488' : 'var(--text-muted, #64748b)'} fontFamily="var(--font, sans-serif)">
                    {pt.bucket.label}
                  </text>
                </g>
              );
            })}
          </g>
        )}
      </svg>

      {activePt && (
        <div
          className="chart-tooltip active-tooltip"
          style={getFloatingTooltipStyle((activePt.x / 540) * 100, (Math.max(20, activePt.y) / 220) * 100, 20)}
        >
          <div className="tooltip-date font-bold">{activePt.bucket.fullLabel}</div>
          <div className="tooltip-stat"><span>Đăng ký mới:</span><strong className="text-teal font-bold">{activePt.bucket.usersNew} tài khoản</strong></div>
          <div className="tooltip-stat text-xs"><span className="text-purple inline-flex items-center gap-1"><Icon name="circle" size="xs" fill="currentColor" ariaHidden /> Khán giả (Attendees):</span><span>{activePt.bucket.attendeesNew}</span></div>
          <div className="tooltip-stat text-xs"><span className="text-amber inline-flex items-center gap-1"><Icon name="circle" size="xs" fill="currentColor" ariaHidden /> Ban tổ chức (Organizers):</span><span>{activePt.bucket.organizersNew}</span></div>
        </div>
      )}
    </ChartCard>
  );
};

export default UserGrowthAreaChart;
