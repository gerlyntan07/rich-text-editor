import type { ToolbarItem } from '../types';
import { ToolbarItemView, type ToolbarContext } from './ToolbarControls';

export interface FlatToolbarProps {
  items: ToolbarItem[];
  ctx: ToolbarContext;
}

/**
 * Single-row configurable toolbar for developers passing `toolbar={['bold', 'italic', 'table']}`
 * or explicitly selecting `layout="flat"`.
 */
export function FlatToolbar({ items, ctx }: FlatToolbarProps) {
  return (
    <div className="rte-flat-toolbar" role="toolbar" aria-label="Editor formatting toolbar">
      {items.map((item, idx) => (
        <ToolbarItemView key={`flat-${item}-${idx}`} item={item} ctx={{ ...ctx, variant: 'compact' }} />
      ))}
    </div>
  );
}
