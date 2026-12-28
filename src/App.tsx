import { useMemo, useRef, useState } from 'react';
import {
  CalendarClock,
  Check,
  Code2,
  Copy,
  Mail,
  Palette,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  RichTextEditor,
  toEmailHtml,
  type BuiltinThemeName,
  type CustomToolDefinition,
  type EditorChangeMeta,
  type EditorThemeTokens,
  type FileUploadHandler,
  type ImageUploadHandler,
  type RichTextEditorRef,
  type ToolbarItem,
  type ToolbarLayout,
} from './lib';
import './App.css';

const SAMPLE_HTML = `
<p data-preset="title" class="rte-preset-title">Branch opening plan</p>
<p data-preset="subtitle" class="rte-preset-subtitle">What we need before the first day</p>
<ul>
  <li>Print member QR standees</li>
  <li>Train cashiers on point redemption</li>
</ul>
<hr />
<p>Grand opening is almost here 🎉</p>
`.trim();

const SELECTABLE_TOOLS: Array<{ id: ToolbarItem; label: string }> = [
  { id: 'undo', label: 'Undo' },
  { id: 'redo', label: 'Redo' },
  { id: 'preset', label: 'Text presets' },
  { id: 'fontSize', label: 'Font size' },
  { id: 'bold', label: 'Bold' },
  { id: 'italic', label: 'Italic' },
  { id: 'underline', label: 'Underline' },
  { id: 'strike', label: 'Strike' },
  { id: 'textColor', label: 'Text color' },
  { id: 'highlight', label: 'Highlight' },
  { id: 'alignLeft', label: 'Align left' },
  { id: 'alignCenter', label: 'Center' },
  { id: 'alignRight', label: 'Align right' },
  { id: 'alignJustify', label: 'Justify' },
  { id: 'bulletList', label: 'Bullets' },
  { id: 'orderedList', label: 'Numbers' },
  { id: 'blockquote', label: 'Quote' },
  { id: 'horizontalRule', label: 'Divider' },
  { id: 'link', label: 'Link' },
  { id: 'image', label: 'Image' },
  { id: 'file', label: 'File' },
  { id: 'table', label: 'Table' },
  { id: 'emoticon', label: 'Emoticon' },
  { id: 'insertDate', label: 'Custom: Date' },
];

const DEFAULT_SELECTED_TOOLS = SELECTABLE_TOOLS.map((t) => t.id);

const THEME_OPTIONS: Array<{ id: BuiltinThemeName; label: string; swatch: string }> = [
  { id: 'emerald-light', label: 'Emerald', swatch: '#1b6b46' },
  { id: 'ocean-light', label: 'Ocean', swatch: '#0f4c81' },
  { id: 'neutral-light', label: 'Neutral', swatch: '#18181b' },
  { id: 'slate-dark', label: 'Slate Dark', swatch: '#0f172a' },
];

function createMockImageUpload(): ImageUploadHandler {
  return async (file) => {
    await new Promise((r) => setTimeout(r, 450));
    const url = URL.createObjectURL(file);
    return {
      url,
      alt: file.name.replace(/\.[^.]+$/, ''),
    };
  };
}

function createMockFileUpload(): FileUploadHandler {
  return async (file) => {
    await new Promise((r) => setTimeout(r, 450));
    const url = URL.createObjectURL(file);
    return {
      url,
      name: file.name,
      size: file.size,
      mimeType: file.type,
    };
  };
}

function App() {
  const editorRef = useRef<RichTextEditorRef>(null);

  const [layout, setLayout] = useState<ToolbarLayout>('ribbon');
  const [theme, setTheme] = useState<BuiltinThemeName>('emerald-light');
  const [overrides, setOverrides] = useState<EditorThemeTokens>({});
  const [radiusPx, setRadiusPx] = useState(10);
  const [minHeightPx, setMinHeightPx] = useState(320);
  const [widthSetting, setWidthSetting] = useState<'100%' | '760px' | '560px'>('100%');
  const [selectedTools, setSelectedTools] = useState<ToolbarItem[]>(DEFAULT_SELECTED_TOOLS);
  const [enableUploadCallbacks, setEnableUploadCallbacks] = useState(true);
  const [readOnly, setReadOnly] = useState(false);
  const [showStatusBar, setShowStatusBar] = useState(true);
  const [inspectorTab, setInspectorTab] = useState<'email-preview' | 'html' | 'email-html' | 'jsx'>(
    'email-preview'
  );
  const [copied, setCopied] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);

  const [meta, setMeta] = useState<Pick<EditorChangeMeta, 'html' | 'emailHtml' | 'words' | 'characters'>>({
    html: SAMPLE_HTML,
    emailHtml: toEmailHtml(SAMPLE_HTML),
    words: 24,
    characters: 130,
  });

  const isDarkTheme = theme === 'slate-dark';

  const customTools = useMemo<CustomToolDefinition[]>(
    () => [
      {
        id: 'insertDate',
        label: 'Date',
        tooltip: 'Insert current date stamp (custom tool)',
        icon: <CalendarClock size={15} />,
        onExecute: (editor) => {
          const formatted = new Date().toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          });
          editor.chain().focus().insertContent(`<strong>${formatted}</strong> `).run();
        },
      },
    ],
    []
  );

  const activeOverrides = useMemo<EditorThemeTokens>(
    () => ({
      ...overrides,
      radius: `${radiusPx}px`,
    }),
    [overrides, radiusPx]
  );

  const mockImageUpload = useMemo(
    () => (enableUploadCallbacks ? createMockImageUpload() : undefined),
    [enableUploadCallbacks]
  );
  const mockFileUpload = useMemo(
    () => (enableUploadCallbacks ? createMockFileUpload() : undefined),
    [enableUploadCallbacks]
  );

  const generatedJsx = useMemo(() => {
    const lines = [`<RichTextEditor`];
    lines.push(`  theme="${theme}"`);
    if (layout === 'flat') {
      lines.push(`  layout="flat"`);
      lines.push(`  toolbar={[${selectedTools.map((t) => `'${t}'`).join(', ')}]}`);
    }
    if (widthSetting !== '100%') lines.push(`  width="${widthSetting}"`);
    if (minHeightPx !== 320) lines.push(`  minHeight={${minHeightPx}}`);
    if (readOnly) lines.push(`  readOnly`);
    if (!showStatusBar) lines.push(`  showStatusBar={false}`);
    if (Object.keys(overrides).length > 0 || radiusPx !== 10) {
      const merged = { ...overrides, ...(radiusPx !== 10 ? { radius: `${radiusPx}px` } : {}) };
      lines.push(`  themeOverrides={${JSON.stringify(merged, null, 2).replace(/\n/g, '\n  ')}}`);
    }
    if (enableUploadCallbacks) {
      lines.push(`  onImageUpload={uploadImageToStorage}`);
      lines.push(`  onFileUpload={uploadFileToStorage}`);
    }
    lines.push(`  onChange={(html, meta) => {`);
    lines.push(`    saveAnnouncement(meta.html);`);
    lines.push(`    sendEmailCampaign(meta.emailHtml);`);
    lines.push(`  }}`);
    lines.push(`/>`);
    return lines.join('\n');
  }, [theme, layout, selectedTools, widthSetting, minHeightPx, readOnly, showStatusBar, overrides, radiusPx, enableUploadCallbacks]);

  const toggleTool = (id: ToolbarItem) => {
    setSelectedTools((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetCustomization = () => {
    setLayout('ribbon');
    setTheme('emerald-light');
    setOverrides({});
    setRadiusPx(10);
    setMinHeightPx(320);
    setWidthSetting('100%');
    setSelectedTools(DEFAULT_SELECTED_TOOLS);
    setEnableUploadCallbacks(true);
    setReadOnly(false);
    setShowStatusBar(true);
    setLastError(null);
    editorRef.current?.setContent(SAMPLE_HTML, true);
  };

  const copyInspectorText = async () => {
    const text =
      inspectorTab === 'html'
        ? meta.html
        : inspectorTab === 'email-html'
          ? meta.emailHtml
          : generatedJsx;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className={`demo-shell ${isDarkTheme ? 'is-dark' : ''}`}>
      <header className="demo-header">
        <div className="demo-brand">
          <div className="demo-logo" aria-hidden="true">
            A2
          </div>
          <div>
            <h1>Rich Text Editor Playground</h1>
            <p>
              Publishable Tiptap v3 npm package · Ribbon Tabs + Configurable Flat Toolbar ·
              DOMPurify XSS Protection
            </p>
          </div>
        </div>
        <div className="demo-header-badges">
          <span className="demo-badge">
            <ShieldCheck size={14} /> Sanitized
          </span>
          <span className="demo-badge">
            <Mail size={14} /> Email-safe HTML
          </span>
          <button type="button" className="demo-reset-btn" onClick={resetCustomization}>
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
      </header>

      <div className="demo-layout">
        <main className="demo-main">
          {lastError && (
            <div className="demo-error-banner" role="alert">
              <span>{lastError}</span>
              <button type="button" onClick={() => setLastError(null)}>
                Dismiss
              </button>
            </div>
          )}

          <div className="demo-stage">
            <RichTextEditor
              ref={editorRef}
              defaultValue={SAMPLE_HTML}
              layout={layout}
              toolbar={layout === 'flat' ? selectedTools : undefined}
              customTools={customTools}
              theme={theme}
              themeOverrides={activeOverrides}
              width={widthSetting}
              minHeight={minHeightPx}
              readOnly={readOnly}
              showStatusBar={showStatusBar}
              onImageUpload={mockImageUpload}
              onFileUpload={mockFileUpload}
              onError={(err) => setLastError(err.message)}
              onChange={(_value, nextMeta) => {
                setMeta({
                  html: nextMeta.html,
                  emailHtml: nextMeta.emailHtml,
                  words: nextMeta.words,
                  characters: nextMeta.characters,
                });
              }}
            />
          </div>

          <section className="demo-inspector">
            <div className="demo-inspector-bar">
              <div className="demo-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={inspectorTab === 'email-preview'}
                  className={inspectorTab === 'email-preview' ? 'is-active' : ''}
                  onClick={() => setInspectorTab('email-preview')}
                >
                  <Mail size={14} /> Email Preview
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={inspectorTab === 'html'}
                  className={inspectorTab === 'html' ? 'is-active' : ''}
                  onClick={() => setInspectorTab('html')}
                >
                  <Code2 size={14} /> Sanitized HTML
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={inspectorTab === 'email-html'}
                  className={inspectorTab === 'email-html' ? 'is-active' : ''}
                  onClick={() => setInspectorTab('email-html')}
                >
                  <Mail size={14} /> Email HTML Code
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={inspectorTab === 'jsx'}
                  className={inspectorTab === 'jsx' ? 'is-active' : ''}
                  onClick={() => setInspectorTab('jsx')}
                >
                  <SlidersHorizontal size={14} /> React Snippet
                </button>
              </div>
              {inspectorTab !== 'email-preview' && (
                <button type="button" className="demo-copy-btn" onClick={() => void copyInspectorText()}>
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>

            {inspectorTab === 'email-preview' ? (
              <iframe
                title="Sandboxed email client preview"
                className="demo-email-frame"
                sandbox=""
                srcDoc={`<!doctype html><html><body style="margin:0;padding:0;background:#f4f6f8;">${meta.emailHtml}</body></html>`}
              />
            ) : (
              <pre className="demo-code">
                <code>
                  {inspectorTab === 'html'
                    ? meta.html
                    : inspectorTab === 'email-html'
                      ? meta.emailHtml
                      : generatedJsx}
                </code>
              </pre>
            )}
          </section>
        </main>

        <aside className="demo-sidebar" aria-label="Editor customization controls">
          <div className="demo-panel-section">
            <h3>
              <SlidersHorizontal size={15} /> Layout & Mode
            </h3>
            <div className="demo-toggle-row">
              <button
                type="button"
                className={layout === 'ribbon' ? 'is-active' : ''}
                onClick={() => setLayout('ribbon')}
              >
                Ribbon Tabs
              </button>
              <button
                type="button"
                className={layout === 'flat' ? 'is-active' : ''}
                onClick={() => setLayout('flat')}
              >
                Flat Toolbar
              </button>
            </div>
            <div className="demo-checks">
              <label>
                <input
                  type="checkbox"
                  checked={enableUploadCallbacks}
                  onChange={(e) => setEnableUploadCallbacks(e.target.checked)}
                />
                <span>Mock upload callbacks (off = URL only)</span>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={showStatusBar}
                  onChange={(e) => setShowStatusBar(e.target.checked)}
                />
                <span>Show status bar</span>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={readOnly}
                  onChange={(e) => setReadOnly(e.target.checked)}
                />
                <span>Read-only preview</span>
              </label>
            </div>
          </div>

          <div className="demo-panel-section">
            <h3>
              <Palette size={15} /> Theme & Colors
            </h3>
            <div className="demo-theme-grid">
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={theme === opt.id ? 'is-active' : ''}
                  onClick={() => {
                    setTheme(opt.id);
                    setOverrides({});
                  }}
                >
                  <span className="demo-theme-dot" style={{ backgroundColor: opt.swatch }} />
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="demo-color-inputs">
              <label>
                <span>Header / Ribbon</span>
                <input
                  type="color"
                  value={overrides.ribbonBg ?? (isDarkTheme ? '#0b1220' : '#1b6b46')}
                  onChange={(e) => setOverrides((p) => ({ ...p, ribbonBg: e.target.value }))}
                />
              </label>
              <label>
                <span>Toolbar bg</span>
                <input
                  type="color"
                  value={overrides.toolbarBg ?? (isDarkTheme ? '#162033' : '#ffffff')}
                  onChange={(e) => setOverrides((p) => ({ ...p, toolbarBg: e.target.value }))}
                />
              </label>
              <label>
                <span>Icon color</span>
                <input
                  type="color"
                  value={overrides.iconColor ?? (isDarkTheme ? '#cbd5e1' : '#374151')}
                  onChange={(e) => setOverrides((p) => ({ ...p, iconColor: e.target.value }))}
                />
              </label>
              <label>
                <span>Accent</span>
                <input
                  type="color"
                  value={overrides.accent ?? (isDarkTheme ? '#10b981' : '#1b6b46')}
                  onChange={(e) => setOverrides((p) => ({ ...p, accent: e.target.value }))}
                />
              </label>
              <label>
                <span>Editor bg</span>
                <input
                  type="color"
                  value={overrides.editorBg ?? (isDarkTheme ? '#0f172a' : '#ffffff')}
                  onChange={(e) => setOverrides((p) => ({ ...p, editorBg: e.target.value }))}
                />
              </label>
            </div>

            <div className="demo-slider">
              <div>
                <span>Corner radius</span>
                <strong>{radiusPx}px</strong>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                value={radiusPx}
                onChange={(e) => setRadiusPx(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="demo-panel-section">
            <h3>Dimensions</h3>
            <div className="demo-toggle-row">
              {(['100%', '760px', '560px'] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  className={widthSetting === w ? 'is-active' : ''}
                  onClick={() => setWidthSetting(w)}
                >
                  {w}
                </button>
              ))}
            </div>
            <div className="demo-slider">
              <div>
                <span>Min height</span>
                <strong>{minHeightPx}px</strong>
              </div>
              <input
                type="range"
                min={200}
                max={540}
                step={20}
                value={minHeightPx}
                onChange={(e) => setMinHeightPx(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="demo-panel-section">
            <h3>
              Flat Toolbar Tools
              {layout !== 'flat' && <small>Switch to Flat Toolbar</small>}
            </h3>
            <div className="demo-tool-chips">
              {SELECTABLE_TOOLS.map((tool) => {
                const active = selectedTools.includes(tool.id);
                return (
                  <button
                    key={tool.id}
                    type="button"
                    className={`demo-chip ${active ? 'is-active' : ''}`}
                    onClick={() => {
                      if (layout !== 'flat') setLayout('flat');
                      toggleTool(tool.id);
                    }}
                  >
                    {tool.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="demo-panel-section demo-stats">
            <div>
              <span>Words</span>
              <strong>{meta.words}</strong>
            </div>
            <div>
              <span>Characters</span>
              <strong>{meta.characters}</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default App;
