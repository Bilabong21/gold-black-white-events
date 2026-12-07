import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Runs `fn` immediately (and whenever `deps` change), then re-runs it every
 * `intervalMs` so admin-side and backend changes appear in the console
 * without a manual page reload. Skips a tick while the tab is hidden.
 *
 * Returns `{ loading }` for the initial fetch.
 */
export function useAutoRefresh(fn, intervalMs = 15000, deps = []) {
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const [loading, setLoading] = useState(true);

  const run = useCallback(async () => {
    try {
      await fnRef.current();
    } catch {
      // keep previous data; the next tick will retry
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial / dependency-driven load
  useEffect(() => {
    setLoading(true);
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  // Polling
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') run();
    }, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, run]);

  return { loading };
}

export default useAutoRefresh;
