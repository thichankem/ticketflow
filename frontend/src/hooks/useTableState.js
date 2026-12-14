import { useState, useMemo, useCallback } from 'react';
import { matchesSearchTokens } from '../utils/location';

/**
 * Shared search, filter, and pagination state hook for table and list views.
 */
export function useTableState(
  items = [],
  {
    pageSize = 10,
    initialSearch = '',
    initialFilters = {},
    searchFields = null,
    filterFn = null,
  } = {}
) {
  const [search, setSearchRaw] = useState(initialSearch);
  const [filters, setFilters] = useState(initialFilters);
  const [currentPage, setCurrentPage] = useState(1);

  const setSearch = useCallback((value) => {
    setSearchRaw(value);
    setCurrentPage(1);
  }, []);

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  }, []);

  const resetAll = useCallback(() => {
    setSearchRaw(initialSearch);
    setFilters(initialFilters);
    setCurrentPage(1);
  }, [initialSearch, initialFilters]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (searchFields && search.trim()) {
        if (!matchesSearchTokens(search, searchFields(item))) {
          return false;
        }
      }
      if (filterFn && !filterFn(item, { search, filters })) {
        return false;
      }
      return true;
    });
  }, [items, search, filters, searchFields, filterFn]);

  const totalPages = pageSize > 0 ? Math.max(1, Math.ceil(filteredItems.length / pageSize)) : 1;
  const safePage = Math.min(currentPage, totalPages);

  const paginatedItems = useMemo(() => {
    if (!pageSize || pageSize <= 0) return filteredItems;
    const start = (safePage - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, safePage, pageSize]);

  return {
    search,
    setSearch,
    filters,
    setFilter,
    setFilters,
    resetAll,
    currentPage: safePage,
    setCurrentPage,
    totalPages,
    filteredItems,
    paginatedItems,
    paginationProps: {
      currentPage: safePage,
      totalPages,
      totalItems: filteredItems.length,
      pageSize,
      onPageChange: setCurrentPage,
    },
  };
}

export default useTableState;
