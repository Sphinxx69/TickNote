import { describe, expect, it } from 'vitest';
import type { Note } from '../types/index.ts';
import {
  formatDateHeader,
  formatScheduleBadge,
  formatTimeParts,
  getNextDateForWeekday,
  isNoteCompletedOnDate,
  isNoteScheduledForDate,
  isNoteScheduledForWeekdayPreview,
  sortNotesForToday,
  toLocalDateKey,
  toggleNoteCompletion,
} from './schedule.ts';

function makeNote(overrides: Partial<Note>): Note {
  return {
    id: overrides.id ?? 'n1',
    text: overrides.text ?? 'Test note',
    scheduleType: overrides.scheduleType ?? 'daily',
    completedDates: overrides.completedDates ?? [],
    createdAt: overrides.createdAt ?? 1000,
    ...overrides,
  };
}

describe('toLocalDateKey and midnight rollover', () => {
  it('formats local calendar dates without UTC shifting', () => {
    const lateNight = new Date(2026, 11, 22, 23, 59, 59);
    const midnight = new Date(2026, 11, 23, 0, 0, 0);

    expect(toLocalDateKey(lateNight)).toBe('2026-12-22');
    expect(toLocalDateKey(midnight)).toBe('2026-12-23');
  });

  it('refreshes daily completion state on midnight rollover', () => {
    const note = makeNote({
      scheduleType: 'daily',
      completedDates: ['2026-12-22'],
    });
    const beforeMidnight = new Date(2026, 11, 22, 23, 59, 59);
    const afterMidnight = new Date(2026, 11, 23, 0, 0, 0);

    expect(isNoteScheduledForDate(note, beforeMidnight)).toBe(true);
    expect(isNoteCompletedOnDate(note, toLocalDateKey(beforeMidnight))).toBe(true);

    expect(isNoteScheduledForDate(note, afterMidnight)).toBe(true);
    expect(isNoteCompletedOnDate(note, toLocalDateKey(afterMidnight))).toBe(false);
  });
});

describe('monthly day clamping', () => {
  const day31Note = makeNote({ scheduleType: 'monthly', dayOfMonth: 31 });

  it('clamps day 31 to Feb 28 in a non-leap year', () => {
    expect(isNoteScheduledForDate(day31Note, new Date(2026, 1, 27))).toBe(false);
    expect(isNoteScheduledForDate(day31Note, new Date(2026, 1, 28))).toBe(true);
  });

  it('clamps day 31 to Feb 29 in a leap year', () => {
    expect(isNoteScheduledForDate(day31Note, new Date(2028, 1, 28))).toBe(false);
    expect(isNoteScheduledForDate(day31Note, new Date(2028, 1, 29))).toBe(true);
  });

  it('clamps day 31 to Apr 30 and fires on Mar 31', () => {
    expect(isNoteScheduledForDate(day31Note, new Date(2026, 3, 29))).toBe(false);
    expect(isNoteScheduledForDate(day31Note, new Date(2026, 3, 30))).toBe(true);
    expect(isNoteScheduledForDate(day31Note, new Date(2026, 2, 31))).toBe(true);
    expect(isNoteScheduledForDate(day31Note, new Date(2026, 2, 30))).toBe(false);
  });
});

describe('weekday rules and preview', () => {
  it('matches Every Monday and Mon/Wed/Fri accurately', () => {
    const mondayOnly = makeNote({ scheduleType: 'weekdays', weekdays: [1] });
    const mwf = makeNote({ scheduleType: 'weekdays', weekdays: [1, 3, 5] });

    const wednesday = new Date(2026, 11, 23, 12, 0, 0); // Wednesday
    const nextMonday = getNextDateForWeekday(1, wednesday);
    expect(nextMonday.getDay()).toBe(1);
    expect(toLocalDateKey(nextMonday)).toBe('2026-12-28');

    expect(isNoteScheduledForDate(mondayOnly, wednesday)).toBe(false);
    expect(isNoteScheduledForWeekdayPreview(mondayOnly, 1, wednesday)).toBe(true);
    expect(isNoteScheduledForWeekdayPreview(mondayOnly, 2, wednesday)).toBe(false);

    expect(isNoteScheduledForDate(mwf, wednesday)).toBe(true);
    expect(isNoteScheduledForWeekdayPreview(mwf, 5, wednesday)).toBe(true);
    expect(isNoteScheduledForWeekdayPreview(mwf, 0, wednesday)).toBe(false);
  });

  it('matches one-time notes on exact local date only', () => {
    const once = makeNote({ scheduleType: 'once', date: '2026-12-25' });
    expect(isNoteScheduledForDate(once, new Date(2026, 11, 24))).toBe(false);
    expect(isNoteScheduledForDate(once, new Date(2026, 11, 25))).toBe(true);
    expect(isNoteScheduledForDate(once, new Date(2026, 11, 26))).toBe(false);
  });
});

describe('completion, sorting, and formatting', () => {
  it('toggles per-occurrence completion without removing other dates', () => {
    const note = makeNote({ completedDates: ['2026-12-16'] });
    const checked = toggleNoteCompletion(note, '2026-12-23');
    expect(checked.completedDates).toEqual(['2026-12-16', '2026-12-23']);

    const unchecked = toggleNoteCompletion(checked, '2026-12-23');
    expect(unchecked.completedDates).toEqual(['2026-12-16']);
  });

  it('sorts incomplete before completed, pinned first, then timeHint ascending', () => {
    const dateKey = '2026-12-23';
    const notes: Note[] = [
      makeNote({ id: 'done', completedDates: [dateKey], timeHint: '08:00', pinned: true }),
      makeNote({ id: 'late', timeHint: '18:00' }),
      makeNote({ id: 'early', timeHint: '09:00' }),
      makeNote({ id: 'pinned', pinned: true, timeHint: '15:00' }),
    ];

    expect(sortNotesForToday(notes, dateKey, 'dim-bottom').map((n) => n.id)).toEqual([
      'pinned',
      'early',
      'late',
      'done',
    ]);

    expect(sortNotesForToday(notes, dateKey, 'hide').map((n) => n.id)).toEqual([
      'pinned',
      'early',
      'late',
    ]);
  });

  it('formats badges, date header, and 12h/24h time parts cleanly', () => {
    expect(formatScheduleBadge(makeNote({ scheduleType: 'daily' }))).toBe('DAILY');
    expect(
      formatScheduleBadge(makeNote({ scheduleType: 'weekdays', weekdays: [1] })),
    ).toBe('MON');
    expect(
      formatScheduleBadge(
        makeNote({ scheduleType: 'weekdays', weekdays: [1, 2, 3, 4, 5] }),
      ),
    ).toBe('MON-FRI');
    expect(
      formatScheduleBadge(makeNote({ scheduleType: 'weekdays', weekdays: [0, 6] })),
    ).toBe('WEEKENDS');
    expect(
      formatScheduleBadge(makeNote({ scheduleType: 'monthly', dayOfMonth: 31 })),
    ).toBe('DAY 31');

    const date = new Date(2026, 11, 23, 0, 5, 9);
    expect(formatDateHeader(date)).toBe('WEDNESDAY · DEC 23, 2026');
    expect(formatTimeParts(date, true)).toEqual({
      hours: '00',
      minutes: '05',
      seconds: '09',
      period: null,
    });
    expect(formatTimeParts(date, false)).toEqual({
      hours: '12',
      minutes: '05',
      seconds: '09',
      period: 'AM',
    });
  });
});
