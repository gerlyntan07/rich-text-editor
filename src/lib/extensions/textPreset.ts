import { Extension } from '@tiptap/core';
import type { Editor } from '@tiptap/core';
import type { TextPresetId } from '../types';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    textPreset: {
      /**
       * Sets the active block to a semantic text preset:
       * `paragraph`, `title`, `subtitle`, `h1`, `h2`, `h3`, or `h4`.
       */
      setTextPreset: (preset: TextPresetId) => ReturnType;
    };
  }
}

const VALID_PARAGRAPH_PRESETS = new Set(['title', 'subtitle']);

/**
 * Adds `title` and `subtitle` presets on paragraph blocks via `data-preset`
 * attributes, paired with standard `<h1>`–`<h4>` headings and normal `<p>`.
 */
export const TextPreset = Extension.create({
  name: 'textPreset',

  addGlobalAttributes() {
    return [
      {
        types: ['paragraph'],
        attributes: {
          preset: {
            default: null,
            parseHTML: (element) => {
              const value = element.getAttribute('data-preset');
              return value && VALID_PARAGRAPH_PRESETS.has(value) ? value : null;
            },
            renderHTML: (attributes) => {
              if (!attributes.preset || !VALID_PARAGRAPH_PRESETS.has(attributes.preset)) {
                return {};
              }
              return {
                'data-preset': attributes.preset,
                class: `rte-preset-${attributes.preset}`,
              };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      setTextPreset:
        (preset: TextPresetId) =>
        ({ chain }) => {
          if (preset === 'paragraph') {
            return chain()
              .setParagraph()
              .updateAttributes('paragraph', { preset: null })
              .run();
          }

          if (preset === 'title' || preset === 'subtitle') {
            return chain()
              .setParagraph()
              .updateAttributes('paragraph', { preset })
              .run();
          }

          const levelMap: Record<'h1' | 'h2' | 'h3' | 'h4', 1 | 2 | 3 | 4> = {
            h1: 1,
            h2: 2,
            h3: 3,
            h4: 4,
          };

          const level = levelMap[preset];
          if (!level) return false;

          return chain().setHeading({ level }).run();
        },
    };
  },
});

/**
 * Reads the currently active text preset from the editor selection.
 */
export function getActiveTextPreset(editor: Editor | null): TextPresetId {
  if (!editor) return 'paragraph';
  if (editor.isActive('heading', { level: 1 })) return 'h1';
  if (editor.isActive('heading', { level: 2 })) return 'h2';
  if (editor.isActive('heading', { level: 3 })) return 'h3';
  if (editor.isActive('heading', { level: 4 })) return 'h4';

  const preset = editor.getAttributes('paragraph')?.preset;
  if (preset === 'title' || preset === 'subtitle') return preset;

  return 'paragraph';
}
