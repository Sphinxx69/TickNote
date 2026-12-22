import { useEffect } from 'react';

interface ShortcutHandlers {
  onNewNote: () => void;
  onOpenManager: () => void;
  onOpenSettings: () => void;
  onToggleFullscreen: () => void;
  onCycleTheme: () => void;
  onEscape: () => void;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return false;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers): void {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handlers.onEscape();
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isEditableElement(event.target)) return;

      const key = event.key.toLowerCase();
      switch (key) {
        case 'n':
          event.preventDefault();
          handlers.onNewNote();
          break;
        case 'm':
          event.preventDefault();
          handlers.onOpenManager();
          break;
        case 's':
          event.preventDefault();
          handlers.onOpenSettings();
          break;
        case 'f':
          event.preventDefault();
          handlers.onToggleFullscreen();
          break;
        case 't':
          event.preventDefault();
          handlers.onCycleTheme();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlers]);
}
