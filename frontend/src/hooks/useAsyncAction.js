import { useState, useCallback } from 'react';

/**
 * Wraps an async action with double-submit guard and busy state.
 */
export function useAsyncAction() {
  const [busy, setBusy] = useState(false);

  const run = useCallback(
    async (fn) => {
      if (busy) return undefined;
      setBusy(true);
      try {
        return await fn();
      } finally {
        setBusy(false);
      }
    },
    [busy]
  );

  return { busy, run };
}

export default useAsyncAction;
