import type { EmailHtmlOptions, SanitizeOptions } from '../types';
import { sanitizeHtml } from './sanitize';
import { formatFileSize, sanitizeLinkUrl } from './url';

function mergeStyle(el: HTMLElement, defaults: Record<string, string>): void {
  const existing = new Map<string, string>();
  const current = el.getAttribute('style') ?? '';

  for (const part of current.split(';')) {
    const idx = part.indexOf(':');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim().toLowerCase();
    const val = part.slice(idx + 1).trim();
    if (key && val) existing.set(key, val);
  }

  for (const [key, val] of Object.entries(defaults)) {
    if (!existing.has(key)) {
      existing.set(key, val);
    }
  }

  const serialized = Array.from(existing.entries())
    .map(([k, v]) => `${k}: ${v}`)
    .join('; ');
  el.setAttribute('style', serialized);
}

/**
 * Converts sanitized editor HTML into email-client-compatible HTML with inline
 * styles (for Gmail, Outlook, Apple Mail, etc., which strip class-based CSS).
 */
export function toEmailHtml(
  rawHtml: string,
  options: EmailHtmlOptions = {},
  sanitizeOptions: SanitizeOptions = {}
): string {
  const sanitized = sanitizeHtml(rawHtml, sanitizeOptions);
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return sanitized;
  }

  const {
    wrapContainer = true,
    maxWidth = 640,
    outerBackground = '#f4f6f8',
    cardBackground = '#ffffff',
    textColor = '#1f2937',
    accentColor = '#1b6b46',
    fontFamily = 'Arial, Helvetica, sans-serif',
    padding = '28px 32px',
  } = options;

  const parser = new DOMParser();
  const doc = parser.parseFromString(`<body>${sanitized}</body>`, 'text/html');
  const root = doc.body;

  // Normalize headings
  root.querySelectorAll('h1').forEach((el) => {
    mergeStyle(el as HTMLElement, {
      'font-size': '28px',
      'line-height': '1.25',
      'font-weight': '700',
      color: textColor,
      margin: '0 0 12px 0',
      'font-family': fontFamily,
    });
  });

  root.querySelectorAll('h2').forEach((el) => {
    mergeStyle(el as HTMLElement, {
      'font-size': '22px',
      'line-height': '1.3',
      'font-weight': '700',
      color: textColor,
      margin: '20px 0 10px 0',
      'font-family': fontFamily,
    });
  });

  root.querySelectorAll('h3').forEach((el) => {
    mergeStyle(el as HTMLElement, {
      'font-size': '18px',
      'line-height': '1.35',
      'font-weight': '600',
      color: textColor,
      margin: '16px 0 8px 0',
      'font-family': fontFamily,
    });
  });

  root.querySelectorAll('h4').forEach((el) => {
    mergeStyle(el as HTMLElement, {
      'font-size': '16px',
      'line-height': '1.4',
      'font-weight': '600',
      color: textColor,
      margin: '14px 0 6px 0',
      'font-family': fontFamily,
    });
  });

  // Normalize paragraphs & Title/Subtitle presets
  root.querySelectorAll('p').forEach((node) => {
    const el = node as HTMLElement;
    const preset = el.getAttribute('data-preset');
    if (preset === 'title') {
      mergeStyle(el, {
        'font-size': '32px',
        'line-height': '1.2',
        'font-weight': '700',
        color: textColor,
        margin: '0 0 10px 0',
        'font-family': fontFamily,
      });
    } else if (preset === 'subtitle') {
      mergeStyle(el, {
        'font-size': '18px',
        'line-height': '1.45',
        'font-weight': '400',
        color: '#6b7280',
        margin: '0 0 16px 0',
        'font-family': fontFamily,
      });
    } else {
      mergeStyle(el, {
        'font-size': '15px',
        'line-height': '1.6',
        color: textColor,
        margin: '0 0 12px 0',
        'font-family': fontFamily,
      });
    }
  });

  // Lists
  root.querySelectorAll('ul').forEach((el) => {
    mergeStyle(el as HTMLElement, {
      margin: '0 0 14px 0',
      'padding-left': '24px',
      color: textColor,
      'font-family': fontFamily,
    });
  });

  root.querySelectorAll('ol').forEach((el) => {
    mergeStyle(el as HTMLElement, {
      margin: '0 0 14px 0',
      'padding-left': '24px',
      color: textColor,
      'font-family': fontFamily,
    });
  });

  root.querySelectorAll('li').forEach((el) => {
    mergeStyle(el as HTMLElement, {
      'margin-bottom': '6px',
      'font-size': '15px',
      'line-height': '1.55',
    });
  });

  // Blockquotes
  root.querySelectorAll('blockquote').forEach((el) => {
    mergeStyle(el as HTMLElement, {
      margin: '14px 0',
      padding: '10px 16px',
      'border-left': `4px solid ${accentColor}`,
      'background-color': '#f9fafb',
      color: '#4b5563',
      'font-style': 'italic',
    });
  });

  // Horizontal rules
  root.querySelectorAll('hr').forEach((el) => {
    mergeStyle(el as HTMLElement, {
      border: '0',
      'border-top': '1px solid #e5e7eb',
      margin: '20px 0',
    });
  });

  // Links
  root.querySelectorAll('a').forEach((el) => {
    mergeStyle(el as HTMLElement, {
      color: accentColor,
      'text-decoration': 'underline',
    });
  });

  // Images
  root.querySelectorAll('img').forEach((el) => {
    mergeStyle(el as HTMLElement, {
      'max-width': '100%',
      height: 'auto',
      display: 'block',
      'border-radius': '6px',
      margin: '12px 0',
    });
  });

  // Tables
  root.querySelectorAll('table').forEach((node) => {
    const el = node as HTMLElement;
    el.setAttribute('cellpadding', '0');
    el.setAttribute('cellspacing', '0');
    mergeStyle(el, {
      width: '100%',
      'border-collapse': 'collapse',
      margin: '16px 0',
      'font-size': '14px',
      'font-family': fontFamily,
    });
  });

  root.querySelectorAll('th').forEach((el) => {
    mergeStyle(el as HTMLElement, {
      border: '1px solid #d1d5db',
      padding: '10px 12px',
      'background-color': '#f3f4f6',
      'font-weight': '600',
      'text-align': 'left',
      color: textColor,
      'vertical-align': 'top',
    });
  });

  root.querySelectorAll('td').forEach((el) => {
    mergeStyle(el as HTMLElement, {
      border: '1px solid #e5e7eb',
      padding: '10px 12px',
      color: textColor,
      'vertical-align': 'top',
    });
  });

  // Convert file attachment nodes into clean email-friendly link cards
  root.querySelectorAll('[data-type="file-attachment"]').forEach((node) => {
    const el = node as HTMLElement;
    const safeUrl = sanitizeLinkUrl(el.getAttribute('data-url'));
    const name = el.getAttribute('data-name') || 'Attachment';
    const sizeNum = Number(el.getAttribute('data-size'));
    const sizeLabel = Number.isFinite(sizeNum) && sizeNum > 0 ? ` (${formatFileSize(sizeNum)})` : '';

    const card = doc.createElement('table');
    card.setAttribute('cellpadding', '0');
    card.setAttribute('cellspacing', '0');
    card.setAttribute(
      'style',
      'width: 100%; border-collapse: collapse; margin: 12px 0; border: 1px solid #e5e7eb; border-radius: 6px; background-color: #f9fafb;'
    );

    const row = doc.createElement('tr');
    const cell = doc.createElement('td');
    cell.setAttribute('style', `padding: 12px 16px; font-family: ${fontFamily}; font-size: 14px;`);

    if (safeUrl) {
      const link = doc.createElement('a');
      link.setAttribute('href', safeUrl);
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer nofollow');
      link.setAttribute('style', `color: ${accentColor}; font-weight: 600; text-decoration: none;`);
      link.textContent = `📎 ${name}${sizeLabel}`;
      cell.appendChild(link);
    } else {
      cell.textContent = `📎 ${name}${sizeLabel}`;
    }

    row.appendChild(cell);
    card.appendChild(row);
    el.replaceWith(card);
  });

  const innerHtml = sanitizeHtml(root.innerHTML, sanitizeOptions);

  if (!wrapContainer) {
    return innerHtml;
  }

  return `<table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: ${outerBackground}; width: 100%; border-collapse: collapse;"><tr><td align="center" style="padding: 24px 12px;"><table cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width: ${maxWidth}px; width: 100%; background-color: ${cardBackground}; border-collapse: collapse; border: 1px solid #e5e7eb; border-radius: 8px;"><tr><td style="padding: ${padding}; font-family: ${fontFamily}; color: ${textColor};">${innerHtml}</td></tr></table></td></tr></table>`;
}
