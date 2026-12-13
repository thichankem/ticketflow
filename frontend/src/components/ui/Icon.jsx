import React from 'react';

const rawIconModules = import.meta.glob('../../assets/icons/*.svg', {
  query: '?raw',
  eager: true,
  import: 'default',
});

const ICON_SIZES = { xs: 14, sm: 16, md: 20, lg: 24, xl: 32, '2xl': 48 };

const ICON_ALIASES = {
  x: 'close',
  dashboard: 'studio',
  report: 'file-text',
  location: 'map-pin',
  community: 'compass',
  organizer: 'store',
  alert: 'alert-triangle',
  warning: 'alert-triangle',
  error: 'alert-circle',
};

function parseSvgAsset(raw) {
  if (!raw || typeof raw !== 'string') return { viewBox: '0 0 24 24', body: '' };
  const match = raw.match(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/i);
  if (!match) return { viewBox: '0 0 24 24', body: '' };
  const attrs = match[1] || '';
  const viewBoxMatch = attrs.match(/viewBox=["']([^"']+)["']/i);
  const body = (match[2] || '').replace(/<script[\s\S]*?<\/script>/gi, '').trim();
  return {
    viewBox: viewBoxMatch ? viewBoxMatch[1] : '0 0 24 24',
    body,
  };
}

const ICON_REGISTRY = Object.entries(rawIconModules).reduce((acc, [filePath, rawSvg]) => {
  const filename = filePath.split('/').pop() || '';
  const slug = filename.replace(/\.svg$/i, '').toLowerCase();
  if (slug) {
    acc[slug] = parseSvgAsset(rawSvg);
  }
  return acc;
}, {});

export const Icon = ({
  name,
  size = 'md',
  className = '',
  color = 'currentColor',
  strokeWidth = 2,
  fill = 'none',
  ariaLabel,
  ariaHidden,
  style,
  ...rest
}) => {
  if (!name) return null;

  const rawKey = String(name).toLowerCase().replace(/_/g, '-').trim();
  const normalizedKey = rawKey.replace(/\s+/g, '-');
  const resolvedName = ICON_ALIASES[rawKey] || ICON_ALIASES[normalizedKey] || rawKey;
  const asset = ICON_REGISTRY[resolvedName] || ICON_REGISTRY[normalizedKey] || ICON_REGISTRY['help-circle'];

  if (!asset) return null;

  const pixelSize = typeof size === 'number' ? size : ICON_SIZES[size] || 20;
  const isAriaHidden = ariaHidden !== undefined ? ariaHidden : !ariaLabel;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={asset.viewBox}
      width={pixelSize}
      height={pixelSize}
      fill={fill}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`tf-vector-icon ${className}`}
      aria-hidden={isAriaHidden}
      aria-label={ariaLabel}
      role={isAriaHidden ? 'presentation' : 'img'}
      style={{
        display: 'inline-block',
        verticalAlign: 'middle',
        flexShrink: 0,
        ...style,
      }}
      dangerouslySetInnerHTML={{ __html: asset.body }}
      {...rest}
    />
  );
};

export default Icon;
