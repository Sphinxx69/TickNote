import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { Note } from '../../types/index.ts';

interface UndoToastProps {
  deletedNote: Note | null;
  onUndo: () => void;
  onDismiss: () => void;
}

export function UndoToast({ deletedNote, onUndo, onDismiss }: UndoToastProps) {
  return (
    <AnimatePresence>
      {deletedNote && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-[2px] border px-4 py-2.5"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-hover)',
            color: 'var(--text-primary)',
          }}
        >
          <span className="max-w-[240px] truncate font-mono-tech text-[11px] tracking-[0.04em]">
            Deleted &quot;{deletedNote.text}&quot;
          </span>
          <button
            type="button"
            onClick={onUndo}
            className="ui-btn-accent-outline rounded-[2px] px-2.5 py-1 font-mono-tech text-[10px] font-medium tracking-[0.12em] uppercase"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="ui-btn-subtle flex h-6 w-6 items-center justify-center rounded-[2px]"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
