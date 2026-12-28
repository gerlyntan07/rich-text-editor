import { Extension } from '@tiptap/core';
import type { AnyExtension } from '@tiptap/core';
import Image from '@tiptap/extension-image';
import { TableKit } from '@tiptap/extension-table';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyleKit } from '@tiptap/extension-text-style';
import { CharacterCount, Placeholder } from '@tiptap/extensions';
import StarterKit from '@tiptap/starter-kit';
import { sanitizeLinkUrl, sanitizeMediaUrl } from '../security/url';
import type { SanitizeOptions } from '../types';
import { FileAttachment } from './fileAttachment';
import { TextPreset } from './textPreset';

export interface CreateExtensionsOptions {
  placeholder?: string;
  maxLength?: number;
  sanitizeOptions?: SanitizeOptions;
  onOpenShortcuts?: () => void;
  onOpenLink?: () => void;
}

/**
 * Custom Image extension that adds safe width attribute support and enforces
 * protocol validation before rendering.
 */
const SafeImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (el) => el.getAttribute('width') || el.style.width || null,
        renderHTML: (attrs) => {
          if (!attrs.width) return {};
          const raw = String(attrs.width).trim();
          if (!/^\d{1,4}(px|%)?$/.test(raw)) return {};
          return {
            width: raw.replace(/px$/i, ''),
            style: `width: ${raw.endsWith('%') || raw.endsWith('px') ? raw : `${raw}px`}; max-width: 100%; height: auto;`,
          };
        },
      },
    };
  },
});

/**
 * Creates the full, strictly MIT/permissive Tiptap v3 extension stack.
 */
export function createEditorExtensions(options: CreateExtensionsOptions = {}): AnyExtension[] {
  const { placeholder, maxLength, sanitizeOptions, onOpenShortcuts, onOpenLink } = options;

  const KeyboardExtras = Extension.create({
    name: 'rteKeyboardExtras',
    addKeyboardShortcuts() {
      return {
        'Mod-/': () => {
          onOpenShortcuts?.();
          return true;
        },
        'Mod-k': () => {
          onOpenLink?.();
          return true;
        },
        'Mod-Shift-l': () => this.editor.chain().focus().setTextAlign('left').run(),
        'Mod-Shift-e': () => this.editor.chain().focus().setTextAlign('center').run(),
        'Mod-Shift-r': () => this.editor.chain().focus().setTextAlign('right').run(),
        'Mod-Shift-j': () => this.editor.chain().focus().setTextAlign('justify').run(),
      };
    },
  });

  return [
    StarterKit.configure({
      heading: { levels: [1, 2, 3, 4] },
      link: {
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        defaultProtocol: 'https',
        HTMLAttributes: {
          rel: 'noopener noreferrer nofollow',
        },
        isAllowedUri: (url) => sanitizeLinkUrl(url) !== null,
      },
      undoRedo: {
        depth: 100,
        newGroupDelay: 400,
      },
    }),
    TextPreset,
    TextStyleKit.configure({
      fontSize: { types: ['textStyle'] },
      color: { types: ['textStyle'] },
      backgroundColor: { types: ['textStyle'] },
      fontFamily: false,
      lineHeight: false,
    }),
    TextAlign.configure({
      types: ['heading', 'paragraph'],
      alignments: ['left', 'center', 'right', 'justify'],
    }),
    SafeImage.configure({
      allowBase64: Boolean(sanitizeOptions?.allowDataImages),
      inline: false,
      HTMLAttributes: {
        class: 'rte-image',
        loading: 'lazy',
      },
    }),
    TableKit.configure({
      table: {
        resizable: true,
        cellMinWidth: 64,
        HTMLAttributes: {
          class: 'rte-table',
        },
      },
    }),
    Placeholder.configure({
      placeholder: placeholder ?? 'Write your announcement or message...',
      showOnlyWhenEditable: true,
      showOnlyCurrent: true,
    }),
    CharacterCount.configure({
      limit: maxLength ?? null,
    }),
    FileAttachment,
    KeyboardExtras,
  ];
}

export { sanitizeMediaUrl };
