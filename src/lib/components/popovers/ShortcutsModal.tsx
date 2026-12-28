import { useEffect } from 'react';
import { Keyboard, X } from 'lucide-react';
import { formatShortcutKey, isMacPlatform, KEYBOARD_SHORTCUTS } from '../../data/shortcuts';

export interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORIES = [
  'History',
  'Text Formatting',
  'Paragraph & Lists',
  'Headings',
  'Navigation & Help',
] as const;

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isMac = isMacPlatform();

  return (
    <div
      className="rte-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="rte-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard shortcuts"
      >
        <div className="rte-modal-header">
          <div className="rte-modal-title">
            <Keyboard size={18} aria-hidden="true" />
            <span>Keyboard shortcuts</span>
          </div>
          <button
            type="button"
            className="rte-icon-btn"
            aria-label="Close shortcuts dialog"
            onClick={onClose}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="rte-modal-body">
          <div className="rte-shortcuts-grid">
            {CATEGORIES.map((category) => {
              const items = KEYBOARD_SHORTCUTS.filter((s) => s.category === category);
              return (
                <section key={category} className="rte-shortcut-group">
                  <h4>{category}</h4>
                  <ul>
                    {items.map((item) => (
                      <li key={`${category}-${item.label}`}>
                        <span>{item.label}</span>
                        <span className="rte-kbd-group">
                          {item.keys.map((k, idx) => (
                            <kbd key={`${k}-${idx}`} className="rte-kbd">
                              {formatShortcutKey(k, isMac)}
                            </kbd>
                          ))}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
