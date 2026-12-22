import { describe, expect, it } from 'vitest';
import { DEFAULT_PREFERENCES, SCHEMA_VERSION, validateImportJson } from './storage.ts';

describe('validateImportJson', () => {
  it('accepts a valid versioned backup JSON', () => {
    const payload = JSON.stringify({
      version: SCHEMA_VERSION,
      notes: [
        {
          id: 'n-1',
          text: 'Every Monday check-in',
          timeHint: '09:00',
          scheduleType: 'weekdays',
          weekdays: [1],
          completedDates: ['2026-12-14'],
          pinned: true,
          createdAt: 1700000000000,
        },
        {
          id: 'n-2',
          text: 'Monthly invoice check',
          scheduleType: 'monthly',
          dayOfMonth: 31,
          completedDates: [],
          createdAt: 1700000001000,
        },
      ],
      preferences: {
        ...DEFAULT_PREFERENCES,
        theme: 'paper',
        clockFace: 'mechanical-flip',
      },
    });

    const result = validateImportJson(payload);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.state.notes).toHaveLength(2);
      expect(result.state.preferences.theme).toBe('paper');
      expect(result.state.preferences.clockFace).toBe('mechanical-flip');
    }
  });

  it('rejects invalid JSON syntax', () => {
    const result = validateImportJson('{not json');
    expect(result.ok).toBe(false);
  });

  it('rejects unsupported schema version', () => {
    const result = validateImportJson(
      JSON.stringify({ version: 99, notes: [], preferences: {} }),
    );
    expect(result.ok).toBe(false);
  });

  it('rejects malformed note objects', () => {
    const badWeekday = validateImportJson(
      JSON.stringify({
        version: SCHEMA_VERSION,
        notes: [
          {
            id: 'x',
            text: 'Broken rule',
            scheduleType: 'weekdays',
            weekdays: [],
            completedDates: [],
          },
        ],
      }),
    );
    expect(badWeekday.ok).toBe(false);

    const badMonthly = validateImportJson(
      JSON.stringify({
        version: SCHEMA_VERSION,
        notes: [
          {
            id: 'y',
            text: 'Invalid day',
            scheduleType: 'monthly',
            dayOfMonth: 32,
            completedDates: [],
          },
        ],
      }),
    );
    expect(badMonthly.ok).toBe(false);

    const badDate = validateImportJson(
      JSON.stringify({
        version: SCHEMA_VERSION,
        notes: [
          {
            id: 'z',
            text: 'Invalid date',
            scheduleType: 'once',
            date: '2026-02-30',
            completedDates: [],
          },
        ],
      }),
    );
    expect(badDate.ok).toBe(false);
  });

  it('rejects duplicate note ids', () => {
    const result = validateImportJson(
      JSON.stringify({
        version: SCHEMA_VERSION,
        notes: [
          { id: 'dup', text: 'One', scheduleType: 'daily', completedDates: [] },
          { id: 'dup', text: 'Two', scheduleType: 'daily', completedDates: [] },
        ],
      }),
    );
    expect(result.ok).toBe(false);
  });
});
