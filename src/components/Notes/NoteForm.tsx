import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  WEEKDAY_INITIAL,
  WEEKDAY_ORDER_MON_FIRST,
  WEEKDAY_SHORT,
  type Note,
  type ScheduleType,
} from '../../types/index.ts';
import type { NoteDraft } from '../../hooks/useTickNoteState.ts';
import { isValidTimeHint } from '../../utils/schedule.ts';

interface NoteFormProps {
  initialNote?: Note | null;
  todayDateKey: string;
  todayWeekday: number;
  defaultWeekday?: number;
  onSave: (draft: NoteDraft) => void;
  onCancel: () => void;
}

const SCHEDULE_OPTIONS: { id: ScheduleType; label: string }[] = [
  { id: 'daily', label: 'Every Day' },
  { id: 'weekdays', label: 'Weekdays' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'once', label: 'One-Time' },
];

export function NoteForm({
  initialNote,
  todayDateKey,
  todayWeekday,
  defaultWeekday,
  onSave,
  onCancel,
}: NoteFormProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [text, setText] = useState(initialNote?.text ?? '');
  const [timeHint, setTimeHint] = useState(initialNote?.timeHint ?? '');
  const [scheduleType, setScheduleType] = useState<ScheduleType>(
    initialNote?.scheduleType ?? 'weekdays',
  );
  const [weekdays, setWeekdays] = useState<number[]>(() => {
    if (initialNote?.weekdays && initialNote.weekdays.length > 0) {
      return initialNote.weekdays;
    }
    return [defaultWeekday !== undefined ? defaultWeekday : todayWeekday];
  });
  const [dayOfMonth, setDayOfMonth] = useState<number>(
    initialNote?.dayOfMonth ?? Number(todayDateKey.split('-')[2] ?? 1),
  );
  const [date, setDate] = useState<string>(initialNote?.date ?? todayDateKey);
  const [pinned, setPinned] = useState<boolean>(Boolean(initialNote?.pinned));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const toggleWeekday = (day: number) => {
    setError(null);
    setWeekdays((prev) => {
      if (prev.includes(day)) {
        return prev.filter((d) => d !== day);
      }
      return [...prev, day].sort((a, b) => a - b);
    });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Enter note text.');
      inputRef.current?.focus();
      return;
    }

    const cleanTime = timeHint.trim();
    if (cleanTime && !isValidTimeHint(cleanTime)) {
      setError('Use HH:MM 24-hour format for time hint.');
      return;
    }

    if (scheduleType === 'weekdays' && weekdays.length === 0) {
      setError('Select at least one weekday.');
      return;
    }

    if (scheduleType === 'monthly' && (dayOfMonth < 1 || dayOfMonth > 31)) {
      setError('Choose a day between 1 and 31.');
      return;
    }

    if (scheduleType === 'once' && !date) {
      setError('Choose a date for a one-time note.');
      return;
    }

    const draft: NoteDraft = {
      text: trimmed,
      timeHint: cleanTime || undefined,
      scheduleType,
      weekdays: scheduleType === 'weekdays' ? weekdays : undefined,
      dayOfMonth: scheduleType === 'monthly' ? dayOfMonth : undefined,
      date: scheduleType === 'once' ? date : undefined,
      pinned,
    };

    onSave(draft);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border p-4"
      style={{
        borderColor: 'var(--border-hover)',
        backgroundColor: 'var(--bg-canvas)',
      }}
    >
      <div className="mb-3 flex items-center justify-between">
        <span
          className="font-mono-tech text-[11px] font-medium tracking-[0.14em] uppercase"
          style={{ color: 'var(--text-secondary)' }}
        >
          {initialNote ? 'Edit Rule' : 'New Rule'}
        </span>
        <button
          type="button"
          onClick={() => setPinned((p) => !p)}
          aria-pressed={pinned}
          className={`${pinned ? 'ui-btn-accent-outline' : 'ui-btn-subtle'} inline-flex items-center gap-1.5 rounded-[2px] px-2 py-0.5 font-mono-tech text-[10px] tracking-[0.12em] uppercase`}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              backgroundColor: pinned ? 'var(--accent)' : 'var(--text-secondary)',
            }}
          />
          {pinned ? 'Pinned' : 'Pin'}
        </button>
      </div>

      <label className="block">
        <span className="sr-only">Note text</span>
        <input
          ref={inputRef}
          type="text"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError(null);
          }}
          placeholder="What should appear on screen?"
          maxLength={140}
          className="ui-input w-full rounded-[2px] px-3 py-2.5 text-sm"
        />
      </label>

      <div className="mt-4">
        <span
          className="mb-2 block font-mono-tech text-[10px] tracking-[0.14em] uppercase"
          style={{ color: 'var(--text-secondary)' }}
        >
          Schedule
        </span>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {SCHEDULE_OPTIONS.map((option) => {
            const active = scheduleType === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setScheduleType(option.id);
                  setError(null);
                }}
                className={`${active ? 'ui-btn-active' : 'ui-btn-subtle'} rounded-[2px] px-2 py-2 font-mono-tech text-[10px] font-medium tracking-[0.06em] uppercase`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {scheduleType === 'weekdays' && (
        <div className="mt-3.5">
          <div className="flex items-center justify-between gap-1">
            {WEEKDAY_ORDER_MON_FIRST.map((day) => {
              const selected = weekdays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleWeekday(day)}
                  title={WEEKDAY_SHORT[day]}
                  aria-label={WEEKDAY_SHORT[day]}
                  aria-pressed={selected}
                  className={`${selected ? 'ui-btn-accent-outline' : 'ui-btn-subtle'} flex h-9 flex-1 items-center justify-center rounded-[2px] font-mono-tech text-[11px] font-medium`}
                >
                  {WEEKDAY_INITIAL[day]}
                </button>
              );
            })}
          </div>
          <div className="mt-2.5 flex items-center gap-1.5">
            <span
              className="mr-1 font-mono-tech text-[10px] tracking-[0.08em] uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Quick:
            </span>
            <button
              type="button"
              onClick={() => {
                setWeekdays([1, 2, 3, 4, 5]);
                setError(null);
              }}
              className="ui-btn-subtle rounded-[2px] px-2 py-0.5 font-mono-tech text-[10px] tracking-[0.08em] uppercase"
            >
              Mon-Fri
            </button>
            <button
              type="button"
              onClick={() => {
                setWeekdays([0, 6]);
                setError(null);
              }}
              className="ui-btn-subtle rounded-[2px] px-2 py-0.5 font-mono-tech text-[10px] tracking-[0.08em] uppercase"
            >
              Weekends
            </button>
            <button
              type="button"
              onClick={() => {
                setWeekdays([0, 1, 2, 3, 4, 5, 6]);
                setError(null);
              }}
              className="ui-btn-subtle rounded-[2px] px-2 py-0.5 font-mono-tech text-[10px] tracking-[0.08em] uppercase"
            >
              All
            </button>
          </div>
        </div>
      )}

      {scheduleType === 'monthly' && (
        <div className="mt-3.5">
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2">
              <span
                className="font-mono-tech text-[11px] tracking-[0.08em] uppercase"
                style={{ color: 'var(--text-secondary)' }}
              >
                Day of month
              </span>
              <select
                value={dayOfMonth}
                onChange={(e) => setDayOfMonth(Number(e.target.value))}
                className="ui-input rounded-[2px] px-2.5 py-1.5 font-mono-tech text-xs tabular-nums"
              >
                {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {dayOfMonth >= 29 && (
            <p
              className="mt-1.5 font-mono-tech text-[10px]"
              style={{ color: 'var(--text-secondary)' }}
            >
              Clamps to last day in shorter months.
            </p>
          )}
        </div>
      )}

      {scheduleType === 'once' && (
        <div className="mt-3.5">
          <label className="flex items-center gap-3">
            <span
              className="font-mono-tech text-[11px] tracking-[0.08em] uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Date
            </span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="ui-input rounded-[2px] px-2.5 py-1.5 font-mono-tech text-xs tabular-nums"
            />
          </label>
        </div>
      )}

      <div className="mt-3.5 flex items-center gap-3">
        <label className="flex items-center gap-2">
          <span
            className="font-mono-tech text-[10px] tracking-[0.12em] uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Time hint (optional)
          </span>
          <input
            type="time"
            value={timeHint}
            onChange={(e) => {
              setTimeHint(e.target.value);
              if (error) setError(null);
            }}
            className="ui-input rounded-[2px] px-2 py-1 font-mono-tech text-xs tabular-nums"
          />
        </label>
        {timeHint && (
          <button
            type="button"
            onClick={() => setTimeHint('')}
            className="ui-btn-subtle rounded-[2px] px-2 py-0.5 font-mono-tech text-[10px] uppercase"
          >
            Clear
          </button>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3 font-mono-tech text-[11px]"
          style={{ color: 'var(--danger)' }}
        >
          {error}
        </p>
      )}

      <div
        className="mt-4 flex items-center justify-end gap-2 border-t pt-3"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <button
          type="button"
          onClick={onCancel}
          className="ui-btn-subtle rounded-[2px] px-3 py-1.5 font-mono-tech text-[11px] tracking-[0.1em] uppercase"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="ui-btn-primary rounded-[2px] px-3.5 py-1.5 font-mono-tech text-[11px] font-medium tracking-[0.1em] uppercase"
        >
          {initialNote ? 'Save' : 'Create'}
        </button>
      </div>
    </form>
  );
}
