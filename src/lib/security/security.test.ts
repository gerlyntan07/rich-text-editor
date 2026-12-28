import { describe, expect, it } from 'vitest';
import { toEmailHtml } from './emailHtml';
import { sanitizeHtml } from './sanitize';
import { formatFileSize, sanitizeLinkUrl, sanitizeMediaUrl } from './url';

describe('URL validation', () => {
  it('allows safe link protocols and normalizes bare domains', () => {
    expect(sanitizeLinkUrl('https://example.com/news')).toBe('https://example.com/news');
    expect(sanitizeLinkUrl('mailto:team@example.com')).toBe('mailto:team@example.com');
    expect(sanitizeLinkUrl('tel:+15551234')).toBe('tel:+15551234');
    expect(sanitizeLinkUrl('/docs/guide')).toBe('/docs/guide');
    expect(sanitizeLinkUrl('example.com/offer')).toBe('https://example.com/offer');
  });

  it('blocks dangerous protocols and protocol-relative URLs', () => {
    expect(sanitizeLinkUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeLinkUrl('  java\u0000script:alert(1)')).toBeNull();
    expect(sanitizeLinkUrl('vbscript:msgbox(1)')).toBeNull();
    expect(sanitizeLinkUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeLinkUrl('//evil.example/path')).toBeNull();
  });

  it('validates media URLs and blocks SVG data URIs even when data images are enabled', () => {
    expect(sanitizeMediaUrl('https://cdn.example.com/photo.png')).toBe(
      'https://cdn.example.com/photo.png'
    );
    const pngData = 'data:image/png;base64,iVBORw0KGgo=';
    expect(sanitizeMediaUrl(pngData)).toBeNull();
    expect(sanitizeMediaUrl(pngData, { allowDataImages: true })).toBe(pngData);
    expect(
      sanitizeMediaUrl('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=', { allowDataImages: true })
    ).toBeNull();
  });

  it('formats file sizes cleanly', () => {
    expect(formatFileSize(0)).toBe('0 B');
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(formatFileSize(2 * 1024 * 1024)).toBe('2.0 MB');
  });
});

describe('HTML sanitization', () => {
  it('strips scripts, iframes, event handlers, and unsafe protocols', () => {
    const dirty = `
      <p onclick="alert(1)">Hello</p>
      <script>alert('xss')</script>
      <iframe src="https://evil.test"></iframe>
      <img src="x" onerror="alert(2)" />
      <a href="javascript:alert(3)" target="_blank">Bad</a>
      <a href="https://safe.example" target="_blank">Safe</a>
    `;

    const clean = sanitizeHtml(dirty);
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('<iframe');
    expect(clean).not.toContain('onclick');
    expect(clean).not.toContain('onerror');
    expect(clean).not.toContain('javascript:');
    expect(clean).toContain('href="https://safe.example/"');
    expect(clean).toContain('rel="noopener noreferrer nofollow"');
  });

  it('filters disallowed inline CSS properties while keeping safe typography styles', () => {
    const dirty =
      '<p style="color: #1b6b46; font-size: 18px; position: fixed; background-image: url(javascript:alert(1)); z-index: 9999;">Styled</p>';
    const clean = sanitizeHtml(dirty);
    expect(clean).toContain('color: #1b6b46');
    expect(clean).toContain('font-size: 18px');
    expect(clean).not.toContain('position');
    expect(clean).not.toContain('z-index');
    expect(clean).not.toContain('background-image');
  });
});

describe('Email-safe HTML output', () => {
  it('inlines styles and converts file attachment cards into email tables', () => {
    const html = `
      <p data-preset="title">Grand Opening</p>
      <p>Join us <strong>soon</strong>!</p>
      <div data-type="file-attachment" data-url="https://example.com/flyer.pdf" data-name="flyer.pdf" data-size="2048"></div>
      <table><tr><th>Item</th><td>Standees</td></tr></table>
    `;

    const emailHtml = toEmailHtml(html, { maxWidth: 600 });
    expect(emailHtml).toContain('max-width: 600px');
    expect(emailHtml).toContain('font-size: 32px');
    expect(emailHtml).toContain('border-collapse: collapse');
    expect(emailHtml).toContain('flyer.pdf (2.0 KB)');
    expect(emailHtml).toContain('href="https://example.com/flyer.pdf"');
    expect(emailHtml).not.toContain('data-type="file-attachment"');
  });
});
