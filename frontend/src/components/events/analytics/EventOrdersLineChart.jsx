import React from 'react';
import { formatVND } from '../../../utils/display';
import { ChartCard, SvgChartGrid } from '../../common/PageHeader';

export const EventOrdersLineChart = ({
  linePoints = [],
  linePathD = '',
  areaPathD = '',
  maxDailyOrders = 5,
  peakOrdersDay = null,
  activeLinePoint = null,
  setActiveLinePoint,
  getTooltipStyle,
}) => {
  const svgWidth = 760;
  const svgHeight = 240;
  const padLeft = 55;
  const padBottom = 40;
  const graphHeight = svgHeight - 35 - padBottom;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((pct) => Math.round(maxDailyOrders * pct));

  return (
    <ChartCard
      asSection
      minHeight={300}
      title="Số Lượt Mua Theo Thời Gian (Theo Ngày)"
      icon="trending-up"
      iconClass="text-primary shrink-0"
      headerRight={peakOrdersDay && (
        <div className="chart-peak-pill text-right">
          <span className="muted text-xs">Cao điểm: </span>
          <strong className="text-primary font-bold">{peakOrdersDay.displayDate}</strong>
          <span className="text-xs ml-xs font-semibold">({peakOrdersDay.ordersCount} lượt mua)</span>
        </div>
      )}
    >
      <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="analytics-svg-chart" preserveAspectRatio="none">
        <defs>
          <linearGradient id="ordersAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary, #0d9488)" stopOpacity="0.32" />
            <stop offset="100%" stopColor="var(--primary, #0d9488)" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        <SvgChartGrid
          ticks={ticks}
          max={maxDailyOrders}
          x1={padLeft}
          x2={svgWidth - 45}
          baseY={35 + graphHeight}
          height={graphHeight}
          labelX={padLeft - 10}
          fontSize={11}
          zeroSolid
        />

        {areaPathD && <path d={areaPathD} fill="url(#ordersAreaGradient)" />}
        {linePathD && <path d={linePathD} fill="none" stroke="var(--primary, #0d9488)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />}

        {linePoints.map((pt, idx) => (
          <g key={`pt-${idx}`}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r={activeLinePoint?.data.dateKey === pt.data.dateKey ? 7 : 4.5}
              fill="var(--bg-surface, #ffffff)"
              stroke="var(--primary, #0d9488)"
              strokeWidth="3"
              className="chart-circle-point"
              onMouseEnter={() => setActiveLinePoint(pt)}
              onMouseLeave={() => setActiveLinePoint(null)}
            />
            {(linePoints.length <= 14 || idx % 2 === 0 || idx === linePoints.length - 1) && (
              <text
                x={pt.x}
                y={svgHeight - 12}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill={activeLinePoint?.data.dateKey === pt.data.dateKey ? 'var(--primary)' : 'var(--text-muted)'}
                fontFamily="sans-serif"
              >
                {pt.data.displayDate}
              </text>
            )}
          </g>
        ))}
      </svg>

      {activeLinePoint && (
        <div className="chart-tooltip" style={getTooltipStyle(activeLinePoint)}>
          <div className="tooltip-date font-bold">{activeLinePoint.data.fullDate}</div>
          <div className="tooltip-stat"><span>Số lượt mua:</span><strong className="text-primary">{activeLinePoint.data.ordersCount} lượt</strong></div>
          <div className="tooltip-stat"><span>Doanh thu ngày:</span><strong>{formatVND(activeLinePoint.data.revenue)}</strong></div>
          <div className="tooltip-stat text-xs muted"><span>Vé bán ra:</span><span>{activeLinePoint.data.totalTickets} vé</span></div>
        </div>
      )}
    </ChartCard>
  );
};
