import { Node, mergeAttributes } from '@tiptap/core';
import { formatFileSize, sanitizeLinkUrl } from '../security/url';

export interface FileAttachmentAttrs {
  url: string;
  name: string;
  size?: number | null;
  mimeType?: string | null;
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    fileAttachment: {
      insertFileAttachment: (attrs: FileAttachmentAttrs) => ReturnType;
    };
  }
}

function getFileBadgeLabel(name: string, mimeType?: string | null): string {
  const extMatch = /\.([a-z0-9]{1,6})$/i.exec(name);
  if (extMatch) {
    return extMatch[1].toUpperCase();
  }
  if (mimeType) {
    const sub = mimeType.split('/')[1];
    if (sub) return sub.slice(0, 4).toUpperCase();
  }
  return 'FILE';
}

/**
 * Custom atomic block node representing an attached file card.
 * Storage/upload is always delegated to the host app via `onFileUpload` or URL.
 */
export const FileAttachment = Node.create({
  name: 'fileAttachment',
  group: 'block',
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      url: {
        default: '',
        parseHTML: (el) => sanitizeLinkUrl(el.getAttribute('data-url')) ?? '',
        renderHTML: (attrs) => {
          const safe = sanitizeLinkUrl(attrs.url);
          return safe ? { 'data-url': safe } : {};
        },
      },
      name: {
        default: 'Attachment',
        parseHTML: (el) => el.getAttribute('data-name') || 'Attachment',
        renderHTML: (attrs) => ({ 'data-name': String(attrs.name || 'Attachment') }),
      },
      size: {
        default: null,
        parseHTML: (el) => {
          const num = Number(el.getAttribute('data-size'));
          return Number.isFinite(num) && num >= 0 ? num : null;
        },
        renderHTML: (attrs) =>
          attrs.size !== null && attrs.size !== undefined ? { 'data-size': String(attrs.size) } : {},
      },
      mimeType: {
        default: null,
        parseHTML: (el) => el.getAttribute('data-mime-type') || null,
        renderHTML: (attrs) =>
          attrs.mimeType ? { 'data-mime-type': String(attrs.mimeType) } : {},
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="file-attachment"]' }];
  },

  renderHTML({ node, HTMLAttributes }) {
    const name = String(node.attrs.name || 'Attachment');
    const url = sanitizeLinkUrl(node.attrs.url);
    const size = typeof node.attrs.size === 'number' ? formatFileSize(node.attrs.size) : '';
    const badge = getFileBadgeLabel(name, node.attrs.mimeType);

    const children: unknown[] = [
      ['span', { class: 'rte-attachment-badge', 'aria-hidden': 'true' }, badge],
      [
        'span',
        { class: 'rte-attachment-meta' },
        ['span', { class: 'rte-attachment-name' }, name],
        ...(size ? [['span', { class: 'rte-attachment-size' }, size]] : []),
      ],
    ];

    if (url) {
      children.push([
        'a',
        {
          href: url,
          target: '_blank',
          rel: 'noopener noreferrer nofollow',
          class: 'rte-attachment-link',
          'aria-label': `Download ${name}`,
        },
        'Open ↗',
      ]);
    }

    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-type': 'file-attachment',
        class: 'rte-attachment-card',
        contenteditable: 'false',
      }),
      ...children,
    ] as [string, Record<string, unknown>, ...unknown[]];
  },

  addCommands() {
    return {
      insertFileAttachment:
        (attrs: FileAttachmentAttrs) =>
        ({ commands }) => {
          const safeUrl = sanitizeLinkUrl(attrs.url);
          if (!safeUrl) return false;
          return commands.insertContent([
            {
              type: this.name,
              attrs: {
                url: safeUrl,
                name: attrs.name.trim() || 'Attachment',
                size: attrs.size ?? null,
                mimeType: attrs.mimeType ?? null,
              },
            },
            {
              type: 'paragraph',
            },
          ]);
        },
    };
  },
});
