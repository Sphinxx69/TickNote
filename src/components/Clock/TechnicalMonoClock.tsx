import { motion } from 'framer-motion';
import type { SecondsDisplay, TimeParts } from '../../types/index.ts';

interface TechnicalMonoClockProps {
  time: TimeParts;
  secondsDisplay: SecondsDisplay;
  focusMode: boolean;
  secondsValue: number;
  secondEven: boolean;
}

export function TechnicalMonoClock({
  time,
  secondsDisplay,
  focusMode,
  secondsValue,
  secondEven,
}: TechnicalMonoClockProps) {
  const fontSize = focusMode
    ? 'clamp(3.6rem, 11.5vw, 10rem)'
    : 'clamp(3.1rem, 9.2vw, 8.2rem)';

  const progress = Math.min(Math.max((secondsValue + 1) / 60, 0), 1);
  const colonOpacity =
    secondsDisplay === 'colon-tick' ? (secondEven ? 1 : 0.22) : 0.85;

  return (
    <div
      className="inline-flex flex-col select-none"
      role="timer"
      aria-live="off"
      aria-label={`${time.hours}:${time.minutes}${secondsDisplay === 'show' ? `:${time.seconds}` : ''}${time.period ? ` ${time.period}` : ''}`}
    >
      <div
        className="font-mono-tech tabular-nums flex items-baseline font-medium tracking-[-0.04em]"
        style={{ fontSize, lineHeight: 1, color: 'var(--text-primary)' }}
      >
        <span>{time.hours}</span>
        <span
          className="px-[0.04em] transition-opacity duration-150"
          style={{ opacity: colonOpacity }}
          aria-hidden="true"
        >
          :
        </span>
        <span>{time.minutes}</span>

        {secondsDisplay === 'show' && (
          <span
            className="ml-[0.14em]"
            style={{ fontSize: '0.38em', color: 'var(--accent)' }}
          >
            :{time.seconds}
          </span>
        )}

        {time.period && (
          <span
            className="ml-[0.28em] self-start text-[0.19em] tracking-[0.1em]"
            style={{ color: 'var(--text-secondary)', paddingTop: '0.45em' }}
          >
            {time.period}
          </span>
        )}
      </div>

      {/* 2px hairline progress track for current minute's seconds */}
      <div className="mt-5 w-full">
        <div
          className="relative h-[2px] w-full overflow-hidden"
          style={{ backgroundColor: 'var(--border-subtle)' }}
          aria-hidden="true"
        >
          <motion.div
            className="absolute inset-0 origin-left"
            style={{ backgroundColor: 'var(--accent)' }}
            animate={{ scaleX: progress }}
            transition={{
              duration: secondsValue === 0 ? 0.15 : 0.9,
              ease: [0.22, 1, 0.36, 1],
            }}
          />
        </div>
        <div
          className="mt-2 flex items-center justify-between font-mono-tech text-[11px] tracking-[0.12em] tabular-nums"
          style={{ color: 'var(--text-secondary)' }}
        >
          <span>00</span>
          <span>SEC {time.seconds} / 60</span>
          <span>59</span>
        </div>
      </div>
    </div>
  );
}
