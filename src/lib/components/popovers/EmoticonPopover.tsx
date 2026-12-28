import { useMemo, useState } from 'react';
import {
  EMOTICONS,
  EMOTICON_CATEGORIES,
  type EmoticonCategoryFilter,
} from '../../data/emoticons';

export interface EmoticonPopoverProps {
  onSelect: (emoji: string) => void;
  onClose: () => void;
}

export function EmoticonPopover({ onSelect, onClose }: EmoticonPopoverProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<EmoticonCategoryFilter>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EMOTICONS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q)) ||
        item.emoji === q
      );
    });
  }, [query, category]);

  return (
    <div
      className="rte-popover rte-popover-emoticon"
      role="dialog"
      aria-label="Emoticon picker"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <input
        type="search"
        className="rte-input"
        placeholder="Search emoticons"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoFocus
        aria-label="Search emoticons"
      />

      <div className="rte-pill-tabs" role="tablist" aria-label="Emoticon categories">
        {EMOTICON_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={category === cat.id}
            className={`rte-pill-tab ${category === cat.id ? 'is-active' : ''}`}
            onClick={() => setCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="rte-emoticon-grid">
          {filtered.map((item) => (
            <button
              key={`${item.category}-${item.label}`}
              type="button"
              className="rte-emoticon-btn"
              title={item.label}
              aria-label={`Insert ${item.label}`}
              onClick={() => {
                onSelect(item.emoji);
                onClose();
              }}
            >
              {item.emoji}
            </button>
          ))}
        </div>
      ) : (
        <p className="rte-popover-empty">No emoticons match "{query}"</p>
      )}
    </div>
  );
}
