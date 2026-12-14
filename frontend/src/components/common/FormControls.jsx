import React, { useState } from 'react';
import { Icon } from '../ui/Icon';

const SEARCH_VARIANTS = {
  admin: {
    wrapper: 'admin-search-wrapper',
    input: 'admin-search-input',
    icon: 'admin-search-icon',
    clear: 'admin-search-clear',
  },
  compact: {
    wrapper: 'search-box-compact',
    input: 'input input-sm',
    icon: 'search-input-icon',
    clear: 'search-clear-btn',
  },
  inline: {
    wrapper: 'search-box-wrap',
    input: 'input input-sm',
    icon: 'search-icon',
    clear: 'search-clear',
  },
  notif: {
    wrapper: 'notif-search-box flex items-center',
    input: 'notif-search-input',
    icon: 'notif-search-icon',
    clear: 'notif-search-clear flex items-center justify-center',
  },
};

export const SearchInput = ({
  id,
  value,
  onChange,
  placeholder = 'Tìm kiếm...',
  variant = 'admin',
  className = '',
  wrapperClassName,
  inputClassName,
  clearClassName,
  iconClassName,
  ariaLabel,
  'aria-label': ariaLabelAttr,
}) => {
  const styles = SEARCH_VARIANTS[variant] || SEARCH_VARIANTS.admin;
  const resolvedLabel = ariaLabelAttr || ariaLabel || placeholder;

  return (
    <div className={`${wrapperClassName || styles.wrapper} ${className}`.trim()}>
      <Icon name="search" size="xs" className={iconClassName || styles.icon} ariaHidden />
      <input
        id={id}
        type="search"
        className={inputClassName || styles.input}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={resolvedLabel}
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
      />
      {value ? (
        <button
          type="button"
          className={clearClassName || styles.clear}
          onClick={() => onChange('')}
          aria-label="Xóa tìm kiếm"
        >
          <Icon name="close" size="xs" ariaHidden />
        </button>
      ) : null}
    </div>
  );
};

export const FilterPills = ({
  options = [],
  value,
  onChange,
  label = null,
  ariaLabel = 'Bộ lọc',
}) => (
  <div className="filter-pills flex items-center gap-xs flex-wrap" role="group" aria-label={ariaLabel}>
    {label && <span className="muted text-xs mr-xs font-semibold">{label}</span>}
    {options.map((opt) => (
      <button
        key={opt.key}
        type="button"
        className={`filter-pill ${value === opt.key ? 'active' : ''}`}
        onClick={() => onChange(opt.key)}
      >
        {opt.label}
        {opt.count !== undefined ? ` (${opt.count})` : ''}
      </button>
    ))}
  </div>
);

export const PaginationBar = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  itemLabel = 'mục',
  onPageChange,
}) => {
  if (totalPages <= 1) return null;
  const startIdx = (currentPage - 1) * pageSize;
  const endIdx = Math.min(totalItems, currentPage * pageSize);

  return (
    <div className="admin-pagination-bar">
      <div className="text-sm text-muted">
        Hiển thị <strong>{startIdx + 1}</strong> – <strong>{endIdx}</strong> trong <strong>{totalItems}</strong> {itemLabel}
      </div>
      <div className="admin-page-controls">
        <button
          type="button"
          className="admin-page-btn"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Trước
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1)
          .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
          .map((p, i, arr) => (
            <React.Fragment key={p}>
              {i > 0 && arr[i - 1] !== p - 1 && <span className="muted px-xs">...</span>}
              <button
                type="button"
                className={`admin-page-btn ${currentPage === p ? 'active' : ''}`}
                onClick={() => onPageChange(p)}
              >
                {p}
              </button>
            </React.Fragment>
          ))}
        <button
          type="button"
          className="admin-page-btn"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Sau
        </button>
      </div>
    </div>
  );
};

export const PasswordInput = ({
  id,
  value,
  onChange,
  placeholder = '••••••••',
  required = true,
  minLength,
  autoComplete = 'current-password',
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="password-input-group">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        className="input"
        required={required}
        minLength={minLength}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
      <button
        type="button"
        className="password-toggle-btn flex items-center justify-center"
        onClick={() => setVisible((prev) => !prev)}
        aria-pressed={visible}
        aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
      >
        <Icon name={visible ? 'eye-off' : 'eye'} size="sm" ariaHidden />
      </button>
    </div>
  );
};

export const EventSelectorBar = ({ id, selectedEventId, events = [], onSelectEvent, hide = false }) => {
  if (hide || events.length === 0) return null;
  return (
    <div className="card toolbar flex items-center justify-between flex-wrap gap-sm">
      <div className="flex items-center gap-sm flex-1" style={{ minWidth: '280px' }}>
        <label htmlFor={id} className="font-bold whitespace-nowrap">
          Chọn sự kiện:
        </label>
        <select
          id={id}
          className="select max-w-400"
          value={selectedEventId || ''}
          onChange={(e) => onSelectEvent && onSelectEvent(e.target.value)}
        >
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>
              #{ev.id} - {ev.title} ({ev.status})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
