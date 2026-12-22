import type {
  AppState,
  BurnInSetting,
  ClockFaceId,
  CompletedBehavior,
  Note,
  Preferences,
  ScheduleType,
  SecondsDisplay,
  ThemeId,
} from '../types/index.ts';
import { createSampleNotes, isValidTimeHint, parseLocalDateKey } from './schedule.ts';

export const STORAGE_KEY = 'ticknote:v1:state';
export const SCHEMA_VERSION = 1;

export const DEFAULT_PREFERENCES: Preferences = {
  theme: 'obsidian',
  clockFace: 'swiss-digital',
  use24Hour: true,
  secondsDisplay: 'show',
  completedBehavior: 'dim-bottom',
  focusMode: false,
  wakeLockEnabled: false,
  burnInSetting: 'auto',
};

const VALID_THEMES: ThemeId[] = ['obsidian', 'oled', 'paper'];
const VALID_CLOCK_FACES: ClockFaceId[] = [
  'swiss-digital',
  'mechanical-flip',
  'technical-mono',
];
const VALID_SECONDS: SecondsDisplay[] = ['show', 'colon-tick', 'hidden'];
const VALID_COMPLETED: CompletedBehavior[] = ['dim-bottom', 'hide'];
const VALID_BURN_IN: BurnInSetting[] = ['auto', 'on', 'off'];
const VALID_SCHEDULES: ScheduleType[] = ['daily', 'weekdays', 'monthly', 'once'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validateNote(raw: unknown, index: number): { ok: true; note: Note } | { ok: false; error: string } {
  if (!isRecord(raw)) {
    return { ok: false, error: `Note at index ${index} must be an object.` };
  }

  if (typeof raw.id !== 'string' || raw.id.trim().length === 0) {
    return { ok: false, error: `Note at index ${index} is missing a valid id.` };
  }

  if (typeof raw.text !== 'string' || raw.text.trim().length === 0) {
    return { ok: false, error: `Note at index ${index} is missing text.` };
  }

  if (
    typeof raw.scheduleType !== 'string' ||
    !VALID_SCHEDULES.includes(raw.scheduleType as ScheduleType)
  ) {
    return { ok: false, error: `Note "${raw.text}" has an invalid scheduleType.` };
  }

  const scheduleType = raw.scheduleType as ScheduleType;

  let weekdays: number[] | undefined;
  if (scheduleType === 'weekdays') {
    if (!Array.isArray(raw.weekdays) || raw.weekdays.length === 0) {
      return { ok: false, error: `Note "${raw.text}" requires at least one weekday.` };
    }
    const validDays = raw.weekdays.every(
      (d) => typeof d === 'number' && Number.isInteger(d) && d >= 0 && d <= 6,
    );
    if (!validDays) {
      return { ok: false, error: `Note "${raw.text}" has invalid weekday values.` };
    }
    weekdays = Array.from(new Set(raw.weekdays as number[]));
  }

  let dayOfMonth: number | undefined;
  if (scheduleType === 'monthly') {
    if (
      typeof raw.dayOfMonth !== 'number' ||
      !Number.isInteger(raw.dayOfMonth) ||
      raw.dayOfMonth < 1 ||
      raw.dayOfMonth > 31
    ) {
      return { ok: false, error: `Note "${raw.text}" requires dayOfMonth between 1 and 31.` };
    }
    dayOfMonth = raw.dayOfMonth;
  }

  let date: string | undefined;
  if (scheduleType === 'once') {
    if (typeof raw.date !== 'string' || !parseLocalDateKey(raw.date)) {
      return { ok: false, error: `Note "${raw.text}" requires a valid YYYY-MM-DD date.` };
    }
    date = raw.date;
  }

  let timeHint: string | undefined;
  if (raw.timeHint !== undefined && raw.timeHint !== '') {
    if (typeof raw.timeHint !== 'string' || !isValidTimeHint(raw.timeHint)) {
      return { ok: false, error: `Note "${raw.text}" has an invalid timeHint (use HH:MM).` };
    }
    timeHint = raw.timeHint;
  }

  let completedDates: string[] = [];
  if (raw.completedDates !== undefined) {
    if (
      !Array.isArray(raw.completedDates) ||
      !raw.completedDates.every((d) => typeof d === 'string' && Boolean(parseLocalDateKey(d)))
    ) {
      return { ok: false, error: `Note "${raw.text}" has invalid completedDates.` };
    }
    completedDates = Array.from(new Set(raw.completedDates as string[])).sort();
  }

  const createdAt =
    typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt)
      ? raw.createdAt
      : Date.now();

  const note: Note = {
    id: raw.id,
    text: raw.text.trim(),
    scheduleType,
    completedDates,
    createdAt,
  };

  if (timeHint) note.timeHint = timeHint;
  if (weekdays) note.weekdays = weekdays;
  if (dayOfMonth !== undefined) note.dayOfMonth = dayOfMonth;
  if (date) note.date = date;
  if (typeof raw.pinned === 'boolean') note.pinned = raw.pinned;
  if (typeof raw.isSample === 'boolean') note.isSample = raw.isSample;

  return { ok: true, note };
}

function sanitizePreferences(raw: unknown): Preferences {
  if (!isRecord(raw)) return { ...DEFAULT_PREFERENCES };

  return {
    theme: VALID_THEMES.includes(raw.theme as ThemeId)
      ? (raw.theme as ThemeId)
      : DEFAULT_PREFERENCES.theme,
    clockFace: VALID_CLOCK_FACES.includes(raw.clockFace as ClockFaceId)
      ? (raw.clockFace as ClockFaceId)
      : DEFAULT_PREFERENCES.clockFace,
    use24Hour:
      typeof raw.use24Hour === 'boolean' ? raw.use24Hour : DEFAULT_PREFERENCES.use24Hour,
    secondsDisplay: VALID_SECONDS.includes(raw.secondsDisplay as SecondsDisplay)
      ? (raw.secondsDisplay as SecondsDisplay)
      : DEFAULT_PREFERENCES.secondsDisplay,
    completedBehavior: VALID_COMPLETED.includes(raw.completedBehavior as CompletedBehavior)
      ? (raw.completedBehavior as CompletedBehavior)
      : DEFAULT_PREFERENCES.completedBehavior,
    focusMode:
      typeof raw.focusMode === 'boolean' ? raw.focusMode : DEFAULT_PREFERENCES.focusMode,
    wakeLockEnabled:
      typeof raw.wakeLockEnabled === 'boolean'
        ? raw.wakeLockEnabled
        : DEFAULT_PREFERENCES.wakeLockEnabled,
    burnInSetting: VALID_BURN_IN.includes(raw.burnInSetting as BurnInSetting)
      ? (raw.burnInSetting as BurnInSetting)
      : DEFAULT_PREFERENCES.burnInSetting,
  };
}

export function validateImportJson(
  raw: string,
): { ok: true; state: AppState } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax.' };
  }

  if (!isRecord(parsed)) {
    return { ok: false, error: 'Backup root must be a JSON object.' };
  }

  if (parsed.version !== SCHEMA_VERSION) {
    return {
      ok: false,
      error: `Unsupported backup version. Expected version ${SCHEMA_VERSION}.`,
    };
  }

  if (!Array.isArray(parsed.notes)) {
    return { ok: false, error: 'Backup must include a notes array.' };
  }

  const seenIds = new Set<string>();
  const validatedNotes: Note[] = [];

  for (let i = 0; i < parsed.notes.length; i++) {
    const result = validateNote(parsed.notes[i], i);
    if (!result.ok) return result;
    if (seenIds.has(result.note.id)) {
      return { ok: false, error: `Duplicate note id "${result.note.id}".` };
    }
    seenIds.add(result.note.id);
    validatedNotes.push(result.note);
  }

  return {
    ok: true,
    state: {
      version: SCHEMA_VERSION,
      notes: validatedNotes,
      preferences: sanitizePreferences(parsed.preferences),
    },
  };
}

export function createSeededState(now: Date = new Date()): AppState {
  return {
    version: SCHEMA_VERSION,
    notes: createSampleNotes(now),
    preferences: { ...DEFAULT_PREFERENCES },
  };
}

export function loadAppState(now: Date = new Date()): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createSeededState(now);
    }
    const result = validateImportJson(raw);
    if (!result.ok) {
      return createSeededState(now);
    }
    return result.state;
  } catch {
    return createSeededState(now);
  }
}

export function saveAppState(state: AppState): void {
  try {
    const payload: AppState = {
      version: SCHEMA_VERSION,
      notes: state.notes,
      preferences: state.preferences,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Storage may be unavailable in restricted browsing contexts.
  }
}

export function exportBackupJson(state: AppState): void {
  const payload: AppState = {
    version: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    notes: state.notes,
    preferences: state.preferences,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'ticknote-backup.json';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
