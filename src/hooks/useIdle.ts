import { useEffect, useRef, useState } from 'react';

export function useIdle(timeoutMs: number = 4000, disabled: boolean = false): boolean {
  const [isIdle, setIsIdle] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (disabled) {
      setIsIdle(false);
      if (timerRef.current !== undefined) {
        window.clearTimeout(timerRef.current);
        timerRef.current = undefined;
      }
      return;
    }

    const resetTimer = () => {
      setIsIdle(false);
      if (timerRef.current !== undefined) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setIsIdle(true);
      }, timeoutMs);
    };

    resetTimer();

    const events: (keyof WindowEventMap)[] = [
      'pointermove',
      'pointerdown',
      'touchstart',
      'keydown',
    ];

    events.forEach((eventName) => {
      window.addEventListener(eventName, resetTimer, { passive: true });
    });

    return () => {
      if (timerRef.current !== undefined) {
        window.clearTimeout(timerRef.current);
      }
      events.forEach((eventName) => {
        window.removeEventListener(eventName, resetTimer);
      });
    };
  }, [timeoutMs, disabled]);

  return disabled ? false : isIdle;
}
