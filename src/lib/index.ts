// Main component
export { RichTextEditor } from './components/RichTextEditor';

// Security & HTML export utilities
export { sanitizeHtml } from './security/sanitize';
export { toEmailHtml } from './security/emailHtml';
export { formatFileSize, sanitizeLinkUrl, sanitizeMediaUrl } from './security/url';

// Theme helpers & presets
export { BUILTIN_THEMES, buildThemeStyle, resolveThemeName } from './themes/themes';

// Data presets & defaults for customization
export {
  DEFAULT_FLAT_TOOLBAR,
  DEFAULT_RIBBON_TABS,
  FONT_SIZE_PRESETS,
  HIGHLIGHT_SWATCHES,
  TEXT_COLOR_SWATCHES,
  TEXT_PRESETS,
} from './data/presets';
export { EMOTICONS, EMOTICON_CATEGORIES } from './data/emoticons';
export { KEYBOARD_SHORTCUTS } from './data/shortcuts';

// Custom extensions (for advanced Tiptap composition)
export { FileAttachment } from './extensions/fileAttachment';
export { TextPreset, getActiveTextPreset } from './extensions/textPreset';
export { createEditorExtensions } from './extensions/createExtensions';

// Public TypeScript types
export type {
  BuiltinThemeName,
  BuiltinToolbarItem,
  CustomToolDefinition,
  EditorChangeMeta,
  EditorDimensions,
  EditorThemeTokens,
  EditorViewMode,
  EmailHtmlOptions,
  FileUploadHandler,
  ImageUploadHandler,
  OutputFormat,
  RibbonGroupConfig,
  RibbonTabConfig,
  RibbonTabId,
  RichTextEditorProps,
  RichTextEditorRef,
  SanitizeOptions,
  TextPresetDefinition,
  TextPresetId,
  ToolbarItem,
  ToolbarLayout,
  UploadResult,
} from './types';
