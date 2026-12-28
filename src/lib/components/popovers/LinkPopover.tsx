import { useState, type FormEvent } from 'react';
import { ExternalLink, Link2Off } from 'lucide-react';
import { sanitizeLinkUrl } from '../../security/url';

export interface LinkPopoverProps {
  initialUrl: string;
  initialText: string;
  initialOpenInNewTab: boolean;
  hasExistingLink: boolean;
  onApply: (url: string, text: string, openInNewTab: boolean) => void;
  onRemove: () => void;
  onClose: () => void;
}

export function LinkPopover({
  initialUrl,
  initialText,
  initialOpenInNewTab,
  hasExistingLink,
  onApply,
  onRemove,
  onClose,
}: LinkPopoverProps) {
  const [url, setUrl] = useState(initialUrl);
  const [text, setText] = useState(initialText);
  const [openInNewTab, setOpenInNewTab] = useState(initialOpenInNewTab);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const safeUrl = sanitizeLinkUrl(url);
    if (!safeUrl) {
      setError('Enter a valid http(s), mailto, tel, or relative URL.');
      return;
    }
    setError(null);
    onApply(safeUrl, text.trim(), openInNewTab);
    onClose();
  };

  return (
    <form
      className="rte-popover rte-popover-form"
      role="dialog"
      aria-label="Insert or edit link"
      onSubmit={handleSubmit}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <div className="rte-popover-title">Insert link</div>

      <label className="rte-field">
        <span className="rte-field-label">URL</span>
        <input
          type="text"
          className="rte-input"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            if (error) setError(null);
          }}
          autoFocus
        />
      </label>

      <label className="rte-field">
        <span className="rte-field-label">Display text (optional)</span>
        <input
          type="text"
          className="rte-input"
          placeholder="Learn more"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>

      <label className="rte-checkbox-row">
        <input
          type="checkbox"
          checked={openInNewTab}
          onChange={(e) => setOpenInNewTab(e.target.checked)}
        />
        <ExternalLink size={13} aria-hidden="true" />
        <span>Open in new tab</span>
      </label>

      {error && (
        <div className="rte-popover-error" role="alert">
          {error}
        </div>
      )}

      <div className="rte-popover-actions">
        {hasExistingLink ? (
          <button
            type="button"
            className="rte-btn rte-btn-danger-ghost"
            onClick={() => {
              onRemove();
              onClose();
            }}
          >
            <Link2Off size={14} aria-hidden="true" />
            <span>Remove</span>
          </button>
        ) : (
          <span />
        )}
        <div className="rte-popover-actions-right">
          <button type="button" className="rte-btn rte-btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="rte-btn rte-btn-primary">
            Apply
          </button>
        </div>
      </div>
    </form>
  );
}
