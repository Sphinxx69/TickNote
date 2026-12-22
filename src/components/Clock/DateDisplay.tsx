import {
  WEEKDAY_INITIAL,
  WEEKDAY_ORDER_MON_FIRST,
  WEEKDAY_SHORT,
} from '../../types/index.ts';
import { formatDateHeader } from '../../utils/schedule.ts';

interface DateDisplayProps {
  now: Date;
  scheduledWeekdays: Set<number>;
  onSelectWeekday: (weekday: number) => void;
  align?: 'start' | 'center';
}

export function DateDisplay({
  now,
  scheduledWeekdays,
  onSelectWeekday,
  align = 'start',
}: DateDisplayProps) {
  const todayWeekday = now.getDay();

  return (
    <div
      className={`mt-7 flex flex-col gap-3.5 sm:mt-8 ${
        align === 'center' ? 'items-center' : 'items-start'
      }`}
    >
      <p
        className="font-mono-tech text-xs font-medium tracking-[0.18em] uppercase tabular-nums sm:text-[13px]"
        style={{ color: 'var(--text-secondary)' }}
      >
        {formatDateHeader(now)}
      </p>

      <div
        className="flex flex-col gap-1.5"
        style={{ alignItems: align === 'center' ? 'center' : 'flex-start' }}
      >
        <div
          className="flex items-center gap-1.5"
          role="group"
          aria-label="Preview schedule by weekday"
        >
          {WEEKDAY_ORDER_MON_FIRST.map((day) => {
            const isToday = day === todayWeekday;
            const hasNotes = scheduledWeekdays.has(day);
            return (
              <button
                key={day}
                type="button"
                onClick={() => onSelectWeekday(day)}
                title={`Preview ${WEEKDAY_SHORT[day]} notes${hasNotes ? ' (has scheduled notes)' : ''}`}
                aria-label={`Preview ${WEEKDAY_SHORT[day]} notes${isToday ? ' (today)' : ''}${hasNotes ? ', has notes' : ''}`}
                aria-current={isToday ? 'date' : undefined}
                className={`${isToday ? 'ui-btn-active' : 'ui-btn'} relative flex h-8 w-8 items-center justify-center rounded-[2px] font-mono-tech text-[11px] font-medium`}
              >
                <span>{WEEKDAY_INITIAL[day]}</span>
                {hasNotes && (
                  <span
                    className="absolute bottom-[3px] left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full"
                    style={{
                      backgroundColor: isToday ? 'var(--accent-fg)' : 'var(--accent)',
                    }}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
        <span
          className="font-mono-tech text-[10px] tracking-[0.12em] uppercase opacity-70"
          style={{ color: 'var(--text-secondary)' }}
        >
          Click day to preview schedule
        </span>
      </div>
    </div>
  );
}
