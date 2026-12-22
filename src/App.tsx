import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  THEME_META,
  WEEKDAY_ORDER_MON_FIRST,
  type ManagerFilter,
  type Note,
} from './types/index.ts';
import {
  isNoteCompletedOnDate,
  isNoteScheduledForDate,
  isNoteScheduledForWeekdayPreview,
} from './utils/schedule.ts';
import { useBurnInShift } from './hooks/useBurnInShift.ts';
import { useClock } from './hooks/useClock.ts';
import { useFullscreen } from './hooks/useFullscreen.ts';
import { useIdle } from './hooks/useIdle.ts';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts.ts';
import { useTickNoteState } from './hooks/useTickNoteState.ts';
import { useWakeLock } from './hooks/useWakeLock.ts';
import { ClockSection } from './components/Clock/ClockSection.tsx';
import { TodayNotesPanel } from './components/Notes/TodayNotesPanel.tsx';
import { ScheduleManagerDrawer } from './components/Notes/ScheduleManagerDrawer.tsx';
import { SettingsDrawer } from './components/Settings/SettingsDrawer.tsx';
import { ControlBar } from './components/Chrome/ControlBar.tsx';
import { GrainOverlay } from './components/Chrome/GrainOverlay.tsx';
import { AmbientBackground } from './components/Chrome/AmbientBackground.tsx';
import { UndoToast } from './components/Chrome/UndoToast.tsx';

export default function App() {
  const { now, dateKey } = useClock();
  const {
    notes,
    preferences,
    hasSampleNotes,
    deletedNote,
    updatePreferences,
    cycleTheme,
    addNote,
    updateNote,
    toggleComplete,
    deleteNote,
    undoDelete,
    dismissUndo,
    clearSampleNotes,
    exportBackup,
    importBackup,
  } = useTickNoteState();

  const [managerOpen, setManagerOpen] = useState(false);
  const [managerStartCreate, setManagerStartCreate] = useState(false);
  const [managerEditingNote, setManagerEditingNote] = useState<Note | null>(null);
  const [managerFilter, setManagerFilter] = useState<ManagerFilter>({ kind: 'today' });
  const [settingsOpen, setSettingsOpen] = useState(false);

  const anyDrawerOpen = managerOpen || settingsOpen;
  const isIdle = useIdle(4000, anyDrawerOpen);
  const { isFullscreen, isSupported: fullscreenSupported, toggleFullscreen } =
    useFullscreen();
  const wakeLockStatus = useWakeLock(preferences.wakeLockEnabled);

  const burnInActive =
    preferences.burnInSetting === 'on' ||
    (preferences.burnInSetting === 'auto' && preferences.theme === 'oled');
  const shiftOffset = useBurnInShift(burnInActive);

  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', THEME_META[preferences.theme].canvas);
    }
  }, [preferences.theme]);

  const todaysNotes = useMemo(
    () => notes.filter((note) => isNoteScheduledForDate(note, now)),
    [notes, now, dateKey],
  );

  const pendingCount = useMemo(
    () => todaysNotes.filter((n) => !isNoteCompletedOnDate(n, dateKey)).length,
    [todaysNotes, dateKey],
  );

  const scheduledWeekdays = useMemo(() => {
    const result = new Set<number>();
    for (const day of WEEKDAY_ORDER_MON_FIRST) {
      if (notes.some((note) => isNoteScheduledForWeekdayPreview(note, day, now))) {
        result.add(day);
      }
    }
    return result;
  }, [notes, now, dateKey]);

  const openNewNote = useCallback(() => {
    setSettingsOpen(false);
    setManagerFilter({ kind: 'all' });
    setManagerEditingNote(null);
    setManagerStartCreate(true);
    setManagerOpen(true);
  }, []);

  const openEditNote = useCallback((note: Note) => {
    setSettingsOpen(false);
    setManagerFilter({ kind: 'today' });
    setManagerStartCreate(false);
    setManagerEditingNote(note);
    setManagerOpen(true);
  }, []);

  const openManager = useCallback(() => {
    setSettingsOpen(false);
    setManagerEditingNote(null);
    setManagerStartCreate(false);
    setManagerOpen(true);
  }, []);

  const openManagerForWeekday = useCallback((day: number) => {
    setSettingsOpen(false);
    setManagerFilter({ kind: 'weekday', day });
    setManagerEditingNote(null);
    setManagerStartCreate(false);
    setManagerOpen(true);
  }, []);

  const openSettings = useCallback(() => {
    setManagerOpen(false);
    setManagerEditingNote(null);
    setManagerStartCreate(false);
    setSettingsOpen(true);
  }, []);

  const closeAllDrawers = useCallback(() => {
    setManagerOpen(false);
    setManagerEditingNote(null);
    setManagerStartCreate(false);
    setSettingsOpen(false);
  }, []);

  useKeyboardShortcuts({
    onNewNote: openNewNote,
    onOpenManager: openManager,
    onOpenSettings: openSettings,
    onToggleFullscreen: () => void toggleFullscreen(),
    onCycleTheme: cycleTheme,
    onEscape: closeAllDrawers,
  });

  const hideCursor = isFullscreen && isIdle && !anyDrawerOpen;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`relative min-h-screen w-full overflow-hidden transition-colors duration-700 ${
          hideCursor ? 'standby-cursor-hidden' : ''
        }`}
        style={{
          backgroundColor: 'var(--bg-canvas)',
          color: 'var(--text-primary)',
        }}
      >
        <AmbientBackground />
        <GrainOverlay />

        <ControlBar
          visible={!isIdle || anyDrawerOpen}
          focusMode={preferences.focusMode}
          isFullscreen={isFullscreen}
          fullscreenSupported={fullscreenSupported}
          theme={preferences.theme}
          wakeLockEnabled={preferences.wakeLockEnabled}
          wakeLockStatus={wakeLockStatus}
          onToggleFocus={() =>
            updatePreferences({ focusMode: !preferences.focusMode })
          }
          onToggleWakeLock={() =>
            updatePreferences({ wakeLockEnabled: !preferences.wakeLockEnabled })
          }
          onCycleTheme={cycleTheme}
          onNewNote={openNewNote}
          onOpenManager={openManager}
          onOpenSettings={openSettings}
          onToggleFullscreen={() => void toggleFullscreen()}
        />

        <motion.main
          initial={{ opacity: 0, scale: 0.97, filter: 'blur(10px)' }}
          animate={{
            x: shiftOffset.x,
            y: shiftOffset.y,
            opacity: 1,
            scale: 1,
            filter: 'blur(0px)',
          }}
          transition={{
            x: { duration: 4.5, ease: 'easeInOut' },
            y: { duration: 4.5, ease: 'easeInOut' },
            opacity: { duration: 1.1, ease: [0.22, 1, 0.36, 1] },
            scale: { duration: 1.3, ease: [0.22, 1, 0.36, 1] },
            filter: { duration: 1.1, ease: [0.22, 1, 0.36, 1] },
          }}
          className="relative z-20 flex min-h-screen w-full items-center justify-center px-6 py-20 sm:px-10 lg:px-16"
        >
          <div
            className={`grid w-full max-w-[1440px] items-center ${
              preferences.focusMode
                ? 'grid-cols-1 justify-items-center'
                : 'grid-cols-1 gap-12 lg:grid-cols-[58fr_1px_42fr] lg:gap-0'
            }`}
          >
            <motion.div
              layout="position"
              transition={{ layout: { type: 'spring', stiffness: 170, damping: 26, mass: 0.9 } }}
              className={`flex items-center ${
                preferences.focusMode
                  ? 'w-full justify-center'
                  : 'lg:pr-14 xl:pr-20'
              }`}
            >
              <ClockSection
                now={now}
                clockFace={preferences.clockFace}
                use24Hour={preferences.use24Hour}
                secondsDisplay={preferences.secondsDisplay}
                focusMode={preferences.focusMode}
                pendingCount={pendingCount}
                scheduledWeekdays={scheduledWeekdays}
                onSelectWeekday={openManagerForWeekday}
                onExitFocusMode={() => updatePreferences({ focusMode: false })}
              />
            </motion.div>

            <AnimatePresence initial={false} mode="popLayout">
              {!preferences.focusMode && (
                  <motion.div
                    key="split-divider"
                    initial={{ opacity: 0, scaleY: 0.6 }}
                    animate={{ opacity: 1, scaleY: 1 }}
                    exit={{ opacity: 0, scaleY: 0.6 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="hidden h-[56vh] max-h-[520px] w-px lg:block"
                    style={{ backgroundColor: 'var(--border-subtle)' }}
                    aria-hidden="true"
                  />
              )}
              {!preferences.focusMode && (
                  <motion.div
                    key="notes-column"
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 24 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full lg:pl-14 xl:pl-20"
                  >
                    <TodayNotesPanel
                      notes={todaysNotes}
                      dateKey={dateKey}
                      completedBehavior={preferences.completedBehavior}
                      hasSampleNotes={hasSampleNotes}
                      onToggleComplete={(id) => toggleComplete(id, dateKey)}
                      onEditNote={openEditNote}
                      onAddNote={openNewNote}
                      onClearSamples={clearSampleNotes}
                      onOpenManager={openManager}
                    />
                  </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.main>

        <ScheduleManagerDrawer
          open={managerOpen}
          startInCreateMode={managerStartCreate}
          initialEditingNote={managerEditingNote}
          filter={managerFilter}
          notes={notes}
          now={now}
          dateKey={dateKey}
          onFilterChange={setManagerFilter}
          onClose={() => {
            setManagerOpen(false);
            setManagerEditingNote(null);
            setManagerStartCreate(false);
          }}
          onAddNote={addNote}
          onUpdateNote={updateNote}
          onDeleteNote={deleteNote}
          onClearSamples={clearSampleNotes}
          hasSampleNotes={hasSampleNotes}
        />

        <SettingsDrawer
          open={settingsOpen}
          preferences={preferences}
          wakeLockStatus={wakeLockStatus}
          onClose={() => setSettingsOpen(false)}
          onUpdatePreferences={updatePreferences}
          onExportBackup={exportBackup}
          onImportBackup={importBackup}
        />

        <UndoToast
          deletedNote={deletedNote}
          onUndo={undoDelete}
          onDismiss={dismissUndo}
        />
      </div>
    </MotionConfig>
  );
}
