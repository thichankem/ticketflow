import React, { useId } from 'react';

/**
 * 1. VectorSpinner
 * Pure scalable SVG loader with smooth stroke-dasharray animation.
 * Replaces crude CSS border spinners with crisp, high-performance vector motion.
 */
export const VectorSpinner = ({
  size = 28,
  color = 'var(--primary, #0f766e)',
  className = '',
  ariaLabel = 'Đang tải...',
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      width={size}
      height={size}
      fill="none"
      className={`tf-vector-spinner ${className}`}
      role="status"
      aria-label={ariaLabel}
    >
      <circle
        cx="20"
        cy="20"
        r="16"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeOpacity="0.15"
      />
      <circle
        cx="20"
        cy="20"
        r="16"
        stroke={color}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray="75 100"
        className="tf-spinner-dash"
      />
    </svg>
  );
};

/**
 * 2. SuccessVectorAnimation
 * Celebratory vector badge with ticket perforation notch motifs and animated checkmark.
 * Replaces static Unicode checkmarks.
 */
export const SuccessVectorAnimation = ({
  size = 64,
  className = '',
  ariaLabel = 'Thành công',
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `tf-success-grad-${uid}`;
  const shadowId = `tf-success-shadow-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      className={`tf-success-vector ${className}`}
      role="img"
      aria-label={ariaLabel}
    >
      <defs>
        <linearGradient id={gradId} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <filter id={shadowId} x="2" y="2" width="60" height="60" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#10b981" floodOpacity="0.3" />
        </filter>
      </defs>

      {/* Ticket-notched Outer Stamp Circle */}
      <circle
        cx="32"
        cy="32"
        r="28"
        fill={`url(#${gradId})`}
        filter={`url(#${shadowId})`}
        className="tf-success-circle"
      />

      {/* Subtle Perforation Ring */}
      <circle
        cx="32"
        cy="32"
        r="22"
        stroke="#ffffff"
        strokeOpacity="0.35"
        strokeWidth="1.5"
        strokeDasharray="3 3"
      />

      {/* Dynamic Animated Checkmark Vector */}
      <path
        d="M20 33 L28 41 L44 23"
        stroke="#ffffff"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="tf-success-check"
      />
    </svg>
  );
};

/**
 * 3. PendingPaymentAnimation
 * Animated hourglass/pulse vector graphic for PENDING_PAYMENT orders.
 * Replaces static emoji timers.
 */
export const PendingPaymentAnimation = ({
  size = 64,
  className = '',
  ariaLabel = 'Đang chờ xác nhận thanh toán',
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `tf-pending-grad-${uid}`;
  const shadowId = `tf-pending-shadow-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      className={`tf-pending-vector ${className}`}
      role="img"
      aria-label={ariaLabel}
    >
      <defs>
        <linearGradient id={gradId} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <filter id={shadowId} x="2" y="2" width="60" height="60" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#f59e0b" floodOpacity="0.3" />
        </filter>
      </defs>

      <circle
        cx="32"
        cy="32"
        r="28"
        fill={`url(#${gradId})`}
        filter={`url(#${shadowId})`}
        className="tf-pending-circle"
      />

      {/* Animated Hourglass Geometry */}
      <g className="tf-hourglass-icon" transform="translate(18, 18)">
        <path
          d="M 5 6 L 23 6 L 23 9 L 16 14 L 23 19 L 23 22 L 5 22 L 5 19 L 12 14 L 5 9 Z"
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="9" y1="18" x2="19" y2="18" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
        <circle cx="14" cy="11" r="1.5" fill="#ffffff" className="tf-sand-trickle" />
      </g>
    </svg>
  );
};
