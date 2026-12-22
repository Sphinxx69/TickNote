import { useEffect, useState } from 'react';
import { toLocalDateKey } from '../utils/schedule.ts';

export interface ClockSnapshot {
  now: Date;
  dateKey: string;
}

export function useClock(): ClockSnapshot {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    let timerId: number | undefined;
    let active = true;

    const scheduleNextTick = () => {
      if (!active) return;
      const msIntoSecond = Date.now() % 1000;
      const delay = 1000 - msIntoSecond + 5;
      timerId = window.setTimeout(() => {
        if (!active) return;
        setNow(new Date());
        scheduleNextTick();
      }, delay);
    };

    scheduleNextTick();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        setNow(new Date());
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      active = false;
      if (timerId !== undefined) window.clearTimeout(timerId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return {
    now,
    dateKey: toLocalDateKey(now),
  };
}
