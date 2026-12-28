import DOMPurify, { type Config } from 'dompurify';
import type { SanitizeOptions } from '../types';
import { sanitizeLinkUrl, sanitizeMediaUrl } from './url';

const ALLOWED_TAGS = [
  'p',
  'br',
  'span',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'strike',
  'del',
  'mark',
  'code',
  'pre',
  'blockquote',
  'hr',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'li',
  'a',
  'img',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'colgroup',
  'col',
  'div',
  'figure',
  'figcaption',
  'sub',
  'sup',
];

const ALLOWED_ATTR = [
  'href',
  'target',
  'rel',
  'src',
  'alt',
  'title',
  'width',
  'height',
  'style',
  'class',
  'colspan',
  'rowspan',
  'scope',
  'align',
  'valign',
  'cellpadding',
  'cellspacing',
  'border',
  'data-preset',
  'data-type',
  'data-url',
  'data-name',
  'data-size',
  'data-mime-type',
  'data-colwidth',
  'role',
  'aria-label',
];

/**
 * Only these CSS properties are allowed inside inline `style="..."` attributes.
 * Blocks `position: fixed`, `z-index`, `background-image: url(...)`, `expression()`, etc.
 */
const ALLOWED_STYLE_PROPERTIES = new Set([
  'color',
  'background',
  'background-color',
  'font-size',
  'font-family',
  'font-weight',
  'font-style',
  'text-align',
  'text-decoration',
  'line-height',
  'letter-spacing',
  'margin',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'padding',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'border',
  'border-top',
  'border-right',
  'border-bottom',
  'border-left',
  'border-collapse',
  'border-spacing',
  'border-radius',
  'border-color',
  'width',
  'min-width',
  'max-width',
  'height',
  'vertical-align',
  'display',
  'white-space',
  'word-break',
  'overflow-x',
]);

const UNSAFE_STYLE_VALUE_RE = /url\s*\(|expression\s*\(|javascript:|vbscript:|behavior\s*:|@import|\\/i;

function sanitizeInlineStyle(rawStyle: string): string {
  const safeDeclarations: string[] = [];
  const declarations = rawStyle.split(';');

  for (const decl of declarations) {
    const colonIdx = decl.indexOf(':');
    if (colonIdx <= 0) continue;

    const prop = decl.slice(0, colonIdx).trim().toLowerCase();
    const val = decl.slice(colonIdx + 1).trim();

    if (!ALLOWED_STYLE_PROPERTIES.has(prop)) continue;
    if (!val || UNSAFE_STYLE_VALUE_RE.test(val)) continue;
    if (val.length > 200) continue;

    safeDeclarations.push(`${prop}: ${val}`);
  }

  return safeDeclarations.join('; ');
}

let hooksRegisteredForInstance = false;

function getPurifier() {
  if (typeof window === 'undefined') {
    return null;
  }

  if (!hooksRegisteredForInstance) {
    DOMPurify.addHook('afterSanitizeAttributes', (node) => {
      // 1. Validate anchor href & enforce safe rel attributes
      if (node.tagName === 'A') {
        const href = node.getAttribute('href');
        const safeHref = sanitizeLinkUrl(href);
        if (safeHref) {
          node.setAttribute('href', safeHref);
        } else {
          node.removeAttribute('href');
        }

        const target = node.getAttribute('target');
        if (target === '_blank') {
          node.setAttribute('rel', 'noopener noreferrer nofollow');
        } else {
          node.removeAttribute('target');
        }
      }

      // 2. Validate img src (allowDataImages is checked per call below via dataset flag)
      if (node.tagName === 'IMG') {
        const src = node.getAttribute('src');
        const allowData = node.getAttribute('data-rte-allow-data') === '1';
        node.removeAttribute('data-rte-allow-data');
        const safeSrc = sanitizeMediaUrl(src, { allowDataImages: allowData });
        if (safeSrc) {
          node.setAttribute('src', safeSrc);
        } else {
          node.removeAttribute('src');
        }
        node.setAttribute('loading', 'lazy');
      }

      // 3. Validate file attachment node URLs
      if (node.getAttribute('data-type') === 'file-attachment') {
        const url = node.getAttribute('data-url');
        const safeUrl = sanitizeLinkUrl(url);
        if (safeUrl) {
          node.setAttribute('data-url', safeUrl);
        } else {
          node.removeAttribute('data-url');
        }
      }

      // 4. Filter inline CSS declarations against strict property allowlist
      if (node.hasAttribute('style')) {
        const rawStyle = node.getAttribute('style') ?? '';
        const safeStyle = sanitizeInlineStyle(rawStyle);
        if (safeStyle) {
          node.setAttribute('style', safeStyle);
        } else {
          node.removeAttribute('style');
        }
      }

      // 5. Restrict class names to known safe editor classes to avoid style spoofing
      if (node.hasAttribute('class')) {
        const classes = (node.getAttribute('class') ?? '')
          .split(/\s+/)
          .filter((cls) => cls.startsWith('rte-') || cls === 'tableWrapper' || cls === 'selectedCell');
        if (classes.length > 0) {
          node.setAttribute('class', classes.join(' '));
        } else {
          node.removeAttribute('class');
        }
      }
    });
    hooksRegisteredForInstance = true;
  }

  return DOMPurify;
}

/**
 * Sanitizes HTML using DOMPurify with a strict allowlist of tags, attributes,
 * inline CSS properties, and URL protocols.
 * Safe to invoke on paste, initial content load, and output serialization.
 */
export function sanitizeHtml(html: string, options: SanitizeOptions = {}): string {
  if (!html) return '';

  const purifier = getPurifier();
  if (!purifier) {
    // SSR fallback: strip tags rather than returning untrusted raw HTML.
    return html.replace(/<[^>]*>/g, '');
  }

  const allowedTags = options.extraAllowedTags?.length
    ? Array.from(new Set([...ALLOWED_TAGS, ...options.extraAllowedTags]))
    : ALLOWED_TAGS;

  const allowBlankTarget = options.allowBlankTarget !== false;

  const config: Config = {
    ALLOWED_TAGS: allowedTags,
    ALLOWED_ATTR: allowBlankTarget
      ? ALLOWED_ATTR
      : ALLOWED_ATTR.filter((a) => a !== 'target'),
    FORBID_TAGS: [
      'script',
      'style',
      'iframe',
      'object',
      'embed',
      'form',
      'input',
      'button',
      'textarea',
      'select',
      'meta',
      'link',
      'base',
      'svg',
      'math',
    ],
    FORBID_ATTR: ['srcdoc', 'formaction', 'xlink:href'],
    ALLOW_DATA_ATTR: false,
    RETURN_TRUSTED_TYPE: false,
  };

  // Pass per-call allowDataImages preference cleanly via a dedicated hook on a temporary pass
  if (options.allowDataImages) {
    const tempHook = (node: Element) => {
      if (node.tagName === 'IMG') {
        node.setAttribute('data-rte-allow-data', '1');
      }
    };
    purifier.addHook('beforeSanitizeAttributes', tempHook);
    try {
      return String(purifier.sanitize(html, config));
    } finally {
      purifier.removeHook('beforeSanitizeAttributes');
    }
  }

  return String(purifier.sanitize(html, config));
}
