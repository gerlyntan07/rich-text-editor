export interface ShortcutItem {
  category: 'History' | 'Text Formatting' | 'Paragraph & Lists' | 'Headings' | 'Navigation & Help';
  label: string;
  keys: string[];
}

export const KEYBOARD_SHORTCUTS: ShortcutItem[] = [
  // History
  { category: 'History', label: 'Undo last change', keys: ['Ctrl', 'Z'] },
  { category: 'History', label: 'Redo change', keys: ['Ctrl', 'Shift', 'Z'] },
  { category: 'History', label: 'Redo change (Windows)', keys: ['Ctrl', 'Y'] },

  // Text Formatting
  { category: 'Text Formatting', label: 'Bold', keys: ['Ctrl', 'B'] },
  { category: 'Text Formatting', label: 'Italic', keys: ['Ctrl', 'I'] },
  { category: 'Text Formatting', label: 'Underline', keys: ['Ctrl', 'U'] },
  { category: 'Text Formatting', label: 'Strikethrough', keys: ['Ctrl', 'Shift', 'S'] },
  { category: 'Text Formatting', label: 'Inline code', keys: ['Ctrl', 'E'] },
  { category: 'Text Formatting', label: 'Insert / edit link', keys: ['Ctrl', 'K'] },

  // Paragraph & Lists
  { category: 'Paragraph & Lists', label: 'Align left', keys: ['Ctrl', 'Shift', 'L'] },
  { category: 'Paragraph & Lists', label: 'Align center', keys: ['Ctrl', 'Shift', 'E'] },
  { category: 'Paragraph & Lists', label: 'Align right', keys: ['Ctrl', 'Shift', 'R'] },
  { category: 'Paragraph & Lists', label: 'Justify', keys: ['Ctrl', 'Shift', 'J'] },
  { category: 'Paragraph & Lists', label: 'Bullet list', keys: ['Ctrl', 'Shift', '8'] },
  { category: 'Paragraph & Lists', label: 'Numbered list', keys: ['Ctrl', 'Shift', '7'] },
  { category: 'Paragraph & Lists', label: 'Blockquote', keys: ['Ctrl', 'Shift', 'B'] },
  { category: 'Paragraph & Lists', label: 'Horizontal rule', keys: ['---', 'Enter'] },

  // Headings
  { category: 'Headings', label: 'Normal text', keys: ['Ctrl', 'Alt', '0'] },
  { category: 'Headings', label: 'Heading 1', keys: ['Ctrl', 'Alt', '1'] },
  { category: 'Headings', label: 'Heading 2', keys: ['Ctrl', 'Alt', '2'] },
  { category: 'Headings', label: 'Heading 3', keys: ['Ctrl', 'Alt', '3'] },
  { category: 'Headings', label: 'Heading 4', keys: ['Ctrl', 'Alt', '4'] },

  // Navigation & Help
  { category: 'Navigation & Help', label: 'Next table cell', keys: ['Tab'] },
  { category: 'Navigation & Help', label: 'Previous table cell', keys: ['Shift', 'Tab'] },
  { category: 'Navigation & Help', label: 'Keyboard shortcuts', keys: ['Ctrl', '/'] },
  { category: 'Navigation & Help', label: 'Close popover / Exit fullscreen', keys: ['Esc'] },
];

export function isMacPlatform(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
}

export function formatShortcutKey(key: string, isMac: boolean): string {
  if (!isMac) return key;
  switch (key) {
    case 'Ctrl':
      return '⌘';
    case 'Alt':
      return '⌥';
    case 'Shift':
      return '⇧';
    default:
      return key;
  }
}
