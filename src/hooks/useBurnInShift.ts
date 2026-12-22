import { useEffect, useState } from 'react';

// Smooth perimeter loop within +/- 4px to redistribute OLED pixel wear.
const SHIFT_PATH: ReadonlyArray<{ x: number; y: number }> = [
  { x: 0, y: 0 },
  { x: 2, y: -2 },
  { x: 4, y: 0 },
  { x: 2, y: 2 },
  { x: 0, y: 4 },
  { x: -2, y: 2 },
  { x: -4, y: 0 },
  { x: -2, y: -2 },
  { x: 0, y: -4 },
];

const SHIFT_INTERVAL_MS = 180_000;

export function useBurnInShift(enabled: boolean): { x: number; y: number } {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setStep(0);
      return;
    }

    const intervalId = window.setInterval(() => {
      setStep((prev) => (prev + 1) % SHIFT_PATH.length);
    }, SHIFT_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [enabled]);

  return enabled ? SHIFT_PATH[step] : { x: 0, y: 0 };
}
