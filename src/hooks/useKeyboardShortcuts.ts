import { useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

interface ShortcutDef {
  keys: string;
  description: string;
  action: () => void;
}

export function useKeyboardShortcuts(shortcuts: ShortcutDef[]) {
  const keysPressed = new Set<string>();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Don't trigger shortcuts while typing in inputs
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      keysPressed.add(e.key.toLowerCase());

      // Match against shortcuts
      for (const sc of shortcuts) {
        const parts = sc.keys.toLowerCase().split(' ');
        const allDown = parts.every((k) => keysPressed.has(k));
        if (allDown) {
          e.preventDefault();
          sc.action();
          return;
        }
      }

      // Single-key shortcuts fire immediately
      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        for (const sc of shortcuts) {
          if (sc.keys === '?') {
            e.preventDefault();
            sc.action();
            return;
          }
        }
      }
    },
    [shortcuts],
  );

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    keysPressed.delete(e.key.toLowerCase());
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);
}

export function useGlobalShortcuts(
  onToggleHelp: () => void,
  exportSessions: (() => void) | null,
  exportTrades: (() => void) | null,
) {
  const navigate = useNavigate();
  const location = useLocation();

  const shortcuts: ShortcutDef[] = [
    { keys: 'g d', description: 'Go to Dashboard', action: () => navigate('/') },
    { keys: 'g p', description: 'Go to Performance', action: () => navigate('/performance') },
    { keys: 'g a', description: 'Go to Assets', action: () => navigate('/assets') },
    { keys: 'g j', description: 'Go to Journal', action: () => navigate('/journal') },
    { keys: 'g c', description: 'Go to Calendar', action: () => navigate('/calendar') },
    { keys: 'g i', description: 'Go to AI Coach', action: () => navigate('/ai') },
    { keys: '?', description: 'Toggle shortcuts help', action: onToggleHelp },
  ];

  if (exportSessions) {
    shortcuts.push({ keys: 'e s', description: 'Export sessions CSV', action: exportSessions });
  }
  if (exportTrades) {
    shortcuts.push({ keys: 'e t', description: 'Export trades CSV', action: exportTrades });
  }

  // Focus search on Journal page
  if (location.pathname === '/journal') {
    shortcuts.push({
      keys: '/',
      description: 'Focus search',
      action: () => {
        const input = document.querySelector<HTMLInputElement>(
          '.hud-panel-content input[placeholder="Search..."]',
        );
        input?.focus();
      },
    });
  }

  useKeyboardShortcuts(shortcuts);
  return shortcuts;
}
