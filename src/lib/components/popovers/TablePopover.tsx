import { useState } from 'react';
import type { Editor } from '@tiptap/core';
import {
  BetweenHorizontalEnd,
  BetweenHorizontalStart,
  BetweenVerticalEnd,
  BetweenVerticalStart,
  TableCellsMerge,
  TableCellsSplit,
  Trash2,
} from 'lucide-react';

export interface TablePopoverProps {
  editor: Editor;
  onInsertTable: (rows: number, cols: number, withHeaderRow: boolean) => void;
  onClose: () => void;
}

const MAX_ROWS = 6;
const MAX_COLS = 8;

export function TablePopover({ editor, onInsertTable, onClose }: TablePopoverProps) {
  const [hovered, setHovered] = useState({ rows: 3, cols: 3 });
  const [withHeaderRow, setWithHeaderRow] = useState(true);
  const inTable = editor.isActive('table');

  return (
    <div
      className="rte-popover rte-popover-table"
      role="dialog"
      aria-label="Insert or edit table"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <div className="rte-popover-header">
        <span className="rte-popover-title">Insert table</span>
        <span className="rte-table-dims">
          {hovered.rows} × {hovered.cols}
        </span>
      </div>

      <div
        className="rte-table-grid"
        role="grid"
        aria-label="Table size picker"
        onMouseLeave={() => setHovered({ rows: 3, cols: 3 })}
      >
        {Array.from({ length: MAX_ROWS }, (_, r) =>
          Array.from({ length: MAX_COLS }, (_, c) => {
            const row = r + 1;
            const col = c + 1;
            const active = row <= hovered.rows && col <= hovered.cols;
            return (
              <button
                key={`${row}-${col}`}
                type="button"
                className={`rte-table-cell-pick ${active ? 'is-active' : ''}`}
                aria-label={`Insert ${row} by ${col} table`}
                onMouseEnter={() => setHovered({ rows: row, cols: col })}
                onFocus={() => setHovered({ rows: row, cols: col })}
                onClick={() => {
                  onInsertTable(row, col, withHeaderRow);
                  onClose();
                }}
              />
            );
          })
        )}
      </div>

      <label className="rte-checkbox-row">
        <input
          type="checkbox"
          checked={withHeaderRow}
          onChange={(e) => setWithHeaderRow(e.target.checked)}
        />
        <span>Include header row</span>
      </label>

      {inTable && (
        <div className="rte-table-quick-actions">
          <div className="rte-popover-subtitle">Current table</div>
          <div className="rte-table-action-grid">
            <button
              type="button"
              className="rte-mini-action"
              onClick={() => editor.chain().focus().addRowBefore().run()}
            >
              <BetweenHorizontalStart size={14} aria-hidden="true" />
              <span>Row above</span>
            </button>
            <button
              type="button"
              className="rte-mini-action"
              onClick={() => editor.chain().focus().addRowAfter().run()}
            >
              <BetweenHorizontalEnd size={14} aria-hidden="true" />
              <span>Row below</span>
            </button>
            <button
              type="button"
              className="rte-mini-action"
              onClick={() => editor.chain().focus().addColumnBefore().run()}
            >
              <BetweenVerticalStart size={14} aria-hidden="true" />
              <span>Col left</span>
            </button>
            <button
              type="button"
              className="rte-mini-action"
              onClick={() => editor.chain().focus().addColumnAfter().run()}
            >
              <BetweenVerticalEnd size={14} aria-hidden="true" />
              <span>Col right</span>
            </button>
            <button
              type="button"
              className="rte-mini-action"
              onClick={() => editor.chain().focus().mergeCells().run()}
              disabled={!editor.can().mergeCells()}
            >
              <TableCellsMerge size={14} aria-hidden="true" />
              <span>Merge</span>
            </button>
            <button
              type="button"
              className="rte-mini-action"
              onClick={() => editor.chain().focus().splitCell().run()}
              disabled={!editor.can().splitCell()}
            >
              <TableCellsSplit size={14} aria-hidden="true" />
              <span>Split</span>
            </button>
            <button
              type="button"
              className="rte-mini-action is-danger"
              onClick={() => editor.chain().focus().deleteRow().run()}
            >
              <Trash2 size={14} aria-hidden="true" />
              <span>Del row</span>
            </button>
            <button
              type="button"
              className="rte-mini-action is-danger"
              onClick={() => editor.chain().focus().deleteColumn().run()}
            >
              <Trash2 size={14} aria-hidden="true" />
              <span>Del col</span>
            </button>
            <button
              type="button"
              className="rte-mini-action is-danger rte-span-2"
              onClick={() => {
                editor.chain().focus().deleteTable().run();
                onClose();
              }}
            >
              <Trash2 size={14} aria-hidden="true" />
              <span>Delete entire table</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
