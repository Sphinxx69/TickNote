import { useRef, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Upload, X } from 'lucide-react';
import {
  THEME_META,
  THEME_ORDER,
  type BurnInSetting,
  type ClockFaceId,
  type CompletedBehavior,
  type Preferences,
  type SecondsDisplay,
} from '../../types/index.ts';
import type { WakeLockStatus } from '../../hooks/useWakeLock.ts';

interface SettingsDrawerProps {
  open: boolean;
  preferences: Preferences;
  wakeLockStatus: WakeLockStatus;
  onClose: () => void;
  onUpdatePreferences: (patch: Partial<Preferences>) => void;
  onExportBackup: () => void;
  onImportBackup: (raw: string) => { ok: true; count: number } | { ok: false; error: string };
}

const CLOCK_FACE_OPTIONS: { id: ClockFaceId; label: string; detail: string }[] = [
  { id: 'swiss-digital', label: 'Swiss Digital', detail: 'Sliding architectural numerals' },
  { id: 'mechanical-flip', label: 'Mechanical Flip', detail: 'Matte split-flap cards' },
  { id: 'technical-mono', label: 'Technical Mono', detail: 'Mono readout with progress bar' },
];

const SECONDS_OPTIONS: { id: SecondsDisplay; label: string }[] = [
  { id: 'show', label: 'Show' },
  { id: 'colon-tick', label: 'Colon Tick' },
  { id: 'hidden', label: 'Hidden' },
];

const COMPLETED_OPTIONS: { id: CompletedBehavior; label: string }[] = [
  { id: 'dim-bottom', label: 'Dim bottom' },
  { id: 'hide', label: 'Hide' },
];

const BURN_IN_OPTIONS: { id: BurnInSetting; label: string }[] = [
  { id: 'auto', label: 'Auto (OLED)' },
  { id: 'on', label: 'On' },
  { id: 'off', label: 'Off' },
];

const SHORTCUTS = [
  { key: 'N', action: 'New note' },
  { key: 'M', action: 'Schedule manager' },
  { key: 'S', action: 'Settings' },
  { key: 'F', action: 'Fullscreen' },
  { key: 'T', action: 'Cycle theme' },
  { key: 'ESC', action: 'Close panel' },
];

function SectionLabel({ children }: { children: string }) {
  return (
    <h3
      className="mb-2.5 font-mono-tech text-[10px] font-medium tracking-[0.16em] uppercase"
      style={{ color: 'var(--text-secondary)' }}
    >
      {children}
    </h3>
  );
}

export function SettingsDrawer({
  open,
  preferences,
  wakeLockStatus,
  onClose,
  onUpdatePreferences,
  onExportBackup,
  onImportBackup,
}: SettingsDrawerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importFeedback, setImportFeedback] = useState<{
    kind: 'ok' | 'error';
    message: string;
  } | null>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = onImportBackup(text);
      if (result.ok) {
        setImportFeedback({
          kind: 'ok',
          message: `Imported ${result.count} ${result.count === 1 ? 'note' : 'notes'}.`,
        });
      } else {
        setImportFeedback({ kind: 'error', message: result.error });
      }
    } catch {
      setImportFeedback({ kind: 'error', message: 'Unable to read backup file.' });
    }
  };

  const wakeLockLabel =
    wakeLockStatus === 'unsupported'
      ? 'Unsupported in this browser'
      : wakeLockStatus === 'active'
        ? 'Active'
        : wakeLockStatus === 'error'
          ? 'Blocked by browser'
          : 'Off';

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="settings-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-40 cursor-pointer"
            style={{ backgroundColor: 'var(--overlay-scrim)' }}
            aria-hidden="true"
          />

          <motion.aside
            key="settings-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Settings"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[400px] flex-col border-l"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div
              className="flex items-center justify-between border-b px-5 py-4"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <h2
                className="font-mono-tech text-xs font-medium tracking-[0.16em] uppercase"
                style={{ color: 'var(--text-primary)' }}
              >
                Settings
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                title="Close (Esc)"
                className="ui-btn flex h-8 w-8 items-center justify-center rounded-[2px]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="ticknote-scroll flex-1 space-y-6 overflow-y-auto px-5 py-5">
              {/* Theme */}
              <section>
                <SectionLabel>Theme</SectionLabel>
                <div className="grid grid-cols-3 gap-2">
                  {THEME_ORDER.map((themeId) => {
                    const meta = THEME_META[themeId];
                    const active = preferences.theme === themeId;
                    return (
                      <button
                        key={themeId}
                        type="button"
                        data-active={active ? 'true' : 'false'}
                        onClick={() => onUpdatePreferences({ theme: themeId })}
                        aria-pressed={active}
                        className="ui-card-btn flex flex-col items-start rounded-[2px] p-2.5 text-left"
                      >
                        <div className="mb-2 flex items-center gap-1.5">
                          <span
                            className="h-3.5 w-3.5 rounded-[1px] border"
                            style={{
                              backgroundColor: meta.canvas,
                              borderColor: 'var(--border-hover)',
                            }}
                          />
                          <span
                            className="h-3.5 w-1.5 rounded-[1px]"
                            style={{ backgroundColor: meta.accent }}
                          />
                        </div>
                        <span
                          className="font-mono-tech text-[10px] font-medium tracking-[0.06em] uppercase"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {meta.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Clock Face */}
              <section>
                <SectionLabel>Clock Face</SectionLabel>
                <div className="space-y-1.5">
                  {CLOCK_FACE_OPTIONS.map((option) => {
                    const active = preferences.clockFace === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        data-active={active ? 'true' : 'false'}
                        onClick={() => onUpdatePreferences({ clockFace: option.id })}
                        aria-pressed={active}
                        className="ui-card-btn flex w-full items-center justify-between rounded-[2px] px-3 py-2.5 text-left"
                      >
                        <div>
                          <div
                            className="text-sm font-medium"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {option.label}
                          </div>
                          <div
                            className="font-mono-tech text-[10px]"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {option.detail}
                          </div>
                        </div>
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{
                            backgroundColor: active ? 'var(--accent)' : 'transparent',
                            border: active ? 'none' : '1px solid var(--border-hover)',
                          }}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Time format & Seconds */}
              <section
                className="space-y-4 border-t pt-5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: 'var(--text-primary)' }}>
                    Time Format
                  </span>
                  <div className="flex items-center gap-1">
                    {[
                      { label: '24H', value: true },
                      { label: '12H', value: false },
                    ].map((opt) => {
                      const active = preferences.use24Hour === opt.value;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => onUpdatePreferences({ use24Hour: opt.value })}
                          aria-pressed={active}
                          className={`${active ? 'ui-btn-active' : 'ui-btn-subtle'} rounded-[2px] px-3 py-1 font-mono-tech text-[10px] font-medium tracking-[0.1em]`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span
                    className="mb-2 block text-sm"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Seconds Display
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {SECONDS_OPTIONS.map((opt) => {
                      const active = preferences.secondsDisplay === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onUpdatePreferences({ secondsDisplay: opt.id })}
                          aria-pressed={active}
                          className={`${active ? 'ui-btn-active' : 'ui-btn-subtle'} rounded-[2px] px-2 py-1.5 font-mono-tech text-[10px] font-medium tracking-[0.06em] uppercase`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: 'var(--text-primary)' }}>
                    Completed Notes
                  </span>
                  <div className="flex items-center gap-1">
                    {COMPLETED_OPTIONS.map((opt) => {
                      const active = preferences.completedBehavior === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            onUpdatePreferences({ completedBehavior: opt.id })
                          }
                          aria-pressed={active}
                          className={`${active ? 'ui-btn-active' : 'ui-btn-subtle'} rounded-[2px] px-2.5 py-1 font-mono-tech text-[10px] font-medium tracking-[0.06em] uppercase`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Hardware Standby */}
              <section
                className="space-y-4 border-t pt-5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <SectionLabel>Standby Hardware</SectionLabel>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm" style={{ color: 'var(--text-primary)' }}>
                      Screen Wake Lock
                    </div>
                    <div
                      className="font-mono-tech text-[10px]"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {wakeLockLabel}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={wakeLockStatus === 'unsupported'}
                    onClick={() =>
                      onUpdatePreferences({ wakeLockEnabled: !preferences.wakeLockEnabled })
                    }
                    aria-pressed={preferences.wakeLockEnabled}
                    className={`${preferences.wakeLockEnabled ? 'ui-btn-active' : 'ui-btn-subtle'} rounded-[2px] px-3 py-1 font-mono-tech text-[10px] font-medium tracking-[0.1em] uppercase disabled:opacity-40`}
                  >
                    {preferences.wakeLockEnabled ? 'On' : 'Off'}
                  </button>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm" style={{ color: 'var(--text-primary)' }}>
                      OLED Burn-In Shift
                    </span>
                    <span
                      className="font-mono-tech text-[10px]"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      +/-4px every 3 min
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {BURN_IN_OPTIONS.map((opt) => {
                      const active = preferences.burnInSetting === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onUpdatePreferences({ burnInSetting: opt.id })}
                          aria-pressed={active}
                          className={`${active ? 'ui-btn-active' : 'ui-btn-subtle'} rounded-[2px] px-2 py-1.5 font-mono-tech text-[10px] font-medium tracking-[0.06em] uppercase`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Backup */}
              <section
                className="border-t pt-5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <SectionLabel>Backup</SectionLabel>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={onExportBackup}
                    className="ui-btn inline-flex items-center justify-center gap-2 rounded-[2px] px-3 py-2 font-mono-tech text-[10px] font-medium tracking-[0.1em] uppercase"
                  >
                    <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Export JSON
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="ui-btn inline-flex items-center justify-center gap-2 rounded-[2px] px-3 py-2 font-mono-tech text-[10px] font-medium tracking-[0.1em] uppercase"
                  >
                    <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Import JSON
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileChange}
                  className="hidden"
                  aria-label="Import backup JSON file"
                />

                {importFeedback && (
                  <p
                    role="status"
                    className="mt-2.5 font-mono-tech text-[11px]"
                    style={{
                      color:
                        importFeedback.kind === 'error'
                          ? 'var(--danger)'
                          : 'var(--accent)',
                    }}
                  >
                    {importFeedback.message}
                  </p>
                )}
              </section>

              {/* Shortcuts (strictly static reference) */}
              <section
                className="border-t pt-5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <SectionLabel>Keyboard Shortcuts</SectionLabel>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                  {SHORTCUTS.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between text-xs"
                    >
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {item.action}
                      </span>
                      <kbd
                        className="rounded-[2px] border border-dashed px-1.5 py-0.5 font-mono-tech text-[10px]"
                        style={{
                          borderColor: 'var(--border-hover)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {item.key}
                      </kbd>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
