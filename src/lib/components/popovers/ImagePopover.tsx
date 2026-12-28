import { useRef, useState, type DragEvent, type FormEvent } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { sanitizeMediaUrl } from '../../security/url';
import type { ImageUploadHandler } from '../../types';

export interface ImagePopoverProps {
  onImageUpload?: ImageUploadHandler;
  allowDataImages?: boolean;
  onInsert: (src: string, alt?: string, width?: string) => void;
  onError?: (error: Error) => void;
  onClose: () => void;
}

const WIDTH_OPTIONS = [
  { label: 'Auto', value: '' },
  { label: '50%', value: '50%' },
  { label: '75%', value: '75%' },
  { label: '100%', value: '100%' },
];

export function ImagePopover({
  onImageUpload,
  allowDataImages,
  onInsert,
  onError,
  onClose,
}: ImagePopoverProps) {
  const [tab, setTab] = useState<'upload' | 'url'>(onImageUpload ? 'upload' : 'url');
  const [url, setUrl] = useState('');
  const [alt, setAlt] = useState('');
  const [width, setWidth] = useState('');
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file || !onImageUpload) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose a valid image file.');
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const result = await onImageUpload(file);
      const safeUrl = sanitizeMediaUrl(result.url, { allowDataImages });
      if (!safeUrl) {
        throw new Error('Uploaded image URL was rejected for security reasons.');
      }
      onInsert(safeUrl, result.alt ?? (alt.trim() || file.name), width || undefined);
      onClose();
    } catch (err) {
      const e = err instanceof Error ? err : new Error('Image upload failed.');
      setError(e.message);
      onError?.(e);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    void handleFile(file);
  };

  const handleUrlSubmit = (e: FormEvent) => {
    e.preventDefault();
    const safeUrl = sanitizeMediaUrl(url, { allowDataImages });
    if (!safeUrl) {
      setError(
        allowDataImages
          ? 'Enter a valid http(s) URL or safe raster data image URI.'
          : 'Enter a valid http(s) or relative image URL.'
      );
      return;
    }
    setError(null);
    onInsert(safeUrl, alt.trim() || undefined, width || undefined);
    onClose();
  };

  return (
    <div
      className="rte-popover rte-popover-form"
      role="dialog"
      aria-label="Insert image"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <div className="rte-popover-title">Insert image</div>

      {onImageUpload && (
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

      {tab === 'upload' && onImageUpload ? (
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
              accept="image/*"
              hidden
              onChange={(e) => void handleFile(e.target.files?.[0])}
            />
            {uploading ? (
              <>
                <Loader2 size={20} className="rte-spin" aria-hidden="true" />
                <span>Uploading image…</span>
              </>
            ) : (
              <>
                <Upload size={20} aria-hidden="true" />
                <span>Click or drop an image here</span>
              </>
            )}
          </div>

          <label className="rte-field">
            <span className="rte-field-label">Alt text (optional)</span>
            <input
              type="text"
              className="rte-input"
              placeholder="Describe the image for accessibility"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
            />
          </label>
        </div>
      ) : (
        <form onSubmit={handleUrlSubmit} className="rte-stack">
          <label className="rte-field">
            <span className="rte-field-label">Image URL</span>
            <input
              type="text"
              className="rte-input"
              placeholder="https://example.com/banner.jpg"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError(null);
              }}
              autoFocus
            />
          </label>

          <label className="rte-field">
            <span className="rte-field-label">Alt text (optional)</span>
            <input
              type="text"
              className="rte-input"
              placeholder="Grand opening banner"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
            />
          </label>

          <div className="rte-field">
            <span className="rte-field-label">Width</span>
            <div className="rte-segmented">
              {WIDTH_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  className={`rte-segmented-btn ${width === opt.value ? 'is-active' : ''}`}
                  onClick={() => setWidth(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {!onImageUpload && (
            <p className="rte-popover-hint">
              Tip: Pass <code>onImageUpload</code> to enable direct file uploads.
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
                Insert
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
