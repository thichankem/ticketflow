import React from 'react';
import { Icon } from '../ui/Icon';

/**
 * Standardized PageHeader component with title, description, and primary/secondary actions.
 */
export const PageHeader = ({
  title,
  subtitle,
  badge,
  actions,
  children,
  className = '',
}) => {
  return (
    <div
      className={`page-header-container ${className}`}
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '1.5rem',
      }}
    >
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700 }}>{title}</h1>
          {badge}
        </div>
        {subtitle && (
          <p className="text-muted" style={{ margin: '0.35rem 0 0 0', fontSize: '0.95rem' }}>
            {subtitle}
          </p>
        )}
        {children}
      </div>

      {actions && (
        <div
          className="page-header-actions"
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}
        >
          {actions}
        </div>
      )}
    </div>
  );
};

export const KpiStatGrid = ({ cards = [] }) => (
  <div className="kpi-grid">
    {cards.map((c) => (
      <article key={c.key || c.title} className={`card kpi analytics-kpi-card ${c.cardClass || ''}`}>
        <div className="flex justify-between items-start mb-xs">
          <div className="kpi-icon-wrap" style={{ background: c.bg, color: c.color, marginBottom: 0 }}>
            <Icon name={c.icon} size="lg" ariaHidden />
          </div>
        </div>
        <span className="muted text-xs font-medium block">{c.title}</span>
        <div className="flex items-baseline gap-2 my-1">
          <strong className={`text-2xl md:text-3xl ${c.valueCls || 'text-main'} font-extrabold tracking-tight tabular-nums`}>
            {c.value}
          </strong>
          {c.unit && <span className="text-xs text-muted font-medium">{c.unit}</span>}
        </div>
        {c.middle}
        <div className="flex justify-between items-center text-xs pt-2 border-t text-muted mt-auto">
          <span>{c.footLeft}</span>
          {c.footRight !== undefined && <span className={`${c.footCls || ''} font-bold tabular-nums`}>{c.footRight}</span>}
        </div>
      </article>
    ))}
  </div>
);

export const getFloatingTooltipStyle = (percentX, percentY, edgePct = 20) => {
  const tx = percentX < edgePct ? '-5%' : percentX > 100 - edgePct ? '-95%' : '-50%';
  const [ty, oy] = percentY < 32 ? ['0%', '12px'] : ['-100%', '-10px'];
  return { left: `${percentX}%`, top: `${percentY}%`, transform: `translate(${tx}, ${ty}) translateY(${oy})` };
};

export const SvgChartGrid = ({
  ticks = [],
  max = 10,
  x1 = 45,
  x2 = 520,
  baseY = 180,
  height = 150,
  labelX = 38,
  fontSize = 10,
  zeroSolid = false,
}) => ticks.map((val, idx) => {
  const pct = max > 0 ? val / max : 0;
  const y = baseY - pct * height;
  const isZero = zeroSolid && pct === 0;
  return (
    <g key={idx}>
      <line
        x1={x1}
        y1={y}
        x2={x2}
        y2={y}
        stroke={zeroSolid ? 'var(--border-default, #e2e8f0)' : 'var(--border-subtle, #e2e8f0)'}
        strokeDasharray={isZero ? 'none' : '4 4'}
        strokeWidth={isZero ? '1.5' : '1'}
        opacity={zeroSolid ? 0.65 : 1}
      />
      <text
        x={labelX}
        y={y + 3}
        textAnchor="end"
        fontSize={fontSize}
        fill={zeroSolid ? 'var(--text-faint, #94a3b8)' : 'var(--text-muted, #64748b)'}
        fontFamily="var(--font, sans-serif)"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {val}
      </text>
    </g>
  );
});

export const ChartCard = ({
  title,
  icon,
  iconClass = 'text-primary',
  legend = [],
  legendLabel,
  headerLeftExtra,
  headerRight,
  asSection = false,
  minHeight = 320,
  children,
}) => {
  const Tag = asSection ? 'section' : 'article';
  const Heading = asSection ? 'h2' : 'h3';
  return (
    <Tag className="card chart-container-card" style={{ contentVisibility: 'auto', containIntrinsicSize: `auto ${minHeight}px` }}>
      <div className="flex justify-between items-start flex-wrap mb-sm gap-sm">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            {icon && <Icon name={icon} size="sm" className={iconClass} ariaHidden />}
            <Heading className="panel-title mb-0 text-base font-bold text-slate-900 dark:text-slate-100">{title}</Heading>
            {headerLeftExtra}
          </div>
          {legend.length > 0 && (
            <div className="chart-legend-row" role="list" aria-label={legendLabel}>
              {legend.map((item) => (
                <div key={item.label} className="legend-item" role="listitem">
                  <span className="legend-color-dot" style={{ background: item.color }} />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        {headerRight}
      </div>
      <div className="svg-chart-wrapper relative">{children}</div>
    </Tag>
  );
};

export default PageHeader;
