import React, { useState, useRef, useEffect } from 'react';
import { Icon } from '../ui/Icon';

const toLocalYMD = (date) => {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const fromLocalYMD = (str) => {
  if (!str) return null;
  const [y, m, d] = str.split('-').map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
};

const fmtDDMMYYYY = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return isNaN(d.getTime())
    ? ''
    : `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
};

const PRESETS = [
  [7, '7 ngày qua'],
  [30, '30 ngày qua'],
  ['month6', '6 tháng qua'],
  ['month12', '12 tháng qua'],
  [0, 'Tất cả thời gian', true],
];

export const DateRangePicker = ({
  startDate,
  endDate,
  onChange,
  className = '',
  compact = false,
  placeholder = 'Chọn khoảng thời gian',
  align = 'right',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [startStr, setStartStr] = useState(toLocalYMD(startDate));
  const [endStr, setEndStr] = useState(toLocalYMD(endDate));
  const containerRef = useRef(null);

  useEffect(() => {
    setStartStr(toLocalYMD(startDate));
    setEndStr(toLocalYMD(endDate));
  }, [startDate, endDate]);

  useEffect(() => {
    if (!isOpen) return;
    const onOutside = (e) => { if (containerRef.current && !containerRef.current.contains(e.target)) setIsOpen(false); };
    const onEsc = (e) => { if (e.key === 'Escape') setIsOpen(false); };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [isOpen]);

  const emitRange = (sDate, eDate, label) => {
    const start = new Date(sDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(eDate || sDate);
    end.setHours(23, 59, 59, 999);
    setStartStr(toLocalYMD(start));
    setEndStr(toLocalYMD(end));
    onChange?.({ startDate: start, endDate: end, label: label || `${fmtDDMMYYYY(start)} - ${fmtDDMMYYYY(end)}` });
    setIsOpen(false);
  };

  const handlePreset = (arg, label, isAll = false) => {
    const end = new Date();
    const start = isAll ? new Date(2024, 0, 1) : new Date();
    if (arg === 'month6') start.setMonth(start.getMonth() - 6);
    else if (arg === 'month12') start.setFullYear(start.getFullYear() - 1);
    else if (!isAll) start.setDate(start.getDate() - arg);
    emitRange(start, end, label);
  };

  const handleApply = () => {
    const s = fromLocalYMD(startStr) || fromLocalYMD(endStr);
    const e = fromLocalYMD(endStr) || s;
    if (!s) return;
    emitRange(s <= e ? s : e, s <= e ? e : s);
  };

  const displayLabel = startDate && endDate
    ? `${fmtDDMMYYYY(startDate)} – ${fmtDDMMYYYY(endDate)}`
    : startDate ? `Từ ${fmtDDMMYYYY(startDate)}`
    : endDate ? `Đến ${fmtDDMMYYYY(endDate)}`
    : placeholder;

  return (
    <div className={`date-range-picker-container ${className}`} ref={containerRef}>
      <button
        type="button"
        className={`date-range-trigger-btn ${compact ? 'is-compact' : ''} ${isOpen ? 'active' : ''} ${startDate || endDate ? 'has-value' : ''}`}
        onClick={() => setIsOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        title="Lọc dữ liệu theo thời gian bắt đầu và kết thúc"
      >
        <div className="trigger-icon-wrap" aria-hidden="true"><Icon name="calendar" size="xs" /></div>
        <span className="trigger-date-text">{displayLabel}</span>
        <Icon name="chevron-down" size="xs" className={`trigger-chevron ${isOpen ? 'rotate-180' : ''}`} ariaHidden />
      </button>

      {isOpen && (
        <div
          className={`date-range-popover animate-popup ${align === 'left' ? 'align-left' : 'align-right'}`}
          role="dialog"
          aria-label="Chọn khoảng thời gian"
          style={{ width: 'min(320px, calc(100vw - 2.5rem))', minWidth: 0, maxWidth: 'calc(100vw - 2rem)', padding: '0.85rem', flexDirection: 'column', gap: '0.75rem' }}
        >
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map(([arg, label, isAll]) => (
              <button key={label} type="button" className="calendar-preset-btn" style={{ width: 'auto', padding: '0.3rem 0.55rem' }} onClick={() => handlePreset(arg, label, isAll)}>
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-2 gap-sm">
            <div className="form-group m-0">
              <label htmlFor="drp-start" className="form-label text-xs">Từ ngày</label>
              <input id="drp-start" type="date" className="input input-sm" value={startStr} max={endStr || undefined} onChange={(e) => setStartStr(e.target.value)} />
            </div>
            <div className="form-group m-0">
              <label htmlFor="drp-end" className="form-label text-xs">Đến ngày</label>
              <input id="drp-end" type="date" className="input input-sm" value={endStr} min={startStr || undefined} onChange={(e) => setEndStr(e.target.value)} />
            </div>
          </div>

          <div className="flex flex-wrap justify-between items-center pt-2 border-t gap-xs">
            <button type="button" className="btn btn-ghost btn-xs text-muted" onClick={() => handlePreset('month6', '6 tháng qua')}>Mặc định</button>
            <div className="flex items-center gap-xs">
              <button type="button" className="btn btn-secondary btn-xs" onClick={() => setIsOpen(false)}>Đóng</button>
              <button type="button" className="btn btn-primary btn-xs" onClick={handleApply} disabled={!startStr && !endStr}>Áp dụng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DateRangePicker;
