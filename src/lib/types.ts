import type { Editor, JSONContent } from '@tiptap/core';
import type { ReactNode } from 'react';

/**
 * Built-in toolbar item identifiers that can be composed in flat toolbars
 * or custom ribbon tab groups.
 */
export type BuiltinToolbarItem =
  | 'undo'
  | 'redo'
  | 'preset'
  | 'fontSize'
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strike'
  | 'textColor'
  | 'highlight'
  | 'clearFormatting'
  | 'alignLeft'
  | 'alignCenter'
  | 'alignRight'
  | 'alignJustify'
  | 'bulletList'
  | 'orderedList'
  | 'blockquote'
  | 'horizontalRule'
  | 'code'
  | 'codeBlock'
  | 'link'
  | 'image'
  | 'file'
  | 'table'
  | 'tableAddRowBefore'
  | 'tableAddRowAfter'
  | 'tableDeleteRow'
  | 'tableAddColBefore'
  | 'tableAddColAfter'
  | 'tableDeleteCol'
  | 'tableMergeCells'
  | 'tableSplitCell'
  | 'tableToggleHeaderRow'
  | 'tableDelete'
  | 'emoticon'
  | 'viewPreview'
  | 'viewSource'
  | 'viewEmailHtml'
  | 'viewFullscreen'
  | 'toggleStatusBar'
  | 'shortcuts'
  | 'separator';

/**
 * Allows developers to pass built-in items or custom registered tool IDs.
 */
export type ToolbarItem = BuiltinToolbarItem | (string & {});

export type ToolbarLayout = 'ribbon' | 'flat';

export type RibbonTabId = 'home' | 'insert' | 'table' | 'view' | (string & {});

export interface RibbonGroupConfig {
  id: string;
  label?: string;
  /**
   * Controls visual density inside a ribbon group.
   * - `stacked`: 2-row compact layout (default for Home/Paragraph/Table)
   * - `large`: tall vertical icon + label buttons (used for Insert group in A2)
   * - `row`: single horizontal row
   */
  layout?: 'stacked' | 'large' | 'row';
  /** For stacked layout, optional explicit rows; otherwise items wrap cleanly. */
  rows?: ToolbarItem[][];
  items?: ToolbarItem[];
}

export interface RibbonTabConfig {
  id: RibbonTabId;
  label: string;
  groups: RibbonGroupConfig[];
}

export interface CustomToolDefinition {
  id: string;
  label: string;
  tooltip?: string;
  icon: ReactNode;
  shortcut?: string;
  isActive?: (editor: Editor) => boolean;
  isDisabled?: (editor: Editor) => boolean;
  onExecute: (editor: Editor) => void;
}

export type TextPresetId =
  | 'paragraph'
  | 'title'
  | 'subtitle'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4';

export interface TextPresetDefinition {
  id: TextPresetId;
  label: string;
  shortcut?: string;
  tagLabel: string;
  sampleSizePx: number;
}

export interface UploadResult {
  url: string;
  /** Optional alt text for images */
  alt?: string;
  /** Optional file display name */
  name?: string;
  /** Optional file size in bytes */
  size?: number;
  /** Optional MIME type */
  mimeType?: string;
}

export type ImageUploadHandler = (file: File) => Promise<UploadResult>;
export type FileUploadHandler = (file: File) => Promise<UploadResult>;

export type OutputFormat = 'html' | 'email-html' | 'json' | 'text';

export interface EditorChangeMeta {
  /** Sanitized semantic HTML */
  html: string;
  /** Email-safe sanitized HTML with inline styles */
  emailHtml: string;
  /** Structured ProseMirror/Tiptap JSON */
  json: JSONContent;
  /** Plain text content */
  text: string;
  words: number;
  characters: number;
}

export type BuiltinThemeName =
  | 'emerald-light'
  | 'ocean-light'
  | 'neutral-light'
  | 'slate-dark';

/**
 * CSS custom property overrides so host apps can recolor any part of the editor
 * (backgrounds, icons, borders, radii, spacing, typography, dimensions).
 */
export interface EditorThemeTokens {
  ribbonBg?: string;
  ribbonText?: string;
  ribbonActiveBg?: string;
  ribbonActiveText?: string;
  toolbarBg?: string;
  toolbarBorder?: string;
  toolbarLabel?: string;
  iconColor?: string;
  iconHoverBg?: string;
  iconActiveBg?: string;
  iconActiveColor?: string;
  accent?: string;
  accentHover?: string;
  accentSoft?: string;
  surfaceBg?: string;
  surfaceMutedBg?: string;
  editorBg?: string;
  editorText?: string;
  editorMuted?: string;
  border?: string;
  borderStrong?: string;
  statusBarBg?: string;
  statusBarText?: string;
  popoverBg?: string;
  popoverShadow?: string;
  danger?: string;
  dangerSoft?: string;
  radius?: string;
  radiusSm?: string;
  fontFamily?: string;
  editorFontFamily?: string;
  editorFontSize?: string;
  editorPadding?: string;
  spacing?: string;
  width?: string;
  height?: string;
  minHeight?: string;
  maxHeight?: string;
  focusRing?: string;
}

export interface EmailHtmlOptions {
  /** Wrap content in a styled email container table */
  wrapContainer?: boolean;
  /** Maximum container width in px (default: 640) */
  maxWidth?: number;
  /** Outer background color */
  outerBackground?: string;
  /** Inner card background color */
  cardBackground?: string;
  /** Base text color */
  textColor?: string;
  /** Accent color for links, borders, and attachment cards */
  accentColor?: string;
  /** Font family stack */
  fontFamily?: string;
  /** Padding inside the email card */
  padding?: string;
}

export interface SanitizeOptions {
  /** Extra allowed HTML tags merged onto the safe allowlist */
  extraAllowedTags?: string[];
  /** Allow data:image/* URIs for pasted/loaded images (default: false for safety) */
  allowDataImages?: boolean;
  /** Allow target="_blank" links (always paired with rel="noopener noreferrer") */
  allowBlankTarget?: boolean;
}

export interface EditorDimensions {
  width?: number | string;
  height?: number | string;
  minHeight?: number | string;
  maxHeight?: number | string;
}

export type EditorViewMode = 'edit' | 'preview' | 'html' | 'email-html';

export interface RichTextEditorProps {
  /** Controlled HTML value (sanitized before rendering) */
  value?: string;
  /** Uncontrolled initial HTML content (sanitized before rendering) */
  defaultValue?: string;
  /** Placeholder text when editor is empty */
  placeholder?: string;
  /** Editable state (false = read-only preview mode) */
  readOnly?: boolean;
  /** Disable interactions and dim toolbar */
  disabled?: boolean;
  /**
   * Toolbar layout mode:
   * - Defaults to `'flat'` if `toolbar` prop is explicitly provided without `layout`
   * - Defaults to `'ribbon'` (A2 Ribbon Tabs) otherwise
   */
  layout?: ToolbarLayout;
  /**
   * Flat toolbar configuration, e.g. `toolbar={['bold', 'italic', 'table']}`.
   * Passing this without `layout="ribbon"` automatically renders the flat toolbar.
   */
  toolbar?: ToolbarItem[];
  /** Custom Ribbon Tabs configuration when `layout="ribbon"` */
  ribbonTabs?: RibbonTabConfig[];
  /** Initial active ribbon tab ID */
  defaultTab?: RibbonTabId;
  /** Allow users to register extra custom buttons/commands */
  customTools?: CustomToolDefinition[];
  /** Built-in theme preset name or `'light'`/`'dark'` aliases */
  theme?: BuiltinThemeName | 'light' | 'dark';
  /** Granular CSS token overrides (colors, radius, spacing, backgrounds, icons) */
  themeOverrides?: EditorThemeTokens;
  /** Size shortcuts for the editor container/canvas */
  width?: number | string;
  height?: number | string;
  minHeight?: number | string;
  maxHeight?: number | string;
  /** Show bottom status bar with word count & shortcut hint */
  showStatusBar?: boolean;
  /** Optional maximum character limit */
  maxLength?: number;
  /** Default output format returned as first argument to `onChange` */
  outputFormat?: OutputFormat;
  /** Font size range for the stepper/input (defaults: 8–96px) */
  minFontSize?: number;
  maxFontSize?: number;
  /** Host-app image upload callback. If omitted, Image popover uses safe URL insertion. */
  onImageUpload?: ImageUploadHandler;
  /** Host-app file upload callback. If omitted, File popover uses safe URL insertion. */
  onFileUpload?: FileUploadHandler;
  /** Called whenever document changes with sanitized output */
  onChange?: (value: string | JSONContent, meta: EditorChangeMeta) => void;
  /** Called when editor finishes initializing */
  onReady?: (editor: Editor) => void;
  /** Called on focus / blur */
  onFocus?: () => void;
  onBlur?: () => void;
  /** Called when an upload or URL validation error occurs */
  onError?: (error: Error) => void;
  /** Optional HTML sanitization config */
  sanitizeOptions?: SanitizeOptions;
  /** Optional email-safe HTML export styling */
  emailHtmlOptions?: EmailHtmlOptions;
  /** Additional CSS class on the root container */
  className?: string;
  /** Accessible label for the editing surface */
  ariaLabel?: string;
  /** Auto-focus editor on mount */
  autoFocus?: boolean;
}

export interface RichTextEditorRef {
  getHTML: () => string;
  getEmailHTML: (options?: EmailHtmlOptions) => string;
  getJSON: () => JSONContent;
  getText: () => string;
  getWords: () => number;
  getCharacters: () => number;
  setContent: (html: string, emitUpdate?: boolean) => void;
  clear: () => void;
  focus: () => void;
  undo: () => void;
  redo: () => void;
  insertLink: (url: string, text?: string, openInNewTab?: boolean) => boolean;
  insertImage: (src: string, alt?: string, width?: string) => boolean;
  insertFile: (attrs: {
    url: string;
    name: string;
    size?: number;
    mimeType?: string;
  }) => boolean;
  insertTable: (rows?: number, cols?: number, withHeaderRow?: boolean) => boolean;
  insertEmoticon: (emoji: string) => boolean;
  getEditor: () => Editor | null;
}
