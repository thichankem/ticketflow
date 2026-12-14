import { useState, useRef, useEffect, useCallback } from 'react';
import { useToast } from '../context/ToastContext';

/**
 * Clipboard copy hook with timed copied state and toast confirmation.
 */
export function useCopyText(timeoutMs = 2200) {
  const toast = useToast();
  const [copiedValue, setCopiedValue] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const copy = useCallback(
    async (text, successMsg = null, title = 'Sao chép') => {
      if (!text) return false;
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          await navigator.clipboard.writeText(String(text));
        }
        setCopiedValue(text);
        if (successMsg) toast.success(successMsg, title);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setCopiedValue(null), timeoutMs);
        return true;
      } catch (err) {
        console.warn('Could not copy text:', err);
        return false;
      }
    },
    [timeoutMs, toast]
  );

  return { copiedValue, copy };
}

export default useCopyText;
