import { useEffect, useRef, useState } from 'react';
import type { SecondsDisplay, TimeParts } from '../../types/index.ts';

interface MechanicalFlipClockProps {
  time: TimeParts;
  secondsDisplay: SecondsDisplay;
  focusMode: boolean;
  secondEven: boolean;
}

interface FlipCardProps {
  digit: string;
  compact?: boolean;
}

const FLIP_TOTAL_MS = 600;

function FlipCard({ digit, compact = false }: FlipCardProps) {
  const [current, setCurrent] = useState(digit);
  const [previous, setPrevious] = useState(digit);
  const [flipKey, setFlipKey] = useState(0);
  const [flipping, setFlipping] = useState(false);
  const currentRef = useRef(digit);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (digit === currentRef.current) return;
    setPrevious(currentRef.current);
    setCurrent(digit);
    currentRef.current = digit;
    setFlipping(true);
    setFlipKey((k) => k + 1);

    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setFlipping(false), FLIP_TOTAL_MS);
  }, [digit]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const scale = compact ? 0.44 : 1;
  const r = compact ? 3 : 5;
  const dimensions = compact
    ? {
        width: `calc(var(--flip-w) * ${scale})`,
        height: `calc(var(--flip-h) * ${scale})`,
        fontSize: `calc(var(--flip-font) * ${scale})`,
      }
    : {
        width: 'var(--flip-w)',
        height: 'var(--flip-h)',
        fontSize: 'var(--flip-font)',
      };

  const glyphColor = compact ? 'var(--accent)' : 'var(--text-primary)';

  const glyph = (value: string, bottom: boolean) => (
    <div
      className="absolute left-0 flex w-full items-center justify-center"
      style={{
        height: '200%',
        top: bottom ? '-100%' : 0,
        color: glyphColor,
        letterSpacing: '-0.03em',
      }}
    >
      {value}
    </div>
  );

  const half = (bottom: boolean): React.CSSProperties => ({
    position: 'absolute',
    left: 0,
    right: 0,
    [bottom ? 'bottom' : 'top']: 0,
    height: '50%',
    overflow: 'hidden',
    [bottom ? 'borderBottomLeftRadius' : 'borderTopLeftRadius']: r,
    [bottom ? 'borderBottomRightRadius' : 'borderTopRightRadius']: r,
    backgroundColor: bottom ? 'var(--flip-bottom)' : 'var(--flip-top)',
    willChange: 'transform',
    transform: 'translateZ(0)',
  });

  return (
    <div
      className="relative select-none font-display font-medium tabular-nums"
      style={{
        ...dimensions,
        perspective: '1100px',
        perspectiveOrigin: '50% 50%',
        lineHeight: 1,
        border: '1px solid var(--flip-edge)',
        borderRadius: compact ? 4 : 6,
        backgroundColor: 'var(--flip-bottom)',
        boxShadow:
          '0 18px 36px -14px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.05)',
      }}
    >
      {/* Static top: reveals the NEW digit as the flap falls away */}
      <div style={half(false)}>
        {glyph(current, false)}
        {flipping && (
          <div
            key={`st-${flipKey}`}
            className="flip-shade flip-shade-reveal"
            aria-hidden="true"
          />
        )}
      </div>

      {/* Static bottom: holds the OLD digit until the new flap lands */}
      <div style={half(true)}>
        {glyph(flipping ? previous : current, true)}
        {flipping && (
          <div
            key={`sb-${flipKey}`}
            className="flip-shade flip-shade-cast"
            aria-hidden="true"
          />
        )}
      </div>

      {flipping && (
        <>
          {/* Falling top flap (old digit) */}
          <div
            key={`top-${flipKey}`}
            className="flip-flap flip-flap-top"
            style={{ ...half(false), zIndex: 3, transform: undefined }}
          >
            {glyph(previous, false)}
            <div className="flip-shade flip-shade-fall" aria-hidden="true" />
          </div>

          {/* Landing bottom flap (new digit) */}
          <div
            key={`bot-${flipKey}`}
            className="flip-flap flip-flap-bottom"
            style={{ ...half(true), zIndex: 4, transform: undefined }}
          >
            {glyph(current, true)}
            <div className="flip-shade flip-shade-land" aria-hidden="true" />
          </div>
        </>
      )}

      {/* Razor-thin split-flap center hinge */}
      <div
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2"
        style={{
          height: '1px',
          backgroundColor: 'var(--flip-hinge)',
          boxShadow: '0 1px 0 rgba(255,255,255,0.04)',
          zIndex: 5,
        }}
        aria-hidden="true"
      />
    </div>
  );
}

export function MechanicalFlipClock({
  time,
  secondsDisplay,
  focusMode,
  secondEven,
}: MechanicalFlipClockProps) {
  const colonOpacity =
    secondsDisplay === 'colon-tick' ? (secondEven ? 0.9 : 0.18) : 0.65;

  return (
    <div
      className={`${focusMode ? 'clock-flip-focus' : 'clock-flip-size'} flex flex-wrap items-end gap-x-2.5 gap-y-3 sm:gap-x-3`}
      role="timer"
      aria-live="off"
      aria-label={`${time.hours}:${time.minutes}${secondsDisplay === 'show' ? `:${time.seconds}` : ''}${time.period ? ` ${time.period}` : ''}`}
    >
      <div className="flex items-center gap-1.5 sm:gap-2">
        <FlipCard digit={time.hours[0]} />
        <FlipCard digit={time.hours[1]} />
      </div>

      <div
        className="flex flex-col items-center justify-center self-center gap-2.5 px-0.5 transition-opacity duration-150"
        style={{ opacity: colonOpacity }}
        aria-hidden="true"
      >
        <span
          className="block h-2 w-2 rounded-full"
          style={{ backgroundColor: 'var(--text-secondary)' }}
        />
        <span
          className="block h-2 w-2 rounded-full"
          style={{ backgroundColor: 'var(--text-secondary)' }}
        />
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <FlipCard digit={time.minutes[0]} />
        <FlipCard digit={time.minutes[1]} />
      </div>

      {(secondsDisplay === 'show' || time.period) && (
        <div className="ml-1 flex flex-col items-start justify-end gap-2 self-end">
          {time.period && (
            <span
              className="font-mono-tech text-[11px] font-medium tracking-[0.14em]"
              style={{ color: 'var(--text-secondary)' }}
            >
              {time.period}
            </span>
          )}
          {secondsDisplay === 'show' && (
            <div className="flex items-center gap-1">
              <FlipCard digit={time.seconds[0]} compact />
              <FlipCard digit={time.seconds[1]} compact />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
