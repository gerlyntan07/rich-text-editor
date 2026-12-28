import { useState, type ReactNode } from 'react';
import type { Editor } from '@tiptap/core';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Baseline,
  BetweenHorizontalEnd,
  BetweenHorizontalStart,
  BetweenVerticalEnd,
  BetweenVerticalStart,
  Bold,
  ChevronDown,
  Code,
  Code2,
  Eye,
  FileCode2,
  Highlighter,
  Image as ImageIcon,
  Italic,
  Keyboard,
  Link2,
  List,
  ListOrdered,
  Mail,
  Maximize2,
  Minimize2,
  Minus,
  PanelBottom,
  Paperclip,
  Plus,
  Quote,
  Redo2,
  RemoveFormatting,
  Smile,
  Strikethrough,
  Table as TableIcon,
  TableCellsMerge,
  TableCellsSplit,
  TableProperties,
  Trash2,
  Underline,
  Undo2,
} from 'lucide-react';
import {
  FONT_SIZE_PRESETS,
  HIGHLIGHT_SWATCHES,
  TEXT_COLOR_SWATCHES,
  TEXT_PRESETS,
} from '../data/presets';
import { getActiveTextPreset } from '../extensions/textPreset';
import type {
  CustomToolDefinition,
  EditorViewMode,
  FileUploadHandler,
  ImageUploadHandler,
  SanitizeOptions,
  ToolbarItem,
} from '../types';
import { EmoticonPopover } from './popovers/EmoticonPopover';
import { FilePopover } from './popovers/FilePopover';
import { ImagePopover } from './popovers/ImagePopover';
import { LinkPopover } from './popovers/LinkPopover';
import { TablePopover } from './popovers/TablePopover';

export type ActivePopoverId =
  | 'preset'
  | 'textColor'
  | 'highlight'
  | 'link'
  | 'image'
  | 'file'
  | 'table'
  | 'emoticon'
  | null;

export interface ToolbarContext {
  editor: Editor;
  disabled?: boolean;
  readOnly?: boolean;
  variant: 'compact' | 'large' | 'labeled';
  minFontSize: number;
  maxFontSize: number;
  activePopover: ActivePopoverId;
  setActivePopover: (id: ActivePopoverId) => void;
  viewMode: EditorViewMode;
  setViewMode: (mode: EditorViewMode) => void;
  isFullscreen: boolean;
  toggleFullscreen: () => void;
  showStatusBar: boolean;
  toggleStatusBar: () => void;
  openShortcuts: () => void;
  onImageUpload?: ImageUploadHandler;
  onFileUpload?: FileUploadHandler;
  sanitizeOptions?: SanitizeOptions;
  onError?: (error: Error) => void;
  customToolsMap: Map<string, CustomToolDefinition>;
}

function getCurrentFontSize(editor: Editor): number {
  const raw = editor.getAttributes('textStyle')?.fontSize as string | undefined;
  if (raw) {
    const parsed = parseFloat(raw);
    if (Number.isFinite(parsed) && parsed > 0) return Math.round(parsed);
  }
  const preset = getActiveTextPreset(editor);
  const match = TEXT_PRESETS.find((p) => p.id === preset);
  return match?.sampleSizePx ?? 15;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function FontSizeControl({ ctx }: { ctx: ToolbarContext }) {
  const { editor, disabled, readOnly, minFontSize, maxFontSize } = ctx;
  const current = getCurrentFontSize(editor);
  // `null` means follow the active editor selection size; string means user is actively typing.
  const [draft, setDraft] = useState<string | null>(null);

  const displayedValue = draft ?? String(current);

  const applySize = (size: number) => {
    const safe = clamp(size, minFontSize, maxFontSize);
    editor.chain().focus().setFontSize(`${safe}px`).run();
    setDraft(null);
  };

  const isDisabled = disabled || readOnly;

  return (
    <div className="rte-fontsize-stepper" aria-label="Font size controls">
      <button
        type="button"
        className="rte-step-btn"
        title="Decrease font size"
        aria-label="Decrease font size"
        disabled={isDisabled || current <= minFontSize}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => applySize(current - 1)}
      >
        <Minus size={13} aria-hidden="true" />
      </button>
      <input
        type="number"
        className="rte-fontsize-input"
        aria-label="Font size in pixels"
        min={minFontSize}
        max={maxFontSize}
        value={displayedValue}
        disabled={isDisabled}
        list="rte-font-size-options"
        onFocus={() => setDraft(String(current))}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          if (draft !== null) {
            const parsed = Number(draft);
            if (Number.isFinite(parsed) && parsed > 0) {
              applySize(parsed);
              return;
            }
          }
          setDraft(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (draft !== null) {
              const parsed = Number(draft);
              if (Number.isFinite(parsed) && parsed > 0) {
                applySize(parsed);
              }
            }
            (e.target as HTMLInputElement).blur();
          } else if (e.key === 'Escape') {
            setDraft(null);
            (e.target as HTMLInputElement).blur();
          }
        }}
      />
      <datalist id="rte-font-size-options">
        {FONT_SIZE_PRESETS.filter((s) => s >= minFontSize && s <= maxFontSize).map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <button
        type="button"
        className="rte-step-btn"
        title="Increase font size"
        aria-label="Increase font size"
        disabled={isDisabled || current >= maxFontSize}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => applySize(current + 1)}
      >
        <Plus size={13} aria-hidden="true" />
      </button>
    </div>
  );
}

interface ActionButtonProps {
  label: string;
  title?: string;
  icon: ReactNode;
  active?: boolean;
  disabled?: boolean;
  danger?: boolean;
  variant: 'compact' | 'large' | 'labeled';
  onClick: () => void;
  ariaExpanded?: boolean;
  ariaHaspopup?: 'dialog' | 'menu' | 'true';
}

function ActionButton({
  label,
  title,
  icon,
  active,
  disabled,
  danger,
  variant,
  onClick,
  ariaExpanded,
  ariaHaspopup,
}: ActionButtonProps) {
  const cls = [
    'rte-tool-btn',
    variant === 'large' ? 'is-large' : variant === 'labeled' ? 'is-labeled' : 'is-compact',
    active ? 'is-active' : '',
    danger ? 'is-danger' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={cls}
      title={title ?? label}
      aria-label={label}
      aria-pressed={ariaHaspopup ? undefined : active}
      aria-expanded={ariaExpanded}
      aria-haspopup={ariaHaspopup}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      <span className="rte-tool-icon" aria-hidden="true">
        {icon}
      </span>
      {(variant === 'large' || variant === 'labeled') && (
        <span className="rte-tool-label">{label}</span>
      )}
    </button>
  );
}

function ColorSwatchPopover({
  title,
  swatches,
  currentColor,
  onSelect,
  onReset,
  onClose,
}: {
  title: string;
  swatches: string[];
  currentColor?: string;
  onSelect: (color: string) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  return (
    <div
      className="rte-popover rte-popover-color"
      role="dialog"
      aria-label={title}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <div className="rte-popover-title">{title}</div>
      <div className="rte-swatch-grid">
        {swatches.map((hex) => (
          <button
            key={hex}
            type="button"
            className={`rte-swatch ${currentColor?.toLowerCase() === hex.toLowerCase() ? 'is-active' : ''}`}
            style={{ backgroundColor: hex }}
            title={hex}
            aria-label={`Set color ${hex}`}
            onClick={() => {
              onSelect(hex);
              onClose();
            }}
          />
        ))}
      </div>
      <div className="rte-color-footer">
        <label className="rte-color-custom">
          <span>Custom</span>
          <input
            type="color"
            value={currentColor && /^#[0-9a-f]{6}$/i.test(currentColor) ? currentColor : '#1b6b46'}
            onChange={(e) => onSelect(e.target.value)}
            aria-label={`Custom ${title}`}
          />
        </label>
        <button
          type="button"
          className="rte-btn rte-btn-ghost rte-btn-xs"
          onClick={() => {
            onReset();
            onClose();
          }}
        >
          Reset
        </button>
      </div>
    </div>
  );
}

export interface ToolbarItemViewProps {
  item: ToolbarItem;
  ctx: ToolbarContext;
}

export function ToolbarItemView({ item, ctx }: ToolbarItemViewProps) {
  return <>{renderItem(item, ctx)}</>;
}

function renderItem(item: ToolbarItem, ctx: ToolbarContext): ReactNode {
  const { editor, activePopover, setActivePopover } = ctx;
  const editBlocked = Boolean(ctx.disabled || ctx.readOnly || ctx.viewMode !== 'edit');
  const isViewToggleDisabled = Boolean(ctx.disabled);

  if (item === 'separator') {
    return <span className="rte-flat-separator" aria-hidden="true" />;
  }

  // Check custom registered tools first so devs can add or override buttons cleanly
  const custom = ctx.customToolsMap.get(item);
  if (custom) {
    return (
      <ActionButton
        label={custom.label}
        title={custom.tooltip ?? (custom.shortcut ? `${custom.label} (${custom.shortcut})` : custom.label)}
        icon={custom.icon}
        active={custom.isActive?.(editor) ?? false}
        disabled={editBlocked || (custom.isDisabled?.(editor) ?? false)}
        variant={ctx.variant}
        onClick={() => custom.onExecute(editor)}
      />
    );
  }

  const togglePopover = (id: ActivePopoverId) => {
    setActivePopover(activePopover === id ? null : id);
  };

  switch (item) {
    case 'undo':
      return (
        <ActionButton
          label="Undo"
          title="Undo (Ctrl+Z)"
          icon={<Undo2 size={15} />}
          disabled={editBlocked || !editor.can().undo()}
          variant={ctx.variant}
          onClick={() => editor.chain().focus().undo().run()}
        />
      );
    case 'redo':
      return (
        <ActionButton
          label="Redo"
          title="Redo (Ctrl+Shift+Z)"
          icon={<Redo2 size={15} />}
          disabled={editBlocked || !editor.can().redo()}
          variant={ctx.variant}
          onClick={() => editor.chain().focus().redo().run()}
        />
      );
    case 'preset': {
      const activePresetId = getActiveTextPreset(editor);
      const activePreset = TEXT_PRESETS.find((p) => p.id === activePresetId) ?? TEXT_PRESETS[0];
      const isOpen = activePopover === 'preset';
      return (
        <div className="rte-tool-anchor">
          <button
            type="button"
            className={`rte-preset-trigger ${isOpen ? 'is-open' : ''}`}
            disabled={editBlocked}
            aria-haspopup="menu"
            aria-expanded={isOpen}
            aria-label={`Text style: ${activePreset.label}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => togglePopover('preset')}
          >
            <span className="rte-preset-current">{activePreset.label}</span>
            <ChevronDown size={14} aria-hidden="true" />
          </button>
          {isOpen && (
            <div className="rte-popover rte-popover-menu" role="menu" aria-label="Text presets">
              {TEXT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  role="menuitem"
                  className={`rte-menu-item ${preset.id === activePresetId ? 'is-active' : ''}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    editor.chain().focus().setTextPreset(preset.id).run();
                    setActivePopover(null);
                  }}
                >
                  <span className="rte-menu-tag">{preset.tagLabel}</span>
                  <span
                    className="rte-menu-sample"
                    style={{
                      fontSize: `${Math.min(preset.sampleSizePx, 20)}px`,
                      fontWeight: preset.id === 'title' || preset.id.startsWith('h') ? 700 : 400,
                    }}
                  >
                    {preset.label}
                  </span>
                  {preset.shortcut && <span className="rte-menu-shortcut">{preset.shortcut}</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      );
    }
    case 'fontSize':
      return <FontSizeControl ctx={{ ...ctx, disabled: editBlocked }} />;
    case 'bold':
      return (
        <ActionButton
          label="Bold"
          title="Bold (Ctrl+B)"
          icon={<Bold size={15} strokeWidth={2.4} />}
          active={editor.isActive('bold')}
          disabled={editBlocked}
          variant={ctx.variant}
          onClick={() => editor.chain().focus().toggleBold().run()}
        />
      );
    case 'italic':
      return (
        <ActionButton
          label="Italic"
          title="Italic (Ctrl+I)"
          icon={<Italic size={15} />}
          active={editor.isActive('italic')}
          disabled={editBlocked}
          variant={ctx.variant}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        />
      );
    case 'underline':
      return (
        <ActionButton
          label="Underline"
          title="Underline (Ctrl+U)"
          icon={<Underline size={15} />}
          active={editor.isActive('underline')}
          disabled={editBlocked}
          variant={ctx.variant}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        />
      );
    case 'strike':
      return (
        <ActionButton
          label="Strikethrough"
          title="Strikethrough (Ctrl+Shift+S)"
          icon={<Strikethrough size={15} />}
          active={editor.isActive('strike')}
          disabled={editBlocked}
          variant={ctx.variant}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        />
      );
    case 'textColor': {
      const currentColor = editor.getAttributes('textStyle')?.color as string | undefined;
      const isOpen = activePopover === 'textColor';
      return (
        <div className="rte-tool-anchor">
          <button
            type="button"
            className={`rte-tool-btn is-compact ${isOpen ? 'is-active' : ''}`}
            title="Text color"
            aria-label="Text color"
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            disabled={editBlocked}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => togglePopover('textColor')}
          >
            <span className="rte-color-icon-wrap" aria-hidden="true">
              <Baseline size={15} />
              <span
                className="rte-color-bar"
                style={{ backgroundColor: currentColor || 'currentColor' }}
              />
            </span>
          </button>
          {isOpen && (
            <ColorSwatchPopover
              title="Text color"
              swatches={TEXT_COLOR_SWATCHES}
              currentColor={currentColor}
              onSelect={(hex) => editor.chain().focus().setColor(hex).run()}
              onReset={() => editor.chain().focus().unsetColor().run()}
              onClose={() => setActivePopover(null)}
            />
          )}
        </div>
      );
    }
    case 'highlight': {
      const currentBg = editor.getAttributes('textStyle')?.backgroundColor as string | undefined;
      const isOpen = activePopover === 'highlight';
      return (
        <div className="rte-tool-anchor">
          <button
            type="button"
            className={`rte-tool-btn is-compact ${isOpen ? 'is-active' : ''}`}
            title="Highlight color"
            aria-label="Highlight color"
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            disabled={editBlocked}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => togglePopover('highlight')}
          >
            <span className="rte-color-icon-wrap" aria-hidden="true">
              <Highlighter size={14} />
              <span
                className="rte-color-bar"
                style={{ backgroundColor: currentBg || '#fef08a' }}
              />
            </span>
          </button>
          {isOpen && (
            <ColorSwatchPopover
              title="Highlight"
              swatches={HIGHLIGHT_SWATCHES}
              currentColor={currentBg}
              onSelect={(hex) => editor.chain().focus().setBackgroundColor(hex).run()}
              onReset={() => editor.chain().focus().unsetBackgroundColor().run()}
              onClose={() => setActivePopover(null)}
            />
          )}
        </div>
      );
    }
    case 'clearFormatting':
      return (
        <ActionButton
          label="Clear formatting"
          icon={<RemoveFormatting size={15} />}
          disabled={editBlocked}
          variant={ctx.variant}
          onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
        />
      );
    case 'alignLeft':
      return (
        <ActionButton
          label="Align left"
          title="Align left (Ctrl+Shift+L)"
          icon={<AlignLeft size={15} />}
          active={editor.isActive({ textAlign: 'left' })}
          disabled={editBlocked}
          variant={ctx.variant}
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
        />
      );
    case 'alignCenter':
      return (
        <ActionButton
          label="Align center"
          title="Align center (Ctrl+Shift+E)"
          icon={<AlignCenter size={15} />}
          active={editor.isActive({ textAlign: 'center' })}
          disabled={editBlocked}
          variant={ctx.variant}
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
        />
      );
    case 'alignRight':
      return (
        <ActionButton
          label="Align right"
          title="Align right (Ctrl+Shift+R)"
          icon={<AlignRight size={15} />}
          active={editor.isActive({ textAlign: 'right' })}
          disabled={editBlocked}
          variant={ctx.variant}
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
        />
      );
    case 'alignJustify':
      return (
        <ActionButton
          label="Justify"
          title="Justify (Ctrl+Shift+J)"
          icon={<AlignJustify size={15} />}
          active={editor.isActive({ textAlign: 'justify' })}
          disabled={editBlocked}
          variant={ctx.variant}
          onClick={() => editor.chain().focus().setTextAlign('justify').run()}
        />
      );
    case 'bulletList':
      return (
        <ActionButton
          label="Bullets"
          title="Bullet list (Ctrl+Shift+8)"
          icon={<List size={15} />}
          active={editor.isActive('bulletList')}
          disabled={editBlocked}
          variant={ctx.variant}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        />
      );
    case 'orderedList':
      return (
        <ActionButton
          label="Numbers"
          title="Numbered list (Ctrl+Shift+7)"
          icon={<ListOrdered size={15} />}
          active={editor.isActive('orderedList')}
          disabled={editBlocked}
          variant={ctx.variant}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        />
      );
    case 'blockquote':
      return (
        <ActionButton
          label="Quote"
          title="Blockquote (Ctrl+Shift+B)"
          icon={<Quote size={15} />}
          active={editor.isActive('blockquote')}
          disabled={editBlocked}
          variant={ctx.variant}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        />
      );
    case 'horizontalRule':
      return (
        <ActionButton
          label="Divider"
          title="Horizontal line"
          icon={<Minus size={16} />}
          disabled={editBlocked}
          variant={ctx.variant}
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
        />
      );
    case 'code':
      return (
        <ActionButton
          label="Code"
          title="Inline code (Ctrl+E)"
          icon={<Code size={15} />}
          active={editor.isActive('code')}
          disabled={editBlocked}
          variant={ctx.variant}
          onClick={() => editor.chain().focus().toggleCode().run()}
        />
      );
    case 'codeBlock':
      return (
        <ActionButton
          label="Code block"
          icon={<Code2 size={16} />}
          active={editor.isActive('codeBlock')}
          disabled={editBlocked}
          variant={ctx.variant}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        />
      );
    case 'link': {
      const isOpen = activePopover === 'link';
      const linkAttrs = editor.getAttributes('link');
      const { from, to } = editor.state.selection;
      const selectedText = editor.state.doc.textBetween(from, to, ' ');
      return (
        <div className="rte-tool-anchor">
          <ActionButton
            label="Link"
            title="Insert / edit link (Ctrl+K)"
            icon={<Link2 size={ctx.variant === 'large' ? 19 : 15} />}
            active={editor.isActive('link') || isOpen}
            disabled={editBlocked}
            variant={ctx.variant}
            ariaExpanded={isOpen}
            ariaHaspopup="dialog"
            onClick={() => togglePopover('link')}
          />
          {isOpen && (
            <LinkPopover
              initialUrl={String(linkAttrs.href ?? '')}
              initialText={selectedText}
              initialOpenInNewTab={linkAttrs.target !== '_self'}
              hasExistingLink={editor.isActive('link')}
              onApply={(url, text, openInNewTab) => {
                const attrs = {
                  href: url,
                  target: openInNewTab ? '_blank' : null,
                  rel: openInNewTab ? 'noopener noreferrer nofollow' : null,
                };
                if (text && (from === to || text !== selectedText)) {
                  editor
                    .chain()
                    .focus()
                    .insertContent({
                      type: 'text',
                      text,
                      marks: [{ type: 'link', attrs }],
                    })
                    .run();
                } else {
                  editor.chain().focus().extendMarkRange('link').setLink(attrs).run();
                }
              }}
              onRemove={() => editor.chain().focus().extendMarkRange('link').unsetLink().run()}
              onClose={() => setActivePopover(null)}
            />
          )}
        </div>
      );
    }
    case 'image': {
      const isOpen = activePopover === 'image';
      return (
        <div className="rte-tool-anchor">
          <ActionButton
            label="Image"
            title="Insert image"
            icon={<ImageIcon size={ctx.variant === 'large' ? 19 : 15} />}
            active={isOpen}
            disabled={editBlocked}
            variant={ctx.variant}
            ariaExpanded={isOpen}
            ariaHaspopup="dialog"
            onClick={() => togglePopover('image')}
          />
          {isOpen && (
            <ImagePopover
              onImageUpload={ctx.onImageUpload}
              allowDataImages={ctx.sanitizeOptions?.allowDataImages}
              onInsert={(src, alt, width) => {
                editor
                  .chain()
                  .focus()
                  .setImage({ src, alt, ...(width ? { width: width as unknown as number } : {}) })
                  .run();
              }}
              onError={ctx.onError}
              onClose={() => setActivePopover(null)}
            />
          )}
        </div>
      );
    }
    case 'file': {
      const isOpen = activePopover === 'file';
      return (
        <div className="rte-tool-anchor">
          <ActionButton
            label="File"
            title="Attach file"
            icon={<Paperclip size={ctx.variant === 'large' ? 19 : 15} />}
            active={isOpen}
            disabled={editBlocked}
            variant={ctx.variant}
            ariaExpanded={isOpen}
            ariaHaspopup="dialog"
            onClick={() => togglePopover('file')}
          />
          {isOpen && (
            <FilePopover
              onFileUpload={ctx.onFileUpload}
              onInsert={(attrs) => {
                editor.chain().focus().insertFileAttachment(attrs).run();
              }}
              onError={ctx.onError}
              onClose={() => setActivePopover(null)}
            />
          )}
        </div>
      );
    }
    case 'table': {
      const isOpen = activePopover === 'table';
      return (
        <div className="rte-tool-anchor">
          <ActionButton
            label="Table"
            title="Insert or edit table"
            icon={<TableIcon size={ctx.variant === 'large' ? 19 : 15} />}
            active={editor.isActive('table') || isOpen}
            disabled={editBlocked}
            variant={ctx.variant}
            ariaExpanded={isOpen}
            ariaHaspopup="dialog"
            onClick={() => togglePopover('table')}
          />
          {isOpen && (
            <TablePopover
              editor={editor}
              onInsertTable={(rows, cols, withHeaderRow) => {
                editor.chain().focus().insertTable({ rows, cols, withHeaderRow }).run();
              }}
              onClose={() => setActivePopover(null)}
            />
          )}
        </div>
      );
    }
    case 'emoticon': {
      const isOpen = activePopover === 'emoticon';
      return (
        <div className="rte-tool-anchor rte-popover-align-right">
          <ActionButton
            label="Emoticon"
            title="Insert emoticon"
            icon={<Smile size={ctx.variant === 'large' ? 19 : 15} />}
            active={isOpen}
            disabled={editBlocked}
            variant={ctx.variant}
            ariaExpanded={isOpen}
            ariaHaspopup="dialog"
            onClick={() => togglePopover('emoticon')}
          />
          {isOpen && (
            <EmoticonPopover
              onSelect={(emoji) => editor.chain().focus().insertContent(emoji).run()}
              onClose={() => setActivePopover(null)}
            />
          )}
        </div>
      );
    }
    case 'tableAddRowBefore':
      return (
        <ActionButton
          label="Row above"
          icon={<BetweenHorizontalStart size={15} />}
          disabled={editBlocked || !editor.can().addRowBefore()}
          variant="labeled"
          onClick={() => editor.chain().focus().addRowBefore().run()}
        />
      );
    case 'tableAddRowAfter':
      return (
        <ActionButton
          label="Row below"
          icon={<BetweenHorizontalEnd size={15} />}
          disabled={editBlocked || !editor.can().addRowAfter()}
          variant="labeled"
          onClick={() => editor.chain().focus().addRowAfter().run()}
        />
      );
    case 'tableDeleteRow':
      return (
        <ActionButton
          label="Delete row"
          icon={<Trash2 size={15} />}
          danger
          disabled={editBlocked || !editor.can().deleteRow()}
          variant="labeled"
          onClick={() => editor.chain().focus().deleteRow().run()}
        />
      );
    case 'tableAddColBefore':
      return (
        <ActionButton
          label="Col left"
          icon={<BetweenVerticalStart size={15} />}
          disabled={editBlocked || !editor.can().addColumnBefore()}
          variant="labeled"
          onClick={() => editor.chain().focus().addColumnBefore().run()}
        />
      );
    case 'tableAddColAfter':
      return (
        <ActionButton
          label="Col right"
          icon={<BetweenVerticalEnd size={15} />}
          disabled={editBlocked || !editor.can().addColumnAfter()}
          variant="labeled"
          onClick={() => editor.chain().focus().addColumnAfter().run()}
        />
      );
    case 'tableDeleteCol':
      return (
        <ActionButton
          label="Delete col"
          icon={<Trash2 size={15} />}
          danger
          disabled={editBlocked || !editor.can().deleteColumn()}
          variant="labeled"
          onClick={() => editor.chain().focus().deleteColumn().run()}
        />
      );
    case 'tableMergeCells':
      return (
        <ActionButton
          label="Merge"
          icon={<TableCellsMerge size={15} />}
          disabled={editBlocked || !editor.can().mergeCells()}
          variant="labeled"
          onClick={() => editor.chain().focus().mergeCells().run()}
        />
      );
    case 'tableSplitCell':
      return (
        <ActionButton
          label="Split"
          icon={<TableCellsSplit size={15} />}
          disabled={editBlocked || !editor.can().splitCell()}
          variant="labeled"
          onClick={() => editor.chain().focus().splitCell().run()}
        />
      );
    case 'tableToggleHeaderRow':
      return (
        <ActionButton
          label="Header row"
          icon={<TableProperties size={15} />}
          disabled={editBlocked || !editor.can().toggleHeaderRow()}
          variant="labeled"
          onClick={() => editor.chain().focus().toggleHeaderRow().run()}
        />
      );
    case 'tableDelete':
      return (
        <ActionButton
          label="Delete table"
          icon={<Trash2 size={15} />}
          danger
          disabled={editBlocked || !editor.can().deleteTable()}
          variant="labeled"
          onClick={() => editor.chain().focus().deleteTable().run()}
        />
      );
    case 'viewPreview':
      return (
        <ActionButton
          label="Preview"
          icon={<Eye size={ctx.variant === 'large' ? 18 : 15} />}
          active={ctx.viewMode === 'preview'}
          disabled={isViewToggleDisabled}
          variant={ctx.variant}
          onClick={() => ctx.setViewMode(ctx.viewMode === 'preview' ? 'edit' : 'preview')}
        />
      );
    case 'viewSource':
      return (
        <ActionButton
          label="HTML"
          title="Inspect sanitized HTML output"
          icon={<FileCode2 size={ctx.variant === 'large' ? 18 : 15} />}
          active={ctx.viewMode === 'html'}
          disabled={isViewToggleDisabled}
          variant={ctx.variant}
          onClick={() => ctx.setViewMode(ctx.viewMode === 'html' ? 'edit' : 'html')}
        />
      );
    case 'viewEmailHtml':
      return (
        <ActionButton
          label="Email HTML"
          title="Inspect email-safe inline HTML output"
          icon={<Mail size={ctx.variant === 'large' ? 18 : 15} />}
          active={ctx.viewMode === 'email-html'}
          disabled={isViewToggleDisabled}
          variant={ctx.variant}
          onClick={() => ctx.setViewMode(ctx.viewMode === 'email-html' ? 'edit' : 'email-html')}
        />
      );
    case 'viewFullscreen':
      return (
        <ActionButton
          label={ctx.isFullscreen ? 'Exit full' : 'Fullscreen'}
          icon={
            ctx.isFullscreen ? (
              <Minimize2 size={ctx.variant === 'large' ? 18 : 15} />
            ) : (
              <Maximize2 size={ctx.variant === 'large' ? 18 : 15} />
            )
          }
          active={ctx.isFullscreen}
          disabled={isViewToggleDisabled}
          variant={ctx.variant}
          onClick={ctx.toggleFullscreen}
        />
      );
    case 'toggleStatusBar':
      return (
        <ActionButton
          label="Status bar"
          icon={<PanelBottom size={ctx.variant === 'large' ? 18 : 15} />}
          active={ctx.showStatusBar}
          disabled={isViewToggleDisabled}
          variant={ctx.variant}
          onClick={ctx.toggleStatusBar}
        />
      );
    case 'shortcuts':
      return (
        <ActionButton
          label="Shortcuts"
          title="Keyboard shortcuts (Ctrl+/)"
          icon={<Keyboard size={ctx.variant === 'large' ? 18 : 15} />}
          disabled={isViewToggleDisabled}
          variant={ctx.variant}
          onClick={ctx.openShortcuts}
        />
      );
    default:
      return null;
  }
}
