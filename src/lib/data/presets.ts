import type { RibbonTabConfig, TextPresetDefinition, ToolbarItem } from '../types';

export const TEXT_PRESETS: TextPresetDefinition[] = [
  { id: 'paragraph', label: 'Normal', tagLabel: 'P', sampleSizePx: 15, shortcut: 'Ctrl+Alt+0' },
  { id: 'title', label: 'Title', tagLabel: 'T', sampleSizePx: 30 },
  { id: 'subtitle', label: 'Subtitle', tagLabel: 'Sub', sampleSizePx: 18 },
  { id: 'h1', label: 'Heading 1', tagLabel: 'H1', sampleSizePx: 26, shortcut: 'Ctrl+Alt+1' },
  { id: 'h2', label: 'Heading 2', tagLabel: 'H2', sampleSizePx: 21, shortcut: 'Ctrl+Alt+2' },
  { id: 'h3', label: 'Heading 3', tagLabel: 'H3', sampleSizePx: 18, shortcut: 'Ctrl+Alt+3' },
  { id: 'h4', label: 'Heading 4', tagLabel: 'H4', sampleSizePx: 16, shortcut: 'Ctrl+Alt+4' },
];

export const FONT_SIZE_PRESETS = [10, 12, 14, 15, 16, 18, 20, 24, 28, 32, 36, 48];

export const TEXT_COLOR_SWATCHES = [
  '#111827',
  '#374151',
  '#6b7280',
  '#1b6b46',
  '#0f766e',
  '#2563eb',
  '#7c3aed',
  '#db2777',
  '#dc2626',
  '#ea580c',
  '#ca8a04',
  '#ffffff',
];

export const HIGHLIGHT_SWATCHES = [
  '#fef08a',
  '#bbf7d0',
  '#bfdbfe',
  '#fbcfe8',
  '#fed7aa',
  '#e9d5ff',
  '#e5e7eb',
  '#fecaca',
];

/**
 * Default A2 Ribbon Tabs layout matching the attached design mockup:
 * Home (History, Text, Paragraph, Insert), Insert, Table, View.
 */
export const DEFAULT_RIBBON_TABS: RibbonTabConfig[] = [
  {
    id: 'home',
    label: 'Home',
    groups: [
      {
        id: 'history',
        label: 'History',
        layout: 'stacked',
        rows: [['undo'], ['redo']],
      },
      {
        id: 'text',
        label: 'Text',
        layout: 'stacked',
        rows: [
          ['preset', 'fontSize'],
          ['bold', 'italic', 'underline', 'strike', 'textColor', 'highlight'],
        ],
      },
      {
        id: 'paragraph',
        label: 'Paragraph',
        layout: 'stacked',
        rows: [
          ['alignLeft', 'alignCenter', 'alignRight', 'alignJustify'],
          ['bulletList', 'orderedList', 'blockquote', 'horizontalRule'],
        ],
      },
      {
        id: 'insert',
        label: 'Insert',
        layout: 'large',
        items: ['link', 'image', 'file', 'table', 'emoticon'],
      },
    ],
  },
  {
    id: 'insert',
    label: 'Insert',
    groups: [
      {
        id: 'media',
        label: 'Media & Links',
        layout: 'large',
        items: ['link', 'image', 'file'],
      },
      {
        id: 'structure',
        label: 'Structure',
        layout: 'large',
        items: ['table', 'horizontalRule', 'blockquote', 'codeBlock'],
      },
      {
        id: 'symbols',
        label: 'Symbols',
        layout: 'large',
        items: ['emoticon'],
      },
    ],
  },
  {
    id: 'table',
    label: 'Table',
    groups: [
      {
        id: 'table-create',
        label: 'Create',
        layout: 'large',
        items: ['table'],
      },
      {
        id: 'table-rows',
        label: 'Rows',
        layout: 'row',
        items: ['tableAddRowBefore', 'tableAddRowAfter', 'tableDeleteRow'],
      },
      {
        id: 'table-cols',
        label: 'Columns',
        layout: 'row',
        items: ['tableAddColBefore', 'tableAddColAfter', 'tableDeleteCol'],
      },
      {
        id: 'table-cells',
        label: 'Cells & Danger',
        layout: 'row',
        items: ['tableMergeCells', 'tableSplitCell', 'tableToggleHeaderRow', 'tableDelete'],
      },
    ],
  },
  {
    id: 'view',
    label: 'View',
    groups: [
      {
        id: 'view-modes',
        label: 'Mode',
        layout: 'large',
        items: ['viewPreview', 'viewSource', 'viewEmailHtml'],
      },
      {
        id: 'view-workspace',
        label: 'Workspace',
        layout: 'large',
        items: ['viewFullscreen', 'toggleStatusBar', 'shortcuts'],
      },
    ],
  },
];

/** Default flat toolbar when a consumer opts into `layout="flat"` without passing `toolbar`. */
export const DEFAULT_FLAT_TOOLBAR: ToolbarItem[] = [
  'undo',
  'redo',
  'separator',
  'preset',
  'fontSize',
  'separator',
  'bold',
  'italic',
  'underline',
  'strike',
  'textColor',
  'highlight',
  'separator',
  'alignLeft',
  'alignCenter',
  'alignRight',
  'alignJustify',
  'separator',
  'bulletList',
  'orderedList',
  'blockquote',
  'horizontalRule',
  'separator',
  'link',
  'image',
  'file',
  'table',
  'emoticon',
  'separator',
  'viewPreview',
  'viewSource',
  'shortcuts',
];
