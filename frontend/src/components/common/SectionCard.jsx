import React from 'react';
import { Icon } from '../ui/Icon';

/**
 * Standardized card container with optional header (icon, title, count, actions).
 */
export const SectionCard = ({
  title = null,
  icon = null,
  iconClass = 'text-primary',
  count = null,
  actions = null,
  noPadding = false,
  className = '',
  children,
}) => (
  <section className={`tf-section-card ${className}`.trim()}>
    {(title || actions) && (
      <div className="tf-section-card-header">
        <div className="flex items-center gap-2 flex-wrap">
          {title && (
            <h3 className="tf-section-card-title">
              {icon && <Icon name={icon} size="sm" className={iconClass} ariaHidden />}
              <span>{title}</span>
            </h3>
          )}
          {count != null && <span className="text-xs text-muted">{count}</span>}
        </div>
        {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
      </div>
    )}
    <div className={noPadding ? '' : 'tf-section-card-body'}>{children}</div>
  </section>
);

/**
 * Clean aligned key-value list used across detail sidebars and summary modals.
 */
export const KeyValueList = ({ items = [], className = '' }) => (
  <div className={`tf-kv-list ${className}`.trim()}>
    {items.map((item, idx) => (
      <div key={item.key || item.label || idx} className="tf-kv-row">
        <span className="tf-kv-label">{item.label}</span>
        <span
          className={`tf-kv-value ${item.mono ? 'font-mono' : ''} ${item.truncate ? 'truncate' : ''}`.trim()}
          style={item.maxWidth ? { maxWidth: item.maxWidth } : undefined}
          title={item.title}
        >
          {item.value}
        </span>
      </div>
    ))}
  </div>
);

export const LoadingState = ({ message = 'Đang tải dữ liệu...', className = '' }) => (
  <div className={`tf-loading-center ${className}`.trim()}>
    <div className="spinner" aria-hidden="true" />
    <p className="text-muted text-sm font-medium m-0">{message}</p>
  </div>
);

export const EmptyState = ({
  icon = 'alert-triangle',
  iconDanger = false,
  illustration = null,
  title,
  message,
  action = null,
  className = '',
}) => (
  <div className={`card empty-state tf-empty-card ${className}`.trim()}>
    {illustration ? (
      <div className="empty-icon">{illustration}</div>
    ) : (
      icon && (
        <div className={`tf-empty-icon-circle ${iconDanger ? 'is-danger' : ''}`}>
          <Icon name={icon} size="lg" ariaHidden />
        </div>
      )
    )}
    {title && <h2 className="text-xl font-bold m-0 text-main">{title}</h2>}
    {message && <p className="text-muted text-sm m-0">{message}</p>}
    {action && <div className="mt-xs">{action}</div>}
  </div>
);

export default SectionCard;
