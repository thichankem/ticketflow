import React from 'react';
import { getHighlightRanges } from '../../utils/location';

/**
 * Highlights Vietnamese accent-insensitive matched search tokens inside plain text.
 */
export const HighlightText = ({ text, query }) => {
  const str = String(text ?? '');
  if (!str || !query || !String(query).trim()) {
    return str;
  }

  const ranges = getHighlightRanges(str, query);
  if (ranges.length === 0) {
    return str;
  }

  const parts = [];
  let cursor = 0;

  ranges.forEach(([start, end], idx) => {
    if (start > cursor) {
      parts.push(str.slice(cursor, start));
    }
    parts.push(
      <mark key={`hl-${idx}-${start}`} className="search-highlight">
        {str.slice(start, end)}
      </mark>
    );
    cursor = end;
  });

  if (cursor < str.length) {
    parts.push(str.slice(cursor));
  }

  return <>{parts}</>;
};

export default HighlightText;
