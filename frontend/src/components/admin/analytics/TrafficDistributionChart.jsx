import React from 'react';
import { Icon } from '../../ui/Icon';
import { ChartCard, SvgChartGrid, getFloatingTooltipStyle } from '../../common/PageHeader';

const GRANULARITY_OPTS = [
  ['hourly', '24 Giờ', 'Xem theo 24 giờ trong ngày'],
  ['daily7', '7 Ngày', 'Xem theo 7 ngày gần nhất'],
  ['daily30', '30 Ngày', 'Xem theo 30 ngày gần nhất'],
];

export const TrafficDistributionChart = ({
  sortedTrafficBuckets = [],
  trafficChartMax = 10,
  trafficChartScale = null,
  liveOnlineStats = { total: 0 },
  trafficGranularity = 'hourly',
  setTrafficGranularity,
  setTrafficDateRange,
  activeTrafficSlot = null,
  setActiveTrafficSlot,
}) => {
  const effectiveMax = trafficChartScale?.max || trafficChartMax || 10;
  const ticks = trafficChartScale?.ticks || [0, 0.25, 0.5, 0.75, 1].map((r) => Math.round(effectiveMax * r));
  const n = Math.max(sortedTrafficBuckets.length, 1);
  const slotWidth = 860 / n;
  const barWidth = Math.min(26, slotWidth * 0.72);

  const activeIdx = activeTrafficSlot ? sortedTrafficBuckets.findIndex((s) => s.key === activeTrafficSlot) : -1;
  const activeSlot = activeIdx >= 0 ? sortedTrafficBuckets[activeIdx] : null;

  return (
    <ChartCard
      title="Lưu Lượng & Trực Tuyến"
      minHeight={340}
      headerLeftExtra={(
        <div className="traffic-live-indicator flex items-center gap-1.5" title="Số người dùng đang hoạt động theo thời gian thực">
          <span className="relative flex h-2 w-2"><span className="live-dot-core" /></span>
          <span className="text-xs font-medium text-muted"><strong className="text-main font-semibold">{liveOnlineStats.total}</strong> trực tuyến</span>
        </div>
      )}
      headerRight={(
        <div className="filter-pills" role="group" aria-label="Xem theo giờ hoặc ngày">
          {GRANULARITY_OPTS.map(([val, label, title]) => (
            <button
              key={val}
              type="button"
              className={`filter-pill ${trafficGranularity === val ? 'active' : ''}`}
              onClick={() => {
                setTrafficGranularity(val);
                if (setTrafficDateRange) setTrafficDateRange(null);
              }}
              title={title}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    >
      <svg
        viewBox="0 0 940 220"
        className="analytics-svg-chart"
        role="img"
        aria-label={`Biểu đồ người dùng online và lưu lượng hoạt động ${trafficGranularity === 'hourly' ? 'theo 24 giờ' : 'theo ngày'}`}
      >
        <defs>
          <linearGradient id="trafficBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.55" />
          </linearGradient>
        </defs>

        <SvgChartGrid ticks={ticks} max={effectiveMax} x2={915} baseY={175} height={145} />

        {sortedTrafficBuckets.map((b, idx) => {
          const x = 50 + idx * slotWidth + (slotWidth - barWidth) / 2;
          const cx = x + barWidth / 2;
          const height = (b.count / effectiveMax) * 145;
          const y = 175 - height;
          const isHovered = activeTrafficSlot === b.key;

          return (
            <g
              key={b.key}
              className="chart-bar-group"
              tabIndex={0}
              role="graphics-symbol"
              aria-label={`${b.fullLabel}: ${b.count} người dùng`}
              onMouseEnter={() => setActiveTrafficSlot(b.key)}
              onMouseLeave={() => setActiveTrafficSlot(null)}
              onFocus={() => setActiveTrafficSlot(b.key)}
              onBlur={() => setActiveTrafficSlot(null)}
              style={{ cursor: 'pointer' }}
            >
              <rect x={50 + idx * slotWidth} y="20" width={slotWidth} height="165" fill="transparent" />
              {isHovered && <rect x={x - 2} y="25" width={barWidth + 4} height="155" fill="rgba(6, 182, 212, 0.12)" rx="4" />}
              {height > 0 && <rect x={x} y={y} width={barWidth} height={height} fill={isHovered ? '#0891b2' : 'url(#trafficBarGrad)'} rx="3" opacity={isHovered ? 1 : 0.88} />}
              {b.isPeak && <circle cx={cx} cy={Math.max(y - 8, 20)} r="3.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />}
              {b.count > 0 && (
                <text x={cx} y={Math.min(y - 4, 168)} textAnchor="middle" fontSize="9" fontWeight="bold" fill="var(--text-main, #0f172a)" fontFamily="var(--font, sans-serif)" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {b.count}
                </text>
              )}
              {(n <= 14 || idx % 2 === 0 || isHovered) && (
                <text x={cx} y="195" textAnchor="middle" fontSize="9" fontWeight={isHovered || b.isCurrent ? 'bold' : 'normal'} fill={b.isCurrent || isHovered ? '#0891b2' : 'var(--text-muted, #64748b)'} fontFamily="var(--font, sans-serif)">
                  {b.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {activeSlot && (
        <div
          className="chart-tooltip active-tooltip"
          style={getFloatingTooltipStyle(
            ((50 + activeIdx * slotWidth + slotWidth / 2) / 940) * 100,
            (Math.max(20, 175 - (activeSlot.count / effectiveMax) * 145) / 220) * 100,
            18
          )}
        >
          <div className="tooltip-date font-bold flex items-center justify-between gap-2">
            <span>{activeSlot.fullLabel}</span>
            {activeSlot.isCurrent && <span className="badge badge-success text-2xs">Hiện tại</span>}
            {activeSlot.isPeak && <span className="badge badge-warning text-2xs">Giờ cao điểm</span>}
          </div>
          <div className="tooltip-stat"><span>Người dùng hoạt động:</span><strong className="text-cyan-600 dark:text-cyan-400 font-bold">{activeSlot.count} tài khoản</strong></div>
          <div className="tooltip-stat text-xs"><span className="text-teal inline-flex items-center gap-1"><Icon name="circle" size="xs" fill="currentColor" ariaHidden /> Khán giả:</span><span>{activeSlot.attendees}</span></div>
          <div className="tooltip-stat text-xs"><span className="text-amber inline-flex items-center gap-1"><Icon name="circle" size="xs" fill="currentColor" ariaHidden /> Ban tổ chức:</span><span>{activeSlot.organizers}</span></div>
          <div className="tooltip-stat text-xs"><span className="text-purple inline-flex items-center gap-1"><Icon name="circle" size="xs" fill="currentColor" ariaHidden /> Quản trị:</span><span>{activeSlot.admins}</span></div>
        </div>
      )}
    </ChartCard>
  );
};

export default TrafficDistributionChart;
