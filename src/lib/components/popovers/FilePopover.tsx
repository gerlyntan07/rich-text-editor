import { useRef, useState, type DragEvent, type FormEvent } from 'react';
import { Loader2, Paperclip } from 'lucide-react';
import { sanitizeLinkUrl } from '../../security/url';
import type { FileUploadHandler } from '../../types';

export interface FilePopoverProps {
  onFileUpload?: FileUploadHandler;
  onInsert: (attrs: { url: string; name: string; size?: number; mimeType?: string }) => void;
  onError?: (error: Error) => void;
  onClose: () => void;
}

export function FilePopover({
  onFileUpload,
  onInsert,
  onError,
  onClose,
}: FilePopoverProps) {
  const [tab, setTab] = useState<'upload' | 'url'>(onFileUpload ? 'upload' : 'url');
  const [url, setUrl] = useState('');
  const [name, setName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file || !onFileUpload) return;
    setUploading(true);
    setError(null);
    try {
      const result = await onFileUpload(file);
      const safeUrl = sanitizeLinkUrl(result.url);
      if (!safeUrl) {
        throw new Error('Uploaded file URL was rejected for security reasons.');
      }
      onInsert({
        url: safeUrl,
        name: result.name || name.trim() || file.name,
        size: result.size ?? file.size,
        mimeType: result.mimeType ?? file.type,
      });
      onClose();
    } catch (err) {
      const e = err instanceof Error ? err : new Error('File upload failed.');
      setError(e.message);
      onError?.(e);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    void handleFile(e.dataTransfer.files?.[0]);
  };

  const handleUrlSubmit = (e: FormEvent) => {
    e.preventDefault();
    const safeUrl = sanitizeLinkUrl(url);
    if (!safeUrl) {
      setError('Enter a valid http(s) or relative file URL.');
      return;
    }
    const displayName =
      name.trim() ||
      safeUrl
        .split('?')[0]
        .split('/')
        .filter(Boolean)
        .pop() ||
      'Attachment';

    setError(null);
    onInsert({ url: safeUrl, name: displayName });
    onClose();
  };

  return (
    <div
      className="rte-popover rte-popover-form"
      role="dialog"
      aria-label="Insert file attachment"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <div className="rte-popover-title">Attach file</div>

      {onFileUpload && (
        <div className="rte-pill-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'upload'}
            className={`rte-pill-tab ${tab === 'upload' ? 'is-active' : ''}`}
            onClick={() => {
              setTab('upload');
              setError(null);
            }}
          >
            Upload
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'url'}
            className={`rte-pill-tab ${tab === 'url' ? 'is-active' : ''}`}
            onClick={() => {
              setTab('url');
              setError(null);
            }}
          >
            From URL
          </button>
        </div>
      )}

      {tab === 'upload' && onFileUpload ? (
        <div className="rte-stack">
          <div
            className={`rte-dropzone ${dragOver ? 'is-dragover' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              hidden
              onChange={(e) => void handleFile(e.target.files?.[0])}
            />
            {uploading ? (
              <>
                <Loader2 size={20} className="rte-spin" aria-hidden="true" />
                <span>Uploading file…</span>
              </>
            ) : (
              <>
                <Paperclip size={20} aria-hidden="true" />
                <span>Click or drop a file here</span>
              </>
            )}
          </div>

          <label className="rte-field">
            <span className="rte-field-label">Display label (optional)</span>
            <input
              type="text"
              className="rte-input"
              placeholder="Opening Checklist.pdf"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
        </div>
      ) : (
        <form onSubmit={handleUrlSubmit} className="rte-stack">
          <label className="rte-field">
            <span className="rte-field-label">File URL</span>
            <input
              type="text"
              className="rte-input"
              placeholder="https://example.com/files/brochure.pdf"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError(null);
              }}
              autoFocus
            />
          </label>

          <label className="rte-field">
            <span className="rte-field-label">File name</span>
            <input
              type="text"
              className="rte-input"
              placeholder="Brochure.pdf"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>

          {!onFileUpload && (
            <p className="rte-popover-hint">
              Tip: Pass <code>onFileUpload</code> to delegate uploads to your storage provider.
            </p>
          )}

          {error && (
            <div className="rte-popover-error" role="alert">
              {error}
            </div>
          )}

          <div className="rte-popover-actions">
            <span />
            <div className="rte-popover-actions-right">
              <button type="button" className="rte-btn rte-btn-ghost" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="rte-btn rte-btn-primary">
                Attach
              </button>
            </div>
          </div>
        </form>
      )}

      {tab === 'upload' && error && (
        <div className="rte-popover-error" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
