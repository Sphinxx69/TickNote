import { useCallback, useEffect, useRef, useState } from 'react';
import {
  THEME_ORDER,
  type AppState,
  type Note,
  type Preferences,
} from '../types/index.ts';
import { generateNoteId, toggleNoteCompletion } from '../utils/schedule.ts';
import {
  exportBackupJson,
  loadAppState,
  saveAppState,
  validateImportJson,
} from '../utils/storage.ts';

export interface NoteDraft {
  text: string;
  timeHint?: string;
  scheduleType: Note['scheduleType'];
  weekdays?: number[];
  dayOfMonth?: number;
  date?: string;
  pinned?: boolean;
}

interface DeletedRecord {
  note: Note;
  index: number;
}

export function useTickNoteState() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [deletedRecord, setDeletedRecord] = useState<DeletedRecord | null>(null);
  const undoTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== undefined) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const updatePreferences = useCallback((patch: Partial<Preferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const cycleTheme = useCallback(() => {
    setState((prev) => {
      const idx = THEME_ORDER.indexOf(prev.preferences.theme);
      const nextTheme = THEME_ORDER[(idx + 1) % THEME_ORDER.length];
      return {
        ...prev,
        preferences: { ...prev.preferences, theme: nextTheme },
      };
    });
  }, []);

  const addNote = useCallback((draft: NoteDraft): Note => {
    const note: Note = {
      id: generateNoteId(),
      text: draft.text.trim(),
      scheduleType: draft.scheduleType,
      completedDates: [],
      createdAt: Date.now(),
      pinned: Boolean(draft.pinned),
    };
    if (draft.timeHint) note.timeHint = draft.timeHint;
    if (draft.scheduleType === 'weekdays' && draft.weekdays) {
      note.weekdays = Array.from(new Set(draft.weekdays)).sort((a, b) => a - b);
    }
    if (draft.scheduleType === 'monthly' && draft.dayOfMonth) {
      note.dayOfMonth = draft.dayOfMonth;
    }
    if (draft.scheduleType === 'once' && draft.date) {
      note.date = draft.date;
    }

    setState((prev) => ({
      ...prev,
      notes: [...prev.notes, note],
    }));
    return note;
  }, []);

  const updateNote = useCallback((id: string, draft: NoteDraft) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((existing) => {
        if (existing.id !== id) return existing;
        const updated: Note = {
          id: existing.id,
          text: draft.text.trim(),
          scheduleType: draft.scheduleType,
          completedDates: existing.completedDates,
          createdAt: existing.createdAt,
          pinned: Boolean(draft.pinned),
        };
        if (draft.timeHint) updated.timeHint = draft.timeHint;
        if (draft.scheduleType === 'weekdays' && draft.weekdays) {
          updated.weekdays = Array.from(new Set(draft.weekdays)).sort((a, b) => a - b);
        }
        if (draft.scheduleType === 'monthly' && draft.dayOfMonth) {
          updated.dayOfMonth = draft.dayOfMonth;
        }
        if (draft.scheduleType === 'once' && draft.date) {
          updated.date = draft.date;
        }
        return updated;
      }),
    }));
  }, []);

  const toggleComplete = useCallback((id: string, dateKey: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((note) =>
        note.id === id ? toggleNoteCompletion(note, dateKey) : note,
      ),
    }));
  }, []);

  const deleteNote = useCallback((id: string) => {
    setState((prev) => {
      const index = prev.notes.findIndex((n) => n.id === id);
      if (index === -1) return prev;
      const target = prev.notes[index];
      setDeletedRecord({ note: target, index });
      if (undoTimerRef.current !== undefined) {
        window.clearTimeout(undoTimerRef.current);
      }
      undoTimerRef.current = window.setTimeout(() => {
        setDeletedRecord(null);
      }, 5000);
      return {
        ...prev,
        notes: prev.notes.filter((n) => n.id !== id),
      };
    });
  }, []);

  const undoDelete = useCallback(() => {
    setDeletedRecord((record) => {
      if (!record) return null;
      if (undoTimerRef.current !== undefined) {
        window.clearTimeout(undoTimerRef.current);
        undoTimerRef.current = undefined;
      }
      setState((prev) => {
        if (prev.notes.some((n) => n.id === record.note.id)) return prev;
        const nextNotes = [...prev.notes];
        const insertAt = Math.min(Math.max(record.index, 0), nextNotes.length);
        nextNotes.splice(insertAt, 0, record.note);
        return { ...prev, notes: nextNotes };
      });
      return null;
    });
  }, []);

  const dismissUndo = useCallback(() => {
    if (undoTimerRef.current !== undefined) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = undefined;
    }
    setDeletedRecord(null);
  }, []);

  const clearSampleNotes = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((note) => !note.isSample),
    }));
  }, []);

  const handleExportBackup = useCallback(() => {
    exportBackupJson(state);
  }, [state]);

  const handleImportBackup = useCallback(
    (raw: string): { ok: true; count: number } | { ok: false; error: string } => {
      const result = validateImportJson(raw);
      if (!result.ok) return result;
      setState(result.state);
      return { ok: true, count: result.state.notes.length };
    },
    [],
  );

  const hasSampleNotes = state.notes.some((n) => n.isSample);

  return {
    state,
    notes: state.notes,
    preferences: state.preferences,
    hasSampleNotes,
    deletedNote: deletedRecord?.note ?? null,
    updatePreferences,
    cycleTheme,
    addNote,
    updateNote,
    toggleComplete,
    deleteNote,
    undoDelete,
    dismissUndo,
    clearSampleNotes,
    exportBackup: handleExportBackup,
    importBackup: handleImportBackup,
  };
}
