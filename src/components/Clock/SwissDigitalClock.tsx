import { AnimatePresence, motion } from 'framer-motion';
import type { SecondsDisplay, TimeParts } from '../../types/index.ts';

interface SwissDigitalClockProps {
  time: TimeParts;
  secondsDisplay: SecondsDisplay;
  focusMode: boolean;
  secondEven: boolean;
}

const SLIDE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function RollingDigit({ value, label }: { value: string; label?: string }) {
  return (
    <span
      className="relative inline-block overflow-hidden align-top tabular-nums"
      style={{ width: '0.62em', height: '1em', lineHeight: '1em' }}
      aria-label={label}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.42, ease: SLIDE_EASE }}
          className="block w-full text-center"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function SwissDigitalClock({
  time,
  secondsDisplay,
  focusMode,
  secondEven,
}: SwissDigitalClockProps) {
  const mainSize = focusMode
    ? 'clamp(4.8rem, 15.5vw, 13.5rem)'
    : 'clamp(4.5rem, 13vw, 12rem)';

  const colonOpacity =
    secondsDisplay === 'colon-tick' ? (secondEven ? 1 : 0.22) : 0.85;

  return (
    <div
      className="flex flex-col items-start select-none"
      role="timer"
      aria-live="off"
      aria-label={`${time.hours}:${time.minutes}${secondsDisplay === 'show' ? `:${time.seconds}` : ''}${time.period ? ` ${time.period}` : ''}`}
    >
      <div
        className="clock-swiss-num flex items-baseline"
        style={{ fontSize: mainSize, color: 'var(--text-primary)' }}
      >
        <div className="flex items-center">
          <RollingDigit value={time.hours[0]} />
          <RollingDigit value={time.hours[1]} />
        </div>

        <span
          className="inline-block px-[0.04em] transition-opacity duration-150"
          style={{
            opacity: colonOpacity,
            lineHeight: '0.92em',
            transform: 'translateY(-0.08em)',
          }}
          aria-hidden="true"
        >
          :
        </span>

        <div className="flex items-center">
          <RollingDigit value={time.minutes[0]} />
          <RollingDigit value={time.minutes[1]} />
        </div>

        {secondsDisplay === 'show' && (
          <div
            className="ml-[0.14em] flex items-center self-end font-mono-tech tabular-nums"
            style={{
              fontSize: '0.26em',
              lineHeight: '1.15',
              paddingBottom: '0.32em',
              color: 'var(--accent)',
              letterSpacing: '-0.02em',
            }}
          >
            <RollingDigit value={time.seconds[0]} />
            <RollingDigit value={time.seconds[1]} />
          </div>
        )}

        {time.period && (
          <span
            className="ml-[0.18em] self-start font-mono-tech font-medium tracking-[0.08em]"
            style={{
              fontSize: '0.16em',
              lineHeight: '1',
              paddingTop: '0.45em',
              color: 'var(--text-secondary)',
            }}
          >
            {time.period}
          </span>
        )}
      </div>
    </div>
  );
}
