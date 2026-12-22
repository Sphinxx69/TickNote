import { useCallback, useEffect, useRef, useState } from 'react';

export type WakeLockStatus = 'active' | 'inactive' | 'unsupported' | 'error';

export function useWakeLock(enabled: boolean): WakeLockStatus {
  const supported =
    typeof navigator !== 'undefined' &&
    'wakeLock' in navigator &&
    typeof navigator.wakeLock?.request === 'function';

  const [status, setStatus] = useState<WakeLockStatus>(() =>
    supported ? 'inactive' : 'unsupported',
  );
  const sentinelRef = useRef<WakeLockSentinel | null>(null);

  const releaseLock = useCallback(async () => {
    const current = sentinelRef.current;
    sentinelRef.current = null;
    if (current && !current.released) {
      try {
        await current.release();
      } catch {
        // Ignore release errors when browser already revoked the lock.
      }
    }
  }, []);

  useEffect(() => {
    if (!supported) {
      setStatus('unsupported');
      return;
    }

    if (!enabled) {
      void releaseLock();
      setStatus('inactive');
      return;
    }

    let cancelled = false;

    const requestLock = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        if (sentinelRef.current && !sentinelRef.current.released) {
          setStatus('active');
          return;
        }
        const sentinel = await navigator.wakeLock.request('screen');
        if (cancelled) {
          await sentinel.release();
          return;
        }
        sentinelRef.current = sentinel;
        setStatus('active');
        sentinel.addEventListener('release', () => {
          if (sentinelRef.current === sentinel) {
            sentinelRef.current = null;
          }
          if (!cancelled && document.visibilityState === 'visible') {
            setStatus('inactive');
          }
        });
      } catch {
        if (!cancelled) {
          setStatus('error');
        }
      }
    };

    void requestLock();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void requestLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      void releaseLock();
    };
  }, [enabled, releaseLock, supported]);

  return status;
}
