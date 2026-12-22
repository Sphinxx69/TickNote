import { AnimatePresence, motion } from 'framer-motion';
import { Check, Pencil, Plus } from 'lucide-react';
import type { CompletedBehavior, Note } from '../../types/index.ts';
import {
  formatScheduleBadge,
  isNoteCompletedOnDate,
  sortNotesForToday,
} from '../../utils/schedule.ts';

interface TodayNotesPanelProps {
  notes: Note[];
  dateKey: string;
  completedBehavior: CompletedBehavior;
  hasSampleNotes: boolean;
  onToggleComplete: (id: string) => void;
  onEditNote: (note: Note) => void;
  onAddNote: () => void;
  onClearSamples: () => void;
  onOpenManager: () => void;
}

export function TodayNotesPanel({
  notes,
  dateKey,
  completedBehavior,
  hasSampleNotes,
  onToggleComplete,
  onEditNote,
  onAddNote,
  onClearSamples,
  onOpenManager,
}: TodayNotesPanelProps) {
  const completedCount = notes.filter((n) => isNoteCompletedOnDate(n, dateKey)).length;
  const visibleNotes = sortNotesForToday(notes, dateKey, completedBehavior);

  return (
    <section
      className="flex h-full w-full flex-col justify-center"
      aria-label="Today's scheduled notes"
    >
      <div
        className="mb-3 flex items-center justify-between border-b pb-3"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2.5">
          <h2
            className="font-mono-tech text-[11px] font-medium tracking-[0.18em] uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            TODAY
          </h2>
          {notes.length > 0 && (
            <span
              className="font-mono-tech text-[11px] tracking-[0.06em] tabular-nums"
              style={{ color: 'var(--text-secondary)' }}
            >
              {completedCount} / {notes.length}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onAddNote}
            title="New note (N)"
            className="ui-btn inline-flex items-center gap-1 rounded-[2px] px-2.5 py-1 font-mono-tech text-[10px] font-medium tracking-[0.1em] uppercase"
          >
            <Plus className="h-3 w-3" strokeWidth={1.8} />
            New
          </button>
          <button
            type="button"
            onClick={onOpenManager}
            title="Open Schedule Manager (M)"
            className="ui-btn rounded-[2px] px-2.5 py-1 font-mono-tech text-[10px] font-medium tracking-[0.1em] uppercase"
          >
            Manage
          </button>
        </div>
      </div>

      {visibleNotes.length === 0 ? (
        <div className="flex min-h-[120px] flex-col items-start justify-center py-6">
          <p
            className="text-sm font-normal"
            style={{ color: 'var(--text-secondary)' }}
          >
            {notes.length > 0 && completedBehavior === 'hide'
              ? 'All scheduled notes completed for today'
              : 'No notes scheduled for today'}
          </p>
          <button
            type="button"
            onClick={onAddNote}
            className="ui-btn mt-4 inline-flex items-center gap-1.5 rounded-[2px] px-3 py-1.5 font-mono-tech text-[11px] font-medium tracking-[0.1em] uppercase"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
            Add note
          </button>
        </div>
      ) : (
        <ul className="ticknote-scroll max-h-[58vh] overflow-y-auto pr-1" role="list">
          <AnimatePresence initial={false}>
            {visibleNotes.map((note, index) => {
              const done = isNoteCompletedOnDate(note, dateKey);
              const badge = formatScheduleBadge(note);

              return (
                <motion.li
                  key={note.id}
                  layout="position"
                  initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
                  animate={{ opacity: done ? 0.42 : 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, x: 24, filter: 'blur(4px)' }}
                  transition={{
                    duration: 0.5,
                    ease: [0.22, 1, 0.36, 1],
                    delay: Math.min(index * 0.06, 0.4),
                    layout: { type: 'spring', stiffness: 420, damping: 38 },
                  }}
                  className="note-row group relative flex items-center gap-2 border-b px-2.5"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <button
                    type="button"
                    onClick={() => onToggleComplete(note.id)}
                    aria-pressed={done}
                    title={done ? 'Mark as not done' : 'Mark as done'}
                    className="flex min-w-0 flex-1 items-start gap-3.5 py-4 text-left"
                  >
                    <span
                      data-done={done ? 'true' : 'false'}
                      className="note-checkbox mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[2px] border"
                      style={{
                        borderColor: done
                          ? 'var(--accent)'
                          : 'var(--border-hover)',
                        backgroundColor: done ? 'var(--accent)' : 'transparent',
                        color: done ? 'var(--accent-fg)' : 'var(--accent)',
                      }}
                      aria-hidden="true"
                    >
                      {done ? (
                        <Check className="h-3 w-3" strokeWidth={2.2} />
                      ) : (
                        <Check
                          className="note-check-hint h-3 w-3"
                          strokeWidth={2}
                        />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start gap-2">
                        {note.pinned && !done && (
                          <span
                            className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: 'var(--accent)' }}
                            title="Pinned"
                            aria-hidden="true"
                          />
                        )}
                        <span
                          className={`text-[15px] leading-[1.42] sm:text-[16px] ${
                            done ? 'line-through' : ''
                          }`}
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {note.text}
                        </span>
                      </div>

                      <div
                        className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tech text-[11px] tracking-[0.1em] uppercase tabular-nums"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {note.timeHint && (
                          <span
                            style={{
                              color: done ? 'var(--text-secondary)' : 'var(--text-primary)',
                              opacity: done ? 1 : 0.72,
                            }}
                          >
                            {note.timeHint}
                          </span>
                        )}
                        <span>{badge}</span>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onEditNote(note)}
                    title={`Edit "${note.text}"`}
                    aria-label={`Edit "${note.text}"`}
                    className="ui-btn flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] opacity-100 transition-opacity duration-150 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                  >
                    <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      {hasSampleNotes && (
        <div className="mt-4 flex items-center justify-start">
          <button
            type="button"
            onClick={onClearSamples}
            className="ui-btn-subtle rounded-[2px] px-2.5 py-1 font-mono-tech text-[10px] tracking-[0.1em] uppercase"
          >
            Clear sample notes
          </button>
        </div>
      )}
    </section>
  );
}
