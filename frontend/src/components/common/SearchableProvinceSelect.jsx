import React, { useState, useRef, useEffect, useMemo } from 'react';
import { VIETNAM_PROVINCES, normalizeText } from '../../utils/location';
import { Icon } from '../ui/Icon';

/**
 * SearchableProvinceSelect Component
 * Enhanced combobox with real-time fuzzy/diacritic-insensitive search
 * for Vietnam's standardized 34 provinces & municipalities.
 */
export const SearchableProvinceSelect = ({
  id = 'province-select',
  name = 'province',
  value = '',
  onChange,
  allowAll = false,
  allLabel = 'Toàn quốc (Tất cả tỉnh/thành)',
  allValue = 'ALL',
  disabled = false,
  required = false,
  placeholder = 'Chọn tỉnh/thành phố...',
  className = '',
  ariaLabel = 'Chọn tỉnh/thành phố',
  includeIcon = true,
  title = 'Chọn tỉnh/thành',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);
  const listRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Focus search input when popover opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Filter 34 provinces by search query
  const filteredProvinces = useMemo(() => {
    const q = normalizeText(searchQuery);
    if (!q) return VIETNAM_PROVINCES;

    return VIETNAM_PROVINCES.filter((prov) => {
      const nameNorm = normalizeText(prov.name);
      const codeNorm = (prov.code || '').toLowerCase();
      if (nameNorm.includes(q) || codeNorm.includes(q)) return true;
      if (prov.aliases && prov.aliases.some((alias) => normalizeText(alias).includes(q))) {
        return true;
      }
      return false;
    });
  }, [searchQuery]);

  const handleSelect = (selectedName) => {
    if (onChange) {
      onChange({ target: { name, value: selectedName } });
    }
    setIsOpen(false);
    setSearchQuery('');
  };

  // Determine current display label
  const displayLabel = useMemo(() => {
    if (allowAll && (!value || value === allValue)) {
      return allLabel;
    }
    const found = VIETNAM_PROVINCES.find(
      (p) => p.name.toLowerCase() === (value || '').toLowerCase() || p.code === value
    );
    if (found) return found.name;
    return value || placeholder;
  }, [value, allowAll, allLabel, allValue, placeholder]);

  return (
    <div
      ref={containerRef}
      className={`searchable-province-container ${className} ${disabled ? 'disabled' : ''}`}
      style={{ position: 'relative' }}
    >
      {/* Hidden native select for form contracts, tests, and accessibility */}
      <select
        id={id}
        name={name}
        value={value}
        onChange={(e) => handleSelect(e.target.value)}
        disabled={disabled}
        required={required}
        aria-hidden="true"
        tabIndex={-1}
        className="sr-only"
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: 0,
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          border: 0,
        }}
      >
        {allowAll && <option value={allValue}>{allLabel}</option>}
        {VIETNAM_PROVINCES.map((prov) => (
          <option key={prov.code} value={prov.name}>
            {prov.name}
          </option>
        ))}
      </select>

      {/* Trigger Button */}
      <button
        type="button"
        className="searchable-province-trigger"
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        title={title}
        disabled={disabled}
      >
        {includeIcon && (
          <Icon name="location" size={17} className="province-trigger-icon" ariaHidden />
        )}
        <span className="province-trigger-text truncate">{displayLabel}</span>
        <Icon
          name="chevron-down"
          size={14}
          className={`province-chevron ${isOpen ? 'rotate-180' : ''}`}
          ariaHidden
        />
      </button>

      {/* Searchable Dropdown Popover */}
      {isOpen && (
        <div className="searchable-province-popover" role="dialog" aria-label="Tìm kiếm tỉnh thành">
          <div className="province-search-box">
            <Icon name="search" size={15} className="province-search-icon" ariaHidden />
            <input
              ref={searchInputRef}
              type="text"
              className="province-search-input"
              placeholder="Nhập tên tỉnh/thành (ví dụ: Hà Nội, Đà Nẵng...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Tìm kiếm tỉnh thành trong danh sách 34 tỉnh thành"
            />
            {searchQuery && (
              <button
                type="button"
                className="province-search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Xóa tìm kiếm"
              >
                <Icon name="x" size={13} ariaHidden />
              </button>
            )}
          </div>

          <div
            ref={listRef}
            className="province-list-wrapper"
            role="listbox"
            aria-label="Danh sách 34 tỉnh thành"
          >
            {allowAll && !searchQuery && (
              <button
                type="button"
                className={`province-list-item ${(!value || value === allValue) ? 'is-active' : ''}`}
                onClick={() => handleSelect(allValue)}
                role="option"
                aria-selected={!value || value === allValue}
              >
                <span className="font-semibold text-primary">{allLabel}</span>
                {(!value || value === allValue) && (
                  <Icon name="check" size={15} className="item-check-icon" ariaHidden />
                )}
              </button>
            )}

            {filteredProvinces.length === 0 ? (
              <div className="province-empty-msg">
                <Icon name="info" size="xs" ariaHidden />
                <span>Không tìm thấy tỉnh/thành phù hợp</span>
              </div>
            ) : (
              filteredProvinces.map((prov) => {
                const isSelected =
                  (value || '').toLowerCase() === prov.name.toLowerCase() || value === prov.code;
                return (
                  <button
                    key={prov.code}
                    type="button"
                    className={`province-list-item ${isSelected ? 'is-active' : ''}`}
                    onClick={() => handleSelect(prov.name)}
                    role="option"
                    aria-selected={isSelected}
                  >
                    <span className="province-item-name">{prov.name}</span>
                    {isSelected && (
                      <Icon name="check" size={15} className="item-check-icon" ariaHidden />
                    )}
                  </button>
                );
              })
            )}
          </div>
          <div className="province-popover-footer">
            <span>34 tỉnh thành chuẩn hóa toàn quốc</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchableProvinceSelect;
