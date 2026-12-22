import {
  MONTH_SHORT,
  WEEKDAY_FULL,
  WEEKDAY_SHORT,
  type CompletedBehavior,
  type Note,
  type TimeParts,
} from '../types/index.ts';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Formats a Date into a local YYYY-MM-DD key so UTC offsets never shift
 * scheduled notes onto an adjacent calendar day.
 */
export function toLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/**
 * Parses a local YYYY-MM-DD key at local noon to avoid DST midnight ambiguity.
 */
export function parseLocalDateKey(key: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function getDaysInMonth(year: number, monthIndex0: number): number {
  return new Date(year, monthIndex0 + 1, 0).getDate();
}

export function isValidTimeHint(value: string): boolean {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value);
}

export function isNoteScheduledForDate(note: Note, date: Date): boolean {
  switch (note.scheduleType) {
    case 'daily':
      return true;
    case 'weekdays':
      return Array.isArray(note.weekdays) && note.weekdays.includes(date.getDay());
    case 'monthly': {
      if (typeof note.dayOfMonth !== 'number' || !Number.isFinite(note.dayOfMonth)) {
        return false;
      }
      const maxDay = getDaysInMonth(date.getFullYear(), date.getMonth());
      const clampedTarget = Math.min(Math.max(Math.round(note.dayOfMonth), 1), maxDay);
      return date.getDate() === clampedTarget;
    }
    case 'once':
      return note.date === toLocalDateKey(date);
  }
}

export function getNextDateForWeekday(weekday: number, fromDate: Date = new Date()): Date {
  const normalizedTarget = ((weekday % 7) + 7) % 7;
  const currentDay = fromDate.getDay();
  const offset = (normalizedTarget - currentDay + 7) % 7;
  return new Date(
    fromDate.getFullYear(),
    fromDate.getMonth(),
    fromDate.getDate() + offset,
    12,
    0,
    0,
    0,
  );
}

export function isNoteScheduledForWeekdayPreview(
  note: Note,
  weekday: number,
  fromDate: Date = new Date(),
): boolean {
  return isNoteScheduledForDate(note, getNextDateForWeekday(weekday, fromDate));
}

export function isNoteCompletedOnDate(note: Note, dateKey: string): boolean {
  return note.completedDates.includes(dateKey);
}

export function toggleNoteCompletion(note: Note, dateKey: string): Note {
  const exists = note.completedDates.includes(dateKey);
  const completedDates = exists
    ? note.completedDates.filter((d) => d !== dateKey)
    : [...note.completedDates, dateKey].sort();
  return { ...note, completedDates };
}

export function sortNotesForToday(
  notes: Note[],
  dateKey: string,
  completedBehavior: CompletedBehavior,
): Note[] {
  const filtered =
    completedBehavior === 'hide'
      ? notes.filter((note) => !isNoteCompletedOnDate(note, dateKey))
      : [...notes];

  return filtered.sort((a, b) => {
    const aDone = isNoteCompletedOnDate(a, dateKey);
    const bDone = isNoteCompletedOnDate(b, dateKey);
    if (aDone !== bDone) return aDone ? 1 : -1;

    const aPinned = Boolean(a.pinned);
    const bPinned = Boolean(b.pinned);
    if (aPinned !== bPinned) return aPinned ? -1 : 1;

    const aHasTime = Boolean(a.timeHint && isValidTimeHint(a.timeHint));
    const bHasTime = Boolean(b.timeHint && isValidTimeHint(b.timeHint));
    if (aHasTime !== bHasTime) return aHasTime ? -1 : 1;
    if (aHasTime && bHasTime && a.timeHint !== b.timeHint) {
      return (a.timeHint ?? '').localeCompare(b.timeHint ?? '');
    }

    return a.createdAt - b.createdAt;
  });
}

export function sortRulesForManager(notes: Note[]): Note[] {
  return [...notes].sort((a, b) => {
    const aPinned = Boolean(a.pinned);
    const bPinned = Boolean(b.pinned);
    if (aPinned !== bPinned) return aPinned ? -1 : 1;

    const aHasTime = Boolean(a.timeHint && isValidTimeHint(a.timeHint));
    const bHasTime = Boolean(b.timeHint && isValidTimeHint(b.timeHint));
    if (aHasTime !== bHasTime) return aHasTime ? -1 : 1;
    if (aHasTime && bHasTime && a.timeHint !== b.timeHint) {
      return (a.timeHint ?? '').localeCompare(b.timeHint ?? '');
    }

    return a.createdAt - b.createdAt;
  });
}

export function formatScheduleBadge(note: Note): string {
  switch (note.scheduleType) {
    case 'daily':
      return 'DAILY';
    case 'weekdays': {
      const unique = Array.from(new Set(note.weekdays ?? [])).sort((a, b) => a - b);
      if (unique.length === 0) return 'NONE';
      if (unique.length === 7) return 'DAILY';
      const sig = unique.join(',');
      if (sig === '1,2,3,4,5') return 'MON-FRI';
      if (sig === '0,6') return 'WEEKENDS';
      if (unique.length <= 3) {
        const monFirst = [...unique].sort((a, b) => {
          const aa = a === 0 ? 7 : a;
          const bb = b === 0 ? 7 : b;
          return aa - bb;
        });
        return monFirst.map((d) => WEEKDAY_SHORT[d]).join('/');
      }
      return `${unique.length} DAYS`;
    }
    case 'monthly':
      return `DAY ${note.dayOfMonth ?? 1}`;
    case 'once': {
      if (!note.date) return 'ONCE';
      const parsed = parseLocalDateKey(note.date);
      if (!parsed) return note.date;
      return `${MONTH_SHORT[parsed.getMonth()]} ${parsed.getDate()}`;
    }
  }
}

export function formatScheduleDescription(note: Note): string {
  switch (note.scheduleType) {
    case 'daily':
      return 'Every day';
    case 'weekdays': {
      const unique = Array.from(new Set(note.weekdays ?? [])).sort((a, b) => {
        const aa = a === 0 ? 7 : a;
        const bb = b === 0 ? 7 : b;
        return aa - bb;
      });
      if (unique.length === 0) return 'No days selected';
      if (unique.length === 7) return 'Every day';
      const sig = [...unique].sort((a, b) => a - b).join(',');
      if (sig === '1,2,3,4,5') return 'Weekdays (Mon to Fri)';
      if (sig === '0,6') return 'Weekends (Sat and Sun)';
      if (unique.length === 1) {
        const dayName = WEEKDAY_FULL[unique[0]];
        return `Every ${dayName.charAt(0) + dayName.slice(1).toLowerCase()}`;
      }
      return `Every ${unique.map((d) => WEEKDAY_SHORT[d]).join(', ')}`;
    }
    case 'monthly': {
      const day = note.dayOfMonth ?? 1;
      return `Monthly on day ${day}`;
    }
    case 'once': {
      if (!note.date) return 'One time';
      const parsed = parseLocalDateKey(note.date);
      if (!parsed) return note.date;
      return `Once on ${MONTH_SHORT[parsed.getMonth()]} ${parsed.getDate()}, ${parsed.getFullYear()}`;
    }
  }
}

export function formatDateHeader(date: Date): string {
  const weekday = WEEKDAY_FULL[date.getDay()];
  const month = MONTH_SHORT[date.getMonth()];
  return `${weekday} · ${month} ${date.getDate()}, ${date.getFullYear()}`;
}

export function formatShortDate(date: Date): string {
  return `${WEEKDAY_SHORT[date.getDay()]} · ${MONTH_SHORT[date.getMonth()]} ${date.getDate()}`;
}

export function formatTimeParts(date: Date, use24Hour: boolean): TimeParts {
  const rawHours = date.getHours();
  let displayHours = rawHours;
  let period: 'AM' | 'PM' | null = null;

  if (!use24Hour) {
    period = rawHours >= 12 ? 'PM' : 'AM';
    displayHours = rawHours % 12;
    if (displayHours === 0) displayHours = 12;
  }

  return {
    hours: pad2(displayHours),
    minutes: pad2(date.getMinutes()),
    seconds: pad2(date.getSeconds()),
    period,
  };
}

export function createSampleNotes(now: Date = new Date()): Note[] {
  const baseTs = now.getTime();
  return [
    {
      id: 'sample-monday-review',
      text: 'Review weekly priorities and calendar',
      timeHint: '09:00',
      scheduleType: 'weekdays',
      weekdays: [1],
      completedDates: [],
      pinned: true,
      createdAt: baseTs - 3000,
      isSample: true,
    },
    {
      id: 'sample-daily-break',
      text: 'Step away from desk for 10 min',
      timeHint: '14:00',
      scheduleType: 'daily',
      completedDates: [],
      createdAt: baseTs - 2000,
      isSample: true,
    },
    {
      id: 'sample-monthly-audit',
      text: 'Audit monthly subscriptions and invoices',
      timeHint: '18:00',
      scheduleType: 'monthly',
      dayOfMonth: now.getDate(),
      completedDates: [],
      createdAt: baseTs - 1000,
      isSample: true,
    },
  ];
}

export function generateNoteId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `note-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
