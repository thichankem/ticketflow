import React from 'react';
import { Icon } from '../ui/Icon';
import { SearchInput, FilterPills, PaginationBar } from './FormControls';

/**
 * Canonical declarative DataTable component shared across Admin and Organizer dashboards.
 * Inherits `.admin-table-card`, `.admin-toolbar`, `.admin-table-container`, and `.admin-modern-table`.
 */
export const DataTable = ({
  title = null,
  icon = null,
  iconClass = 'text-primary',
  count = null,
  headerActions = null,
  columns = [],
  rows = [],
  rowKey = (row, idx) => row?.id ?? idx,
  rowClassName = null,
  search = null,
  filters = null,
  toolbarLeftExtra = null,
  toolbarRight = null,
  loading = false,
  loadingMessage = 'Đang tải dữ liệu...',
  emptyMessage = 'Không có dữ liệu phù hợp.',
  emptyState = null,
  pagination = null,
  minWidth = '720px',
  ariaLabel = null,
  className = '',
}) => {
  const hasToolbar = Boolean(search || filters || toolbarLeftExtra || toolbarRight);
  const showEmpty = !loading && rows.length === 0;

  return (
    <section className={`admin-table-card ${className}`.trim()}>
      {(title || headerActions) && (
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
          {headerActions && <div className="flex items-center gap-2 flex-wrap">{headerActions}</div>}
        </div>
      )}

      {hasToolbar && (
        <div className="admin-toolbar">
          <div className="admin-toolbar-left">
            {search && <SearchInput {...search} />}
            {toolbarLeftExtra}
            {filters && <FilterPills {...filters} />}
          </div>
          {toolbarRight && <div className="admin-toolbar-right">{toolbarRight}</div>}
        </div>
      )}

      {loading ? (
        <div className="tf-table-empty">
          <div className="spinner mx-auto mb-sm" aria-hidden="true" />
          <p className="text-sm text-muted m-0">{loadingMessage}</p>
        </div>
      ) : showEmpty && emptyState ? (
        <div className="tf-table-empty">{emptyState}</div>
      ) : (
        <div
          className="table-responsive admin-table-container"
          tabIndex={0}
          role="region"
          aria-label={ariaLabel || title || 'Bảng dữ liệu'}
        >
          <table className="data-table admin-modern-table" style={{ width: '100%', minWidth }}>
            <thead>
              <tr>
                {columns.map((col) => {
                  const align = col.headerAlign || col.align;
                  const alignCls = align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : '';
                  const style = {};
                  if (col.width) style.width = col.width;
                  if (col.minWidth) style.minWidth = col.minWidth;

                  return (
                    <th key={col.key} scope="col" className={alignCls} style={style}>
                      {col.label}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={Math.max(1, columns.length)} className="tf-table-empty">
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                rows.map((row, rowIdx) => (
                  <tr
                    key={rowKey(row, rowIdx)}
                    className={typeof rowClassName === 'function' ? rowClassName(row, rowIdx) : rowClassName || undefined}
                  >
                    {columns.map((col) => {
                      const alignCls =
                        col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : '';
                      const cls = [
                        alignCls,
                        col.mono ? 'font-mono' : '',
                        col.muted ? 'text-muted' : '',
                        col.nowrap ? 'whitespace-nowrap' : '',
                        col.cellClassName || '',
                      ]
                        .filter(Boolean)
                        .join(' ');

                      return (
                        <td key={col.key} className={cls || undefined} style={col.cellStyle}>
                          {col.render ? col.render(row, rowIdx) : row?.[col.key] ?? '—'}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {pagination && <PaginationBar {...pagination} />}
    </section>
  );
};

export default DataTable;
