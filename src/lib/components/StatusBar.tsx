import { formatShortcutKey, isMacPlatform } from '../data/shortcuts';
import type { EditorViewMode } from '../types';

export interface StatusBarProps {
  words: number;
  characters: number;
  maxLength?: number;
  viewMode: EditorViewMode;
  onOpenShortcuts: () => void;
}

export function StatusBar({
  words,
  characters,
  maxLength,
  viewMode,
  onOpenShortcuts,
}: StatusBarProps) {
  const modKey = formatShortcutKey('Ctrl', isMacPlatform());
  const nearLimit = maxLength ? characters / maxLength >= 0.9 : false;

  return (
    <div className="rte-status-bar" role="status" aria-live="polite">
      <div className="rte-status-left">
        <span>Words: {words}</span>
        {maxLength ? (
          <span className={nearLimit ? 'rte-status-warn' : ''}>
            · {characters} / {maxLength} chars
          </span>
        ) : null}
        <span className="rte-status-sep">·</span>
        <button
          type="button"
          className="rte-status-link"
          onClick={onOpenShortcuts}
        >
          Press {modKey} / for shortcuts
        </button>
      </div>
      {viewMode !== 'edit' && (
        <span className="rte-status-badge">
          {viewMode === 'preview'
            ? 'Read-only preview'
            : viewMode === 'html'
              ? 'Sanitized HTML'
              : 'Email-safe HTML'}
        </span>
      )}
    </div>
  );
}
