/**
 * Strict URL validation helpers to prevent XSS via `javascript:`, `vbscript:`,
 * `data:text/html`, and other dangerous URI schemes.
 */

const SAFE_LINK_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);
const SAFE_MEDIA_PROTOCOLS = new Set(['http:', 'https:', 'blob:']);

/** Strip control characters and leading/trailing whitespace before checking scheme. */
function cleanRawUrl(raw: string): string {
  // Remove ASCII control chars (0x00–0x1F, 0x7F) that browsers ignore during scheme parsing
  let cleaned = '';
  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i);
    if (code > 0x1f && code !== 0x7f) {
      cleaned += raw[i];
    }
  }
  return cleaned.trim();
}

function isRelativeUrl(url: string): boolean {
  return (
    url.startsWith('/') ||
    url.startsWith('./') ||
    url.startsWith('../') ||
    url.startsWith('#') ||
    url.startsWith('?')
  );
}

/**
 * Validates and normalizes a hyperlink URL.
 * Returns `null` if the URL uses a disallowed/unsafe protocol.
 */
export function sanitizeLinkUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = cleanRawUrl(raw);
  if (!cleaned) return null;

  // Allow protocol-relative? No — block `//` to avoid ambiguous redirects.
  if (cleaned.startsWith('//')) return null;

  if (isRelativeUrl(cleaned)) return cleaned;

  try {
    const parsed = new URL(cleaned);
    if (!SAFE_LINK_PROTOCOLS.has(parsed.protocol.toLowerCase())) {
      return null;
    }
    return parsed.href;
  } catch {
    // If the user typed a bare domain like `example.com`, only upgrade safe domain patterns.
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(\/.*)?$/i.test(cleaned)) {
      return `https://${cleaned}`;
    }
    return null;
  }
}

/**
 * Validates an image/media source URL.
 * Allows `http:`, `https:`, `blob:`, relative paths, and optionally safe `data:image/*`
 * (explicitly blocking SVG data URIs because SVG can contain inline `<script>`).
 */
export function sanitizeMediaUrl(
  raw: string | null | undefined,
  options?: { allowDataImages?: boolean }
): string | null {
  if (!raw) return null;
  const cleaned = cleanRawUrl(raw);
  if (!cleaned) return null;

  if (cleaned.startsWith('//')) return null;

  if (isRelativeUrl(cleaned)) return cleaned;

  if (cleaned.toLowerCase().startsWith('data:')) {
    if (!options?.allowDataImages) return null;
    // Strictly allow safe raster image MIME types only (NO image/svg+xml).
    const isSafeRaster = /^data:image\/(png|jpe?g|gif|webp|avif|bmp);base64,[a-z0-9+/=\s]+$/i.test(
      cleaned
    );
    return isSafeRaster ? cleaned : null;
  }

  try {
    const parsed = new URL(cleaned);
    if (!SAFE_MEDIA_PROTOCOLS.has(parsed.protocol.toLowerCase())) {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

/**
 * Human-readable byte formatter for file attachment cards.
 */
export function formatFileSize(bytes?: number): string {
  if (bytes === undefined || bytes === null || !Number.isFinite(bytes) || bytes < 0) {
    return '';
  }
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, idx);
  return `${idx === 0 ? value : value.toFixed(1)} ${units[idx]}`;
}
