import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import { Check, Copy } from 'lucide-react';
import { DEFAULT_FLAT_TOOLBAR, DEFAULT_RIBBON_TABS } from '../data/presets';
import { createEditorExtensions } from '../extensions/createExtensions';
import { toEmailHtml } from '../security/emailHtml';
import { sanitizeHtml } from '../security/sanitize';
import { sanitizeLinkUrl, sanitizeMediaUrl } from '../security/url';
import { buildThemeStyle, resolveThemeName } from '../themes/themes';
import type {
  CustomToolDefinition,
  EditorChangeMeta,
  EditorViewMode,
  EmailHtmlOptions,
  RichTextEditorProps,
  RichTextEditorRef,
} from '../types';
import { FlatToolbar } from './FlatToolbar';
import { RibbonToolbar } from './RibbonToolbar';
import { StatusBar } from './StatusBar';
import { ShortcutsModal } from './popovers/ShortcutsModal';
import type { ActivePopoverId, ToolbarContext } from './ToolbarControls';

export const RichTextEditor = forwardRef<RichTextEditorRef, RichTextEditorProps>(
  function RichTextEditor(props, ref) {
    const {
      value,
      defaultValue = '',
      placeholder,
      readOnly = false,
      disabled = false,
      layout,
      toolbar,
      ribbonTabs = DEFAULT_RIBBON_TABS,
      defaultTab,
      customTools,
      theme,
      themeOverrides,
      width,
      height,
      minHeight,
      maxHeight,
      showStatusBar: showStatusBarProp = true,
      maxLength,
      outputFormat = 'html',
      minFontSize = 8,
      maxFontSize = 96,
      onImageUpload,
      onFileUpload,
      onChange,
      onReady,
      onFocus,
      onBlur,
      onError,
      sanitizeOptions,
      emailHtmlOptions,
      className = '',
      ariaLabel = 'Rich text editor',
      autoFocus = false,
    } = props;

    const rootRef = useRef<HTMLDivElement>(null);
    const lastEmittedHtmlRef = useRef<string | null>(null);

    const [activePopover, setActivePopover] = useState<ActivePopoverId>(null);
    const [viewMode, setViewMode] = useState<EditorViewMode>('edit');
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [statusBarVisible, setStatusBarVisible] = useState(showStatusBarProp);
    const [shortcutsOpen, setShortcutsOpen] = useState(false);
    const [copiedCode, setCopiedCode] = useState(false);
    const [, setSelectionTick] = useState(0);

    // Keep callback refs fresh inside Tiptap handlers without recreating the editor
    const onChangeRef = useRef(onChange);
    const onReadyRef = useRef(onReady);
    const onFocusRef = useRef(onFocus);
    const onBlurRef = useRef(onBlur);
    const sanitizeOptsRef = useRef(sanitizeOptions);
    const emailOptsRef = useRef(emailHtmlOptions);
    const outputFormatRef = useRef(outputFormat);

    onChangeRef.current = onChange;
    onReadyRef.current = onReady;
    onFocusRef.current = onFocus;
    onBlurRef.current = onBlur;
    sanitizeOptsRef.current = sanitizeOptions;
    emailOptsRef.current = emailHtmlOptions;
    outputFormatRef.current = outputFormat;

    useEffect(() => {
      setStatusBarVisible(showStatusBarProp);
    }, [showStatusBarProp]);

    const resolvedLayout = layout ?? (toolbar ? 'flat' : 'ribbon');
    const resolvedTheme = resolveThemeName(theme);

    const customToolsMap = useMemo(() => {
      const map = new Map<string, CustomToolDefinition>();
      for (const tool of customTools ?? []) {
        map.set(tool.id, tool);
      }
      return map;
    }, [customTools]);

    const initialContent = useMemo(
      () => sanitizeHtml(value ?? defaultValue, sanitizeOptions),
      // Only compute once for initial mount; controlled updates are synced in effect below
      // eslint-disable-next-line react-hooks/exhaustive-deps
      []
    );

    const extensions = useMemo(
      () =>
        createEditorExtensions({
          placeholder,
          maxLength,
          sanitizeOptions,
          onOpenShortcuts: () => setShortcutsOpen(true),
          onOpenLink: () => setActivePopover((prev) => (prev === 'link' ? null : 'link')),
        }),
      // Recreate only if structural extension options change
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [placeholder, maxLength]
    );

    const buildMeta = useCallback(
      (rawHtml: string, getJson: () => EditorChangeMeta['json'], getText: () => string, words: number, characters: number): EditorChangeMeta => {
        const html = sanitizeHtml(rawHtml, sanitizeOptsRef.current);
        const emailHtml = toEmailHtml(html, emailOptsRef.current, sanitizeOptsRef.current);
        return {
          html,
          emailHtml,
          json: getJson(),
          text: getText(),
          words,
          characters,
        };
      },
      []
    );

    const editor = useEditor({
      extensions,
      content: initialContent,
      editable: !readOnly && !disabled && viewMode === 'edit',
      autofocus: autoFocus ? 'end' : false,
      immediatelyRender: typeof window !== 'undefined',
      editorProps: {
        attributes: {
          class: 'rte-prosemirror',
          role: 'textbox',
          'aria-multiline': 'true',
          'aria-label': ariaLabel,
        },
        transformPastedHTML: (html) => sanitizeHtml(html, sanitizeOptsRef.current),
      },
      onCreate: ({ editor: instance }) => {
        onReadyRef.current?.(instance);
      },
      onFocus: () => {
        onFocusRef.current?.();
      },
      onBlur: () => {
        onBlurRef.current?.();
      },
      onTransaction: () => {
        setSelectionTick((n) => n + 1);
      },
      onUpdate: ({ editor: instance }) => {
        const storage = instance.storage.characterCount;
        const words = storage?.words?.() ?? 0;
        const characters = storage?.characters?.() ?? 0;
        const meta = buildMeta(
          instance.getHTML(),
          () => instance.getJSON(),
          () => instance.getText(),
          words,
          characters
        );
        lastEmittedHtmlRef.current = meta.html;

        if (onChangeRef.current) {
          switch (outputFormatRef.current) {
            case 'email-html':
              onChangeRef.current(meta.emailHtml, meta);
              break;
            case 'json':
              onChangeRef.current(meta.json, meta);
              break;
            case 'text':
              onChangeRef.current(meta.text, meta);
              break;
            default:
              onChangeRef.current(meta.html, meta);
              break;
          }
        }
      },
    });

    // Keep editable state synced when readOnly/disabled/viewMode change
    useEffect(() => {
      if (!editor) return;
      editor.setEditable(!readOnly && !disabled && viewMode === 'edit');
    }, [editor, readOnly, disabled, viewMode]);

    // Sync controlled `value` prop safely without clobbering cursor during local typing
    useEffect(() => {
      if (!editor || value === undefined) return;
      const sanitizedIncoming = sanitizeHtml(value, sanitizeOptsRef.current);
      if (sanitizedIncoming === lastEmittedHtmlRef.current) return;
      const currentSanitized = sanitizeHtml(editor.getHTML(), sanitizeOptsRef.current);
      if (sanitizedIncoming !== currentSanitized) {
        lastEmittedHtmlRef.current = sanitizedIncoming;
        editor.commands.setContent(sanitizedIncoming, { emitUpdate: false });
      }
    }, [editor, value]);

    // Close open toolbar popover when clicking outside the anchor
    useEffect(() => {
      if (!activePopover) return;
      const handlePointerDown = (event: MouseEvent) => {
        const target = event.target as HTMLElement | null;
        if (!target) return;
        if (!target.closest('.rte-tool-anchor')) {
          setActivePopover(null);
        }
      };
      document.addEventListener('mousedown', handlePointerDown);
      return () => document.removeEventListener('mousedown', handlePointerDown);
    }, [activePopover]);

    // Escape exits fullscreen mode when no popover or modal is open
    useEffect(() => {
      if (!isFullscreen) return;
      const handleKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && !activePopover && !shortcutsOpen) {
          setIsFullscreen(false);
        }
      };
      window.addEventListener('keydown', handleKey);
      return () => window.removeEventListener('keydown', handleKey);
    }, [isFullscreen, activePopover, shortcutsOpen]);

    // Expose imperative ref API for host applications
    useImperativeHandle(
      ref,
      () => ({
        getHTML: () =>
          editor ? sanitizeHtml(editor.getHTML(), sanitizeOptsRef.current) : '',
        getEmailHTML: (customEmailOpts?: EmailHtmlOptions) =>
          editor
            ? toEmailHtml(
                editor.getHTML(),
                { ...emailOptsRef.current, ...customEmailOpts },
                sanitizeOptsRef.current
              )
            : '',
        getJSON: () => (editor ? editor.getJSON() : { type: 'doc', content: [] }),
        getText: () => (editor ? editor.getText() : ''),
        getWords: () => editor?.storage.characterCount?.words?.() ?? 0,
        getCharacters: () => editor?.storage.characterCount?.characters?.() ?? 0,
        setContent: (html: string, emitUpdate = false) => {
          if (!editor) return;
          const safe = sanitizeHtml(html, sanitizeOptsRef.current);
          lastEmittedHtmlRef.current = safe;
          editor.commands.setContent(safe, { emitUpdate });
        },
        clear: () => {
          if (!editor) return;
          lastEmittedHtmlRef.current = '';
          editor.commands.clearContent(true);
        },
        focus: () => editor?.commands.focus(),
        undo: () => {
          editor?.chain().focus().undo().run();
        },
        redo: () => {
          editor?.chain().focus().redo().run();
        },
        insertLink: (url: string, text?: string, openInNewTab = true) => {
          if (!editor) return false;
          const safe = sanitizeLinkUrl(url);
          if (!safe) return false;
          const attrs = {
            href: safe,
            target: openInNewTab ? '_blank' : null,
            rel: openInNewTab ? 'noopener noreferrer nofollow' : null,
          };
          if (text) {
            return editor
              .chain()
              .focus()
              .insertContent({ type: 'text', text, marks: [{ type: 'link', attrs }] })
              .run();
          }
          return editor.chain().focus().extendMarkRange('link').setLink(attrs).run();
        },
        insertImage: (src: string, alt?: string, imgWidth?: string) => {
          if (!editor) return false;
          const safe = sanitizeMediaUrl(src, {
            allowDataImages: sanitizeOptsRef.current?.allowDataImages,
          });
          if (!safe) return false;
          return editor
            .chain()
            .focus()
            .setImage({
              src: safe,
              alt,
              ...(imgWidth ? { width: imgWidth as unknown as number } : {}),
            })
            .run();
        },
        insertFile: (attrs) => {
          if (!editor) return false;
          return editor.chain().focus().insertFileAttachment(attrs).run();
        },
        insertTable: (rows = 3, cols = 3, withHeaderRow = true) => {
          if (!editor) return false;
          return editor.chain().focus().insertTable({ rows, cols, withHeaderRow }).run();
        },
        insertEmoticon: (emoji: string) => {
          if (!editor) return false;
          return editor.chain().focus().insertContent(emoji).run();
        },
        getEditor: () => editor,
      }),
      [editor]
    );

    const themeStyle = useMemo(
      () => buildThemeStyle(resolvedTheme, themeOverrides, { width, height, minHeight, maxHeight }),
      [resolvedTheme, themeOverrides, width, height, minHeight, maxHeight]
    );

    const words = editor?.storage.characterCount?.words?.() ?? 0;
    const characters = editor?.storage.characterCount?.characters?.() ?? 0;

    const currentSanitizedHtml =
      editor && (viewMode === 'html' || viewMode === 'email-html')
        ? sanitizeHtml(editor.getHTML(), sanitizeOptions)
        : '';

    const sourceOutput =
      viewMode === 'email-html'
        ? toEmailHtml(currentSanitizedHtml, emailHtmlOptions, sanitizeOptions)
        : currentSanitizedHtml;

    const handleCopySource = async () => {
      try {
        await navigator.clipboard.writeText(sourceOutput);
        setCopiedCode(true);
        window.setTimeout(() => setCopiedCode(false), 1800);
      } catch {
        onError?.(new Error('Clipboard copy is not available in this browser context.'));
      }
    };

    const toolbarCtx: ToolbarContext | null = editor
      ? {
          editor,
          disabled,
          readOnly,
          variant: 'compact',
          minFontSize,
          maxFontSize,
          activePopover,
          setActivePopover,
          viewMode,
          setViewMode: (mode) => {
            setViewMode(mode);
            setActivePopover(null);
          },
          isFullscreen,
          toggleFullscreen: () => setIsFullscreen((v) => !v),
          showStatusBar: statusBarVisible,
          toggleStatusBar: () => setStatusBarVisible((v) => !v),
          openShortcuts: () => setShortcutsOpen(true),
          onImageUpload,
          onFileUpload,
          sanitizeOptions,
          onError,
          customToolsMap,
        }
      : null;

    const rootClasses = [
      'rte-root',
      `rte-theme-${resolvedTheme}`,
      isFullscreen ? 'is-fullscreen' : '',
      disabled ? 'is-disabled' : '',
      readOnly ? 'is-readonly' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div
        ref={rootRef}
        className={rootClasses}
        style={themeStyle}
        data-theme={resolvedTheme}
        data-layout={resolvedLayout}
      >
        {toolbarCtx &&
          (resolvedLayout === 'ribbon' ? (
            <RibbonToolbar tabs={ribbonTabs} defaultTab={defaultTab} ctx={toolbarCtx} />
          ) : (
            <FlatToolbar items={toolbar ?? DEFAULT_FLAT_TOOLBAR} ctx={toolbarCtx} />
          ))}

        <div className={`rte-body ${viewMode === 'preview' ? 'is-preview' : ''}`}>
          {viewMode === 'html' || viewMode === 'email-html' ? (
            <div className="rte-source-view">
              <div className="rte-source-header">
                <span>
                  {viewMode === 'email-html'
                    ? 'Email-safe sanitized HTML (inline styles)'
                    : 'Sanitized semantic HTML output'}
                </span>
                <button
                  type="button"
                  className="rte-btn rte-btn-ghost rte-btn-xs"
                  onClick={() => void handleCopySource()}
                >
                  {copiedCode ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="rte-source-pre">
                <code>{sourceOutput || '<!-- Empty document -->'}</code>
              </pre>
            </div>
          ) : (
            <div
              className="rte-canvas"
              onClick={(e) => {
                if (e.target === e.currentTarget && editor && !readOnly && !disabled) {
                  editor.commands.focus('end');
                }
              }}
            >
              <EditorContent editor={editor} />
            </div>
          )}
        </div>

        {statusBarVisible && (
          <StatusBar
            words={words}
            characters={characters}
            maxLength={maxLength}
            viewMode={viewMode}
            onOpenShortcuts={() => setShortcutsOpen(true)}
          />
        )}

        <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      </div>
    );
  }
);
