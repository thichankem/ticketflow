import React from 'react';
import { Icon } from '../../ui/Icon';
import { ChartCard, SvgChartGrid, getFloatingTooltipStyle } from '../../common/PageHeader';

const LEGEND = [
  { color: '#3b82f6', label: 'Đang mở bán' },
  { color: '#93c5fd', label: 'Đã kết thúc / Tạm dừng' },
];

export const EventCreationBarChart = ({
  monthBuckets = [],
  barChartMax = 10,
  barChartScale = null,
  activeEventMonth = null,
  setActiveEventMonth,
}) => {
  const totalEventsInPeriod = monthBuckets.reduce((sum, b) => sum + (b.eventsTotal || 0), 0);
  const effectiveMax = barChartScale?.max || barChartMax || 10;
  const ticks = barChartScale?.ticks || [0, 0.25, 0.5, 0.75, 1].map((p) => Math.round(effectiveMax * p));
  const n = Math.max(monthBuckets.length, 1);
  const slotWidth = 460 / n;
  const barWidth = Math.min(36, slotWidth * 0.65);

  const activeIdx = activeEventMonth ? monthBuckets.findIndex((item) => item.key === activeEventMonth) : -1;
  const activeBucket = activeIdx >= 0 ? monthBuckets[activeIdx] : null;

  return (
    <ChartCard
      title="Sự Kiện Theo Tháng"
      icon="calendar"
      iconClass="text-primary"
      legend={LEGEND}
      legendLabel="Chú thích phân loại sự kiện"
      headerRight={(
        <div className="text-right flex items-center gap-1.5 text-xs text-muted shrink-0 whitespace-nowrap pt-0.5">
          <span>Tổng cộng:</span>
          <strong className="text-sm text-primary font-bold tabular-nums">{totalEventsInPeriod.toLocaleString('vi-VN')} sự kiện</strong>
        </div>
      )}
    >
      <svg viewBox="0 0 540 220" className="analytics-svg-chart" role="img" aria-label="Biểu đồ cột thống kê số sự kiện theo tháng">
        <defs>
          <linearGradient id="barGradLive" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
          <linearGradient id="barGradOther" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#93c5fd" />
            <stop offset="100%" stopColor="#60a5fa" />
          </linearGradient>
        </defs>

        <SvgChartGrid ticks={ticks} max={effectiveMax} />

        {monthBuckets.map((bucket, idx) => {
          const x = 55 + idx * slotWidth + (slotWidth - barWidth) / 2;
          const totalHeight = (bucket.eventsTotal / effectiveMax) * 150;
          const liveHeight = (bucket.eventsLive / effectiveMax) * 150;
          const otherHeight = Math.max(0, totalHeight - liveHeight);
          const yTotal = 180 - totalHeight;
          const yLive = 180 - liveHeight;
          const isHovered = activeEventMonth === bucket.key;

          return (
            <g
              key={bucket.key}
              className="chart-bar-group"
              tabIndex={0}
              role="graphics-symbol"
              aria-label={`${bucket.fullLabel}: ${bucket.eventsTotal} sự kiện`}
              onMouseEnter={() => setActiveEventMonth(bucket.key)}
              onMouseLeave={() => setActiveEventMonth(null)}
              onFocus={() => setActiveEventMonth(bucket.key)}
              onBlur={() => setActiveEventMonth(null)}
              style={{ cursor: 'pointer' }}
            >
              <rect x={55 + idx * slotWidth} y="20" width={slotWidth} height="165" fill="transparent" />
              {isHovered && <rect x={x - 3} y="25" width={barWidth + 6} height="155" fill="rgba(59, 130, 246, 0.12)" rx="4" />}
              {otherHeight > 0 && (
                <rect x={x} y={yLive - otherHeight} width={barWidth} height={otherHeight} fill="url(#barGradOther)" rx={liveHeight === 0 ? 4 : 0} opacity={isHovered ? 1 : 0.85} />
              )}
              {liveHeight > 0 && (
                <rect x={x} y={yLive} width={barWidth} height={liveHeight} fill="url(#barGradLive)" rx="4" opacity={isHovered ? 1 : 0.9} />
              )}
              {bucket.eventsTotal > 0 && (
                <text x={x + barWidth / 2} y={Math.max(16, yTotal - 6)} textAnchor="middle" fontSize="10" fontWeight="bold" fill="var(--text-main, #0f172a)" fontFamily="var(--font, sans-serif)" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {bucket.eventsTotal}
                </text>
              )}
              <text x={x + barWidth / 2} y="200" textAnchor="middle" fontSize="10" fontWeight={isHovered ? 'bold' : 'normal'} fill={isHovered ? '#3b82f6' : 'var(--text-muted, #64748b)'} fontFamily="var(--font, sans-serif)">
                {bucket.label}
              </text>
            </g>
          );
        })}
      </svg>

      {activeBucket && (
        <div
          className="chart-tooltip active-tooltip"
          style={getFloatingTooltipStyle(
            ((55 + activeIdx * slotWidth + slotWidth / 2) / 540) * 100,
            (Math.max(20, 180 - (activeBucket.eventsTotal / effectiveMax) * 150) / 220) * 100,
            20
          )}
        >
          <div className="tooltip-date font-bold">{activeBucket.fullLabel}</div>
          <div className="tooltip-stat"><span>Tổng số sự kiện:</span><strong className="text-primary">{activeBucket.eventsTotal}</strong></div>
          <div className="tooltip-stat text-xs"><span className="text-good inline-flex items-center gap-1"><Icon name="circle" size="xs" fill="currentColor" ariaHidden /> Đang mở bán:</span><span>{activeBucket.eventsLive}</span></div>
          <div className="tooltip-stat text-xs"><span className="muted inline-flex items-center gap-1"><Icon name="circle" size="xs" fill="currentColor" ariaHidden /> Hoàn thành / Khác:</span><span>{activeBucket.eventsCompleted}</span></div>
        </div>
      )}
    </ChartCard>
  );
};

export default EventCreationBarChart;
