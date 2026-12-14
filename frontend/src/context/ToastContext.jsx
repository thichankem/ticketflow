/**
 * Universal Toast Notification System
 * File: frontend/src/context/ToastContext.jsx
 *
 * Provides a sleek, compact, accessible floating corner toast notification for user feedback
 * across all actions: payment complete, create/update/delete events, tiers, promos, posts, profile, etc.
 * Features 2.5s display duration and a visible countdown progress bar underneath each popup.
 */

import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import Icon from '../components/ui/Icon';

const ToastContext = createContext(null);

// Universal default duration: exactly 2.5 seconds (2500ms) for all notification popups
const TOAST_DEFAULT_DURATION = 3000;

// Global singleton bridge so toasts can also be triggered from anywhere (services, utilities, callbacks)
let globalToastInstance = null;

export const toast = {
  show: (options) => {
    if (globalToastInstance) {
      return globalToastInstance.show({ duration: TOAST_DEFAULT_DURATION, ...options });
    }
    console.info('[Toast]', options);
  },
  success: (message, title = 'Thành công', duration = TOAST_DEFAULT_DURATION) => {
    return toast.show({ type: 'success', message, title, duration });
  },
  error: (message, title = 'Có lỗi xảy ra', duration = TOAST_DEFAULT_DURATION) => {
    return toast.show({ type: 'error', message, title, duration });
  },
  info: (message, title = 'Thông báo', duration = TOAST_DEFAULT_DURATION) => {
    return toast.show({ type: 'info', message, title, duration });
  },
  warning: (message, title = 'Cảnh báo', duration = TOAST_DEFAULT_DURATION) => {
    return toast.show({ type: 'warning', message, title, duration });
  },
};

const ToastItem = ({ item, onRemove }) => {
  const [isPaused, setIsPaused] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const duration = item.duration || TOAST_DEFAULT_DURATION;
  const remainingTimeRef = useRef(duration);
  const timerStartRef = useRef(Date.now());
  const timerIdRef = useRef(null);

  const dismiss = useCallback(() => {
    setIsExiting(true);
    setTimeout(() => {
      onRemove(item.id);
    }, 200);
  }, [item.id, onRemove]);

  const startTimer = useCallback(() => {
    timerStartRef.current = Date.now();
    timerIdRef.current = setTimeout(() => {
      dismiss();
    }, remainingTimeRef.current);
  }, [dismiss]);

  useEffect(() => {
    startTimer();
    return () => {
      if (timerIdRef.current) clearTimeout(timerIdRef.current);
    };
  }, [startTimer]);

  const handleMouseEnter = () => {
    setIsPaused(true);
    if (timerIdRef.current) {
      clearTimeout(timerIdRef.current);
      const elapsed = Date.now() - timerStartRef.current;
      remainingTimeRef.current = Math.max(300, remainingTimeRef.current - elapsed);
    }
  };

  const handleMouseLeave = () => {
    if (isExiting) return;
    setIsPaused(false);
    startTimer();
  };

  const iconName =
    item.type === 'error'
      ? 'alert-triangle'
      : item.type === 'warning'
      ? 'alert-circle'
      : item.type === 'info'
      ? 'info'
      : 'check-circle';

  return (
    <div
      className={`tf-toast-card tf-toast-${item.type || 'success'}${isPaused ? ' tf-toast-paused' : ''}${isExiting ? ' tf-toast-exiting' : ''}`}
      role="status"
      aria-live="polite"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="tf-toast-icon-wrap" aria-hidden="true">
        <Icon name={iconName} size="sm" ariaHidden />
      </div>

      <div className="tf-toast-body">
        {item.title && <div className="tf-toast-title">{item.title}</div>}
        <div className="tf-toast-message">{item.message}</div>
      </div>

      <button
        type="button"
        className="tf-toast-close"
        onClick={dismiss}
        aria-label="Đóng thông báo"
      >
        <Icon name="x" size="xs" ariaHidden />
      </button>

      {/* Thanh thời gian chạy dưới popup (Progress Time Bar) */}
      <div className="tf-toast-progress-track" aria-hidden="true">
        <div
          className="tf-toast-progress-bar"
          style={{
            '--toast-duration': `${duration}ms`,
            animationDuration: `${duration}ms`,
            animationPlayState: isPaused ? 'paused' : 'running',
          }}
        />
      </div>
    </div>
  );
};

const ToastContainer = ({ toasts, onRemove }) => {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="tf-toast-portal" aria-label="Thông báo góc màn hình">
      {toasts.map((item) => (
        <ToastItem key={item.id} item={item} onRemove={onRemove} />
      ))}
    </div>
  );
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const idCounter = useRef(1);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    ({ message, type = 'success', title, duration = TOAST_DEFAULT_DURATION }) => {
      if (!message) return;
      const id = idCounter.current++;
      const defaultTitle =
        title ||
        (type === 'success'
          ? 'Thành công'
          : type === 'error'
          ? 'Có lỗi xảy ra'
          : type === 'warning'
          ? 'Cảnh báo'
          : 'Thông báo');

      const newToast = {
        id,
        message,
        type,
        title: defaultTitle,
        duration: duration || TOAST_DEFAULT_DURATION,
        createdAt: Date.now(),
      };

      setToasts((prev) => [...prev.slice(-4), newToast]);
      return id;
    },
    []
  );

  const success = useCallback((msg, title, duration = TOAST_DEFAULT_DURATION) => show({ type: 'success', message: msg, title, duration }), [show]);
  const error = useCallback((msg, title, duration = TOAST_DEFAULT_DURATION) => show({ type: 'error', message: msg, title, duration }), [show]);
  const info = useCallback((msg, title, duration = TOAST_DEFAULT_DURATION) => show({ type: 'info', message: msg, title, duration }), [show]);
  const warning = useCallback((msg, title, duration = TOAST_DEFAULT_DURATION) => show({ type: 'warning', message: msg, title, duration }), [show]);
  const notify = useCallback((message, type = 'success', title) => show({ type, message, title }), [show]);

  useEffect(() => {
    globalToastInstance = { show, success, error, info, warning, notify, removeToast };
    return () => {
      globalToastInstance = null;
    };
  }, [show, success, error, info, warning, notify, removeToast]);

  return (
    <ToastContext.Provider value={{ show, success, error, info, warning, notify, removeToast, toasts }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext) || toast;

export const useNotify = (defaultTitle) => {
  const ctx = useToast();
  return useCallback(
    (message, type = 'success', title = defaultTitle) => ctx.show({ type, message, title }),
    [ctx, defaultTitle]
  );
};
