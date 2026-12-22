import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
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

function FlipCard({ digit, compact = false }: FlipCardProps) {
  const [current, setCurrent] = useState(digit);
  const [previous, setPrevious] = useState(digit);
  const [flipKey, setFlipKey] = useState(0);
  const [flipping, setFlipping] = useState(false);

  useEffect(() => {
    if (digit === current) return;
    setPrevious(current);
    setCurrent(digit);
    setFlipping(true);
    setFlipKey((k) => k + 1);

    const timer = window.setTimeout(() => {
      setFlipping(false);
    }, 720);
    return () => window.clearTimeout(timer);
  }, [digit, current]);

  const dimensions = compact
    ? {
        width: 'calc(var(--flip-w) * 0.44)',
        height: 'calc(var(--flip-h) * 0.44)',
        fontSize: 'calc(var(--flip-font) * 0.44)',
      }
    : {
        width: 'var(--flip-w)',
        height: 'var(--flip-h)',
        fontSize: 'var(--flip-font)',
      };

  const glyphColor = compact ? 'var(--accent)' : 'var(--text-primary)';

  return (
    <div
      className="relative select-none font-display font-medium tabular-nums"
      style={{
        ...dimensions,
        perspective: '800px',
        lineHeight: 1,
        border: '1px solid var(--flip-edge)',
        borderRadius: compact ? '4px' : '6px',
        backgroundColor: 'var(--flip-bottom)',
        boxShadow:
          '0 18px 36px -14px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.05)',
      }}
    >
      {/* Static upper half: new digit */}
      <div
        className="absolute inset-x-0 top-0 overflow-hidden"
        style={{
          height: '50%',
          backgroundColor: 'var(--flip-top)',
          borderTopLeftRadius: compact ? '3px' : '5px',
          borderTopRightRadius: compact ? '3px' : '5px',
        }}
      >
        <div
          className="flex w-full items-center justify-center"
          style={{
            height: '200%',
            color: glyphColor,
            letterSpacing: '-0.03em',
          }}
        >
          {current}
        </div>
      </div>

      {/* Static lower half: old digit while flipping, else current digit */}
      <div
        className="absolute inset-x-0 bottom-0 overflow-hidden"
        style={{
          height: '50%',
          backgroundColor: 'var(--flip-bottom)',
          borderBottomLeftRadius: compact ? '3px' : '5px',
          borderBottomRightRadius: compact ? '3px' : '5px',
        }}
      >
        <div
          className="flex w-full items-center justify-center"
          style={{
            height: '200%',
            transform: 'translateY(-50%)',
            color: glyphColor,
            letterSpacing: '-0.03em',
          }}
        >
          {flipping ? previous : current}
        </div>
      </div>

      {/* Animated falling top flap: previous digit */}
      {flipping && (
        <motion.div
          key={`top-${flipKey}`}
          initial={{ rotateX: 0 }}
          animate={{ rotateX: -90 }}
          transition={{ duration: 0.26, ease: [0.5, 0, 0.9, 0.6] }}
          className="absolute inset-x-0 top-0 overflow-hidden"
          style={{
            height: '50%',
            backgroundColor: 'var(--flip-top)',
            backgroundImage: 'linear-gradient(to bottom, rgba(255,255,255,0.04), rgba(0,0,0,0.18))',
            transformOrigin: 'bottom center',
            backfaceVisibility: 'hidden',
            borderTopLeftRadius: compact ? '3px' : '5px',
            borderTopRightRadius: compact ? '3px' : '5px',
            zIndex: 3,
          }}
        >
          <div
            className="flex w-full items-center justify-center"
            style={{
              height: '200%',
              color: glyphColor,
              letterSpacing: '-0.03em',
            }}
          >
            {previous}
          </div>
        </motion.div>
      )}

      {/* Animated unfolding bottom flap: new digit */}
      {flipping && (
        <motion.div
          key={`bot-${flipKey}`}
          initial={{ rotateX: 90 }}
          animate={{ rotateX: 0 }}
          transition={{ duration: 0.42, delay: 0.24, ease: [0.34, 1.4, 0.5, 1] }}
          className="absolute inset-x-0 bottom-0 overflow-hidden"
          style={{
            height: '50%',
            backgroundColor: 'var(--flip-bottom)',
            backgroundImage: 'linear-gradient(to bottom, rgba(0,0,0,0.22), rgba(255,255,255,0.02))',
            transformOrigin: 'top center',
            backfaceVisibility: 'hidden',
            borderBottomLeftRadius: compact ? '3px' : '5px',
            borderBottomRightRadius: compact ? '3px' : '5px',
            zIndex: 4,
          }}
        >
          <div
            className="flex w-full items-center justify-center"
            style={{
              height: '200%',
              transform: 'translateY(-50%)',
              color: glyphColor,
              letterSpacing: '-0.03em',
            }}
          >
            {current}
          </div>
        </motion.div>
      )}

      {/* Razor-thin split-flap center hinge */}
      <div
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2"
        style={{
          height: '1px',
          backgroundColor: 'var(--flip-hinge)',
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
