import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  WEEKDAY_INITIAL,
  WEEKDAY_ORDER_MON_FIRST,
  WEEKDAY_SHORT,
  type ManagerFilter,
  type Note,
} from '../../types/index.ts';
import type { NoteDraft } from '../../hooks/useTickNoteState.ts';
import {
  formatScheduleBadge,
  formatScheduleDescription,
  formatShortDate,
  getNextDateForWeekday,
  isNoteCompletedOnDate,
  isNoteScheduledForDate,
  isNoteScheduledForWeekdayPreview,
  sortRulesForManager,
} from '../../utils/schedule.ts';
import { NoteForm } from './NoteForm.tsx';

interface ScheduleManagerDrawerProps {
  open: boolean;
  startInCreateMode: boolean;
  initialEditingNote?: Note | null;
  filter: ManagerFilter;
  notes: Note[];
  now: Date;
  dateKey: string;
  onFilterChange: (filter: ManagerFilter) => void;
  onClose: () => void;
  onAddNote: (draft: NoteDraft) => void;
  onUpdateNote: (id: string, draft: NoteDraft) => void;
  onDeleteNote: (id: string) => void;
  onClearSamples: () => void;
  hasSampleNotes: boolean;
}

export function ScheduleManagerDrawer({
  open,
  startInCreateMode,
  initialEditingNote = null,
  filter,
  notes,
  now,
  dateKey,
  onFilterChange,
  onClose,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onClearSamples,
  hasSampleNotes,
}: ScheduleManagerDrawerProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  useEffect(() => {
    if (open && initialEditingNote) {
      setEditingNote(initialEditingNote);
      setFormOpen(true);
    } else if (open && startInCreateMode) {
      setEditingNote(null);
      setFormOpen(true);
    } else if (!open) {
      setFormOpen(false);
      setEditingNote(null);
    }
  }, [open, startInCreateMode, initialEditingNote]);

  const previewDate = useMemo(() => {
    if (filter.kind === 'weekday') {
      return getNextDateForWeekday(filter.day, now);
    }
    return now;
  }, [filter, now]);

  const filteredNotes = useMemo(() => {
    const matched = notes.filter((note) => {
      if (filter.kind === 'all') return true;
      if (filter.kind === 'today') return isNoteScheduledForDate(note, now);
      return isNoteScheduledForWeekdayPreview(note, filter.day, now);
    });
    return sortRulesForManager(matched);
  }, [notes, filter, now]);

  const handleSave = (draft: NoteDraft) => {
    if (editingNote) {
      onUpdateNote(editingNote.id, draft);
    } else {
      onAddNote(draft);
    }
    setEditingNote(null);
    setFormOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="manager-scrim"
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
            key="manager-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Schedule Manager"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[440px] flex-col border-l"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between border-b px-5 py-4"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <h2
                  className="font-mono-tech text-xs font-medium tracking-[0.16em] uppercase"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Schedule Manager
                </h2>
                <p
                  className="mt-0.5 font-mono-tech text-[10px] tracking-[0.1em] uppercase"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {notes.length} {notes.length === 1 ? 'rule' : 'rules'} total
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingNote(null);
                    setFormOpen(true);
                  }}
                  className="ui-btn-primary inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-1.5 font-mono-tech text-[10px] font-medium tracking-[0.1em] uppercase"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
                  New
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close schedule manager"
                  title="Close (Esc)"
                  className="ui-btn flex h-8 w-8 items-center justify-center rounded-[2px]"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Filter controls */}
            <div
              className="border-b px-5 py-3.5"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onFilterChange({ kind: 'today' })}
                  aria-pressed={filter.kind === 'today'}
                  className={`${filter.kind === 'today' ? 'ui-btn-active' : 'ui-btn-subtle'} rounded-[2px] px-3 py-1.5 font-mono-tech text-[10px] font-medium tracking-[0.12em] uppercase`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => onFilterChange({ kind: 'all' })}
                  aria-pressed={filter.kind === 'all'}
                  className={`${filter.kind === 'all' ? 'ui-btn-active' : 'ui-btn-subtle'} rounded-[2px] px-3 py-1.5 font-mono-tech text-[10px] font-medium tracking-[0.12em] uppercase`}
                >
                  All Rules
                </button>
              </div>

              <div className="mt-3">
                <div className="mb-1.5 flex items-center justify-between">
                  <span
                    className="font-mono-tech text-[10px] tracking-[0.12em] uppercase"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Preview Weekday
                  </span>
                  {filter.kind === 'weekday' && (
                    <span
                      className="font-mono-tech text-[10px] tracking-[0.1em] uppercase tabular-nums"
                      style={{ color: 'var(--accent)' }}
                    >
                      {formatShortDate(previewDate)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {WEEKDAY_ORDER_MON_FIRST.map((day) => {
                    const active = filter.kind === 'weekday' && filter.day === day;
                    const isToday = day === now.getDay();
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => onFilterChange({ kind: 'weekday', day })}
                        aria-label={`Preview ${WEEKDAY_SHORT[day]}`}
                        title={`Preview ${WEEKDAY_SHORT[day]}`}
                        aria-pressed={active}
                        className={`${active ? 'ui-btn-accent-outline' : 'ui-btn-subtle'} flex h-8 flex-1 items-center justify-center rounded-[2px] font-mono-tech text-[10px] font-medium`}
                        style={
                          !active && isToday
                            ? { borderColor: 'var(--border-hover)' }
                            : undefined
                        }
                      >
                        {WEEKDAY_INITIAL[day]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="ticknote-scroll flex-1 overflow-y-auto px-5 py-4">
              {formOpen && (
                <div className="mb-5">
                  <NoteForm
                    key={editingNote?.id ?? 'new'}
                    initialNote={editingNote}
                    todayDateKey={dateKey}
                    todayWeekday={now.getDay()}
                    defaultWeekday={filter.kind === 'weekday' ? filter.day : undefined}
                    onSave={handleSave}
                    onCancel={() => {
                      setFormOpen(false);
                      setEditingNote(null);
                    }}
                  />
                </div>
              )}

              {filteredNotes.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {filter.kind === 'all'
                      ? 'No note rules yet.'
                      : filter.kind === 'today'
                        ? 'No notes scheduled for today.'
                        : `No notes scheduled for ${WEEKDAY_SHORT[filter.day]}.`}
                  </p>
                  {!formOpen && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNote(null);
                        setFormOpen(true);
                      }}
                      className="ui-btn-accent-outline mt-4 inline-flex items-center gap-1.5 rounded-[2px] px-3 py-1.5 font-mono-tech text-[11px] font-medium tracking-[0.1em] uppercase"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
                      Create rule
                    </button>
                  )}
                </div>
              ) : (
                <ul role="list" className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {filteredNotes.map((note) => {
                    const doneToday = isNoteCompletedOnDate(note, dateKey);
                    return (
                      <li
                        key={note.id}
                        className="flex items-start justify-between gap-3 py-3.5"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start gap-2">
                            {note.pinned && (
                              <span
                                className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{ backgroundColor: 'var(--accent)' }}
                                aria-hidden="true"
                              />
                            )}
                            <p
                              className="text-sm leading-snug"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              {note.text}
                            </p>
                          </div>

                          <div
                            className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-tech text-[10px] tracking-[0.08em] uppercase tabular-nums"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {note.timeHint && <span>{note.timeHint}</span>}
                            <span>{formatScheduleBadge(note)}</span>
                            <span style={{ opacity: 0.7 }}>
                              {formatScheduleDescription(note)}
                            </span>
                            {filter.kind === 'today' && doneToday && (
                              <span style={{ color: 'var(--accent)' }}>Done</span>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNote(note);
                              setFormOpen(true);
                            }}
                            title={`Edit "${note.text}"`}
                            aria-label={`Edit "${note.text}"`}
                            className="ui-btn flex h-7 w-7 items-center justify-center rounded-[2px]"
                          >
                            <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteNote(note.id)}
                            title={`Delete "${note.text}"`}
                            aria-label={`Delete "${note.text}"`}
                            className="ui-btn-danger flex h-7 w-7 items-center justify-center rounded-[2px]"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {hasSampleNotes && (
              <div
                className="flex items-center justify-between border-t px-5 py-3"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span
                  className="font-mono-tech text-[10px] tracking-[0.08em] uppercase"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Sample notes active
                </span>
                <button
                  type="button"
                  onClick={onClearSamples}
                  className="ui-btn-subtle rounded-[2px] px-2.5 py-1 font-mono-tech text-[10px] font-medium tracking-[0.1em] uppercase"
                >
                  Clear samples
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
