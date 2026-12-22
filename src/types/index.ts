export type ThemeId = 'obsidian' | 'oled' | 'paper';

export type ClockFaceId = 'swiss-digital' | 'mechanical-flip' | 'technical-mono';

export type SecondsDisplay = 'show' | 'colon-tick' | 'hidden';

export type CompletedBehavior = 'dim-bottom' | 'hide';

export type BurnInSetting = 'auto' | 'on' | 'off';

export type ScheduleType = 'daily' | 'weekdays' | 'monthly' | 'once';

export interface Note {
  id: string;
  text: string;
  timeHint?: string;
  scheduleType: ScheduleType;
  weekdays?: number[];
  dayOfMonth?: number;
  date?: string;
  completedDates: string[];
  pinned?: boolean;
  createdAt: number;
  isSample?: boolean;
}

export interface Preferences {
  theme: ThemeId;
  clockFace: ClockFaceId;
  use24Hour: boolean;
  secondsDisplay: SecondsDisplay;
  completedBehavior: CompletedBehavior;
  focusMode: boolean;
  wakeLockEnabled: boolean;
  burnInSetting: BurnInSetting;
}

export interface AppState {
  version: 1;
  exportedAt?: string;
  notes: Note[];
  preferences: Preferences;
}

export type ManagerFilter =
  | { kind: 'today' }
  | { kind: 'all' }
  | { kind: 'weekday'; day: number };

export interface TimeParts {
  hours: string;
  minutes: string;
  seconds: string;
  period: 'AM' | 'PM' | null;
}

export const THEME_ORDER: ThemeId[] = ['obsidian', 'oled', 'paper'];

export const THEME_META: Record<
  ThemeId,
  { label: string; description: string; canvas: string; accent: string }
> = {
  obsidian: {
    label: 'Obsidian',
    description: 'Default dark studio',
    canvas: '#0B0C0F',
    accent: '#E85D2A',
  },
  oled: {
    label: 'OLED Night',
    description: 'Zero-glare dark room',
    canvas: '#000000',
    accent: '#D94E28',
  },
  paper: {
    label: 'Swiss Paper',
    description: 'Minimal daylight',
    canvas: '#F4F3EF',
    accent: '#D9481E',
  },
};

export const WEEKDAY_ORDER_MON_FIRST = [1, 2, 3, 4, 5, 6, 0] as const;

export const WEEKDAY_SHORT: Record<number, string> = {
  0: 'SUN',
  1: 'MON',
  2: 'TUE',
  3: 'WED',
  4: 'THU',
  5: 'FRI',
  6: 'SAT',
};

export const WEEKDAY_INITIAL: Record<number, string> = {
  0: 'S',
  1: 'M',
  2: 'T',
  3: 'W',
  4: 'T',
  5: 'F',
  6: 'S',
};

export const WEEKDAY_FULL: Record<number, string> = {
  0: 'SUNDAY',
  1: 'MONDAY',
  2: 'TUESDAY',
  3: 'WEDNESDAY',
  4: 'THURSDAY',
  5: 'FRIDAY',
  6: 'SATURDAY',
};

export const MONTH_SHORT = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
] as const;
