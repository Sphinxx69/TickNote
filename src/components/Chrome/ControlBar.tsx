import {
  ListChecks,
  Maximize2,
  Minimize2,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  Settings,
  Sun,
} from 'lucide-react';
import { THEME_META, type ThemeId } from '../../types/index.ts';
import type { WakeLockStatus } from '../../hooks/useWakeLock.ts';

interface ControlBarProps {
  visible: boolean;
  focusMode: boolean;
  isFullscreen: boolean;
  fullscreenSupported: boolean;
  theme: ThemeId;
  wakeLockEnabled: boolean;
  wakeLockStatus: WakeLockStatus;
  onToggleFocus: () => void;
  onToggleWakeLock: () => void;
  onCycleTheme: () => void;
  onNewNote: () => void;
  onOpenManager: () => void;
  onOpenSettings: () => void;
  onToggleFullscreen: () => void;
}

const THEME_SHORT_LABEL: Record<ThemeId, string> = {
  obsidian: 'Obsidian',
  oled: 'OLED',
  paper: 'Paper',
};

export function ControlBar({
  visible,
  focusMode,
  isFullscreen,
  fullscreenSupported,
  theme,
  wakeLockEnabled,
  wakeLockStatus,
  onToggleFocus,
  onToggleWakeLock,
  onCycleTheme,
  onNewNote,
  onOpenManager,
  onOpenSettings,
  onToggleFullscreen,
}: ControlBarProps) {
  const labeledBtnClass =
    'inline-flex h-8 items-center gap-1.5 rounded-[2px] px-2.5 font-mono-tech text-[10px] font-medium tracking-[0.08em] uppercase';
  const iconOnlyBtnClass =
    'inline-flex h-8 w-8 items-center justify-center rounded-[2px]';

  return (
    <header
      className="fixed inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-4 sm:px-8 sm:py-5"
      style={{
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? 'auto' : 'none',
        transition: visible
          ? 'opacity 220ms ease-out, transform 500ms cubic-bezier(0.22,1,0.36,1)'
          : 'opacity 600ms ease-out, transform 600ms cubic-bezier(0.22,1,0.36,1)',
        transform: visible ? 'translateY(0)' : 'translateY(-10px)',
      }}
    >
      <div className="flex items-center gap-2.5">
        <span
          className="pulse-dot h-2 w-2 rounded-[1px]"
          style={{ backgroundColor: 'var(--accent)' }}
          aria-hidden="true"
        />
        <span
          className="font-mono-tech text-[11px] font-medium tracking-[0.2em] uppercase"
          style={{ color: 'var(--text-secondary)' }}
        >
          TickNote
        </span>
      </div>

      <nav className="flex items-center gap-1.5" aria-label="Standby controls">
        <button
          type="button"
          onClick={onNewNote}
          title="New note (N)"
          aria-label="New note"
          className={`ui-btn-primary ${labeledBtnClass}`}
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2} />
          <span className="hidden sm:inline">Note</span>
        </button>

        <button
          type="button"
          onClick={onOpenManager}
          title="Schedule Manager (M)"
          aria-label="Open Schedule Manager"
          className={`ui-btn ${labeledBtnClass}`}
        >
          <ListChecks className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span className="hidden md:inline">Schedule</span>
        </button>

        <button
          type="button"
          onClick={onToggleFocus}
          title={focusMode ? 'Show notes column' : 'Clock focus mode'}
          aria-label={focusMode ? 'Show notes column' : 'Enter clock focus mode'}
          aria-pressed={focusMode}
          className={`${focusMode ? 'ui-btn-accent-outline' : 'ui-btn'} ${labeledBtnClass}`}
        >
          {focusMode ? (
            <PanelRightOpen className="h-3.5 w-3.5" strokeWidth={1.5} />
          ) : (
            <PanelRightClose className="h-3.5 w-3.5" strokeWidth={1.5} />
          )}
          <span className="hidden md:inline">Focus</span>
        </button>

        <button
          type="button"
          onClick={onCycleTheme}
          title={`Switch theme. Current: ${THEME_META[theme].label} (T)`}
          aria-label={`Cycle theme. Current: ${THEME_META[theme].label}`}
          className={`ui-btn ${labeledBtnClass}`}
        >
          <span className="flex items-center gap-0.5" aria-hidden="true">
            <span
              className="h-2.5 w-2.5 rounded-[1px] border"
              style={{
                backgroundColor: THEME_META[theme].canvas,
                borderColor: 'var(--border-hover)',
              }}
            />
            <span
              className="h-2.5 w-1 rounded-[1px]"
              style={{ backgroundColor: THEME_META[theme].accent }}
            />
          </span>
          <span className="hidden sm:inline">{THEME_SHORT_LABEL[theme]}</span>
        </button>

        {wakeLockStatus !== 'unsupported' && (
          <button
            type="button"
            onClick={onToggleWakeLock}
            title={`Keep screen awake: ${wakeLockEnabled ? 'On' : 'Off'}`}
            aria-label={`Toggle screen wake lock (${wakeLockEnabled ? 'on' : 'off'})`}
            aria-pressed={wakeLockEnabled}
            className={`${wakeLockEnabled ? 'ui-btn-accent-outline' : 'ui-btn'} ${labeledBtnClass}`}
          >
            <Sun className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="hidden lg:inline">Awake</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenSettings}
          title="Settings (S)"
          aria-label="Open Settings"
          className={`ui-btn ${labeledBtnClass}`}
        >
          <Settings className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span className="hidden lg:inline">Settings</span>
        </button>

        {fullscreenSupported && (
          <button
            type="button"
            onClick={onToggleFullscreen}
            title={isFullscreen ? 'Exit fullscreen (F)' : 'Fullscreen (F)'}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className={`ui-btn ${iconOnlyBtnClass}`}
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            )}
          </button>
        )}
      </nav>
    </header>
  );
}
