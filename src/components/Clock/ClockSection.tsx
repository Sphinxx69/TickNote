import { PanelRightOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import type { ClockFaceId, SecondsDisplay } from '../../types/index.ts';
import { formatTimeParts } from '../../utils/schedule.ts';
import { DateDisplay } from './DateDisplay.tsx';
import { MechanicalFlipClock } from './MechanicalFlipClock.tsx';
import { SwissDigitalClock } from './SwissDigitalClock.tsx';
import { TechnicalMonoClock } from './TechnicalMonoClock.tsx';

interface ClockSectionProps {
  now: Date;
  clockFace: ClockFaceId;
  use24Hour: boolean;
  secondsDisplay: SecondsDisplay;
  focusMode: boolean;
  pendingCount: number;
  scheduledWeekdays: Set<number>;
  onSelectWeekday: (weekday: number) => void;
  onExitFocusMode: () => void;
}

export function ClockSection({
  now,
  clockFace,
  use24Hour,
  secondsDisplay,
  focusMode,
  pendingCount,
  scheduledWeekdays,
  onSelectWeekday,
  onExitFocusMode,
}: ClockSectionProps) {
  const time = formatTimeParts(now, use24Hour);
  const secondsValue = now.getSeconds();
  const secondEven = secondsValue % 2 === 0;

  const spring = {
    layout: { type: 'spring' as const, stiffness: 170, damping: 26, mass: 0.9 },
  };

  return (
    <motion.div
      layout="position"
      transition={spring}
      className={`flex w-full flex-col ${
        focusMode ? 'items-center text-center' : 'items-start'
      }`}
    >
      <motion.div
        layout="position"
        transition={spring}
        className={focusMode ? 'flex justify-center' : ''}
      >
        {clockFace === 'swiss-digital' && (
          <SwissDigitalClock
            time={time}
            secondsDisplay={secondsDisplay}
            focusMode={focusMode}
            secondEven={secondEven}
          />
        )}

        {clockFace === 'mechanical-flip' && (
          <MechanicalFlipClock
            time={time}
            secondsDisplay={secondsDisplay}
            focusMode={focusMode}
            secondEven={secondEven}
          />
        )}

        {clockFace === 'technical-mono' && (
          <TechnicalMonoClock
            time={time}
            secondsDisplay={secondsDisplay}
            focusMode={focusMode}
            secondsValue={secondsValue}
            secondEven={secondEven}
          />
        )}
      </motion.div>

      <DateDisplay
        now={now}
        scheduledWeekdays={scheduledWeekdays}
        onSelectWeekday={onSelectWeekday}
        align={focusMode ? 'center' : 'start'}
      />

      {focusMode && (
        <button
          type="button"
          onClick={onExitFocusMode}
          className="ui-btn mt-7 inline-flex items-center gap-2 rounded-[2px] px-3.5 py-2 font-mono-tech text-[11px] font-medium tracking-[0.12em] uppercase"
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              backgroundColor:
                pendingCount > 0 ? 'var(--accent)' : 'var(--text-secondary)',
            }}
          />
          <span>{pendingCount > 0 ? `${pendingCount} PENDING` : 'ALL DONE'}</span>
          <span style={{ color: 'var(--border-hover)' }} aria-hidden="true">
            |
          </span>
          <PanelRightOpen className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Show notes</span>
        </button>
      )}
    </motion.div>
  );
}
