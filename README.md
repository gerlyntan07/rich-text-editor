# `@vangoat_/rich-text-editor`

[![npm version](https://img.shields.io/npm/v/%40vangoat_%2Frich-text-editor?color=1b6b46&label=npm)](https://www.npmjs.com/package/@vangoat_/rich-text-editor)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![React 18 | 19](https://img.shields.io/badge/React-18%20%7C%2019-61dafb?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-ready-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)

A customizable, themeable, security-hardened React rich-text editor built on **Tiptap v3 / ProseMirror** (MIT). Designed for **email marketing composers**, **announcements/news feeds**, and **internal apps** so you can drop in a polished editor without building one from scratch.

![Rich Text Editor Playground Overview](https://raw.githubusercontent.com/gerlyntan07/rich-text-editor/main/docs/screenshots/playground-overview.png)

---

## Screenshots

| Ribbon Tabs & Searchable Emoticon Picker | Interactive 6×8 Table Grid Picker |
| :---: | :---: |
| ![Emoticon picker](https://raw.githubusercontent.com/gerlyntan07/rich-text-editor/main/docs/screenshots/ribbon-emoticon-picker.png) | ![Table grid picker](https://raw.githubusercontent.com/gerlyntan07/rich-text-editor/main/docs/screenshots/ribbon-table-picker.png) |

| Slate Dark Theme (`theme="slate-dark"`) | Configurable Flat Toolbar (`layout="flat"`) |
| :---: | :---: |
| ![Slate Dark theme](https://raw.githubusercontent.com/gerlyntan07/rich-text-editor/main/docs/screenshots/theme-slate-dark.png) | ![Flat toolbar Ocean theme](https://raw.githubusercontent.com/gerlyntan07/rich-text-editor/main/docs/screenshots/flat-toolbar-ocean.png) |

<details>
<summary><strong>Keyboard Shortcuts Modal (<code>Ctrl /</code> or <code>⌘ /</code>)</strong></summary>

![Keyboard shortcuts modal](https://raw.githubusercontent.com/gerlyntan07/rich-text-editor/main/docs/screenshots/shortcuts-modal.png)

</details>

---

## Features

- **Tiptap v3 / ProseMirror engine (MIT)** — dependable selection, undo/redo history, tables, and pasting.
- **Dual Toolbar Layouts**
  - **Ribbon Tabs (`layout="ribbon"`, default)** — grouped `Home`, `Insert`, `Table` (with a contextual indicator dot when editing a table), and `View` tabs.
  - **Configurable Flat Toolbar (`toolbar={[...]}`)** — add, remove, reorder, or register your own tools via `customTools`.
- **Rich Formatting Toolkit**
  - Bold, italic, underline, strikethrough, inline code, code block, text color, highlight
  - Text presets: **Normal**, **Title**, **Subtitle**, **Heading 1–4**
  - Font size stepper (`-` / custom pixel input / `+`)
  - Text alignment: left, center, right, justify
  - Bullet lists, numbered lists, blockquotes, horizontal rules
  - Hyperlinks (insert/edit/remove with URL validation & `rel="noopener noreferrer nofollow"`)
  - Image & File attachment cards via host-app callbacks (`onImageUpload`, `onFileUpload`), with safe URL-only fallback when omitted
  - Interactive 6×8 table grid picker + add/delete rows/columns, merge/split cells, header row toggle, delete table
  - Searchable categorized emoticon picker (zero external API calls)
  - View modes: Read-only preview, sanitized HTML source, email-safe inline HTML source, fullscreen
- **CSS Variable Theming (`--rte-*`)** — ships with `emerald-light`, `ocean-light`, `neutral-light`, and `slate-dark` presets, plus granular `themeOverrides` and dimension props.
- **Defense-in-Depth Sanitization** — **DOMPurify** sanitizes initial/controlled content, pasted HTML, and every output (`onChange`, `getHTML()`, `getEmailHTML()`).
- **Email-Safe HTML Export** — `meta.emailHtml` / `toEmailHtml()` outputs inline-styled HTML compatible with Gmail, Outlook, and Apple Mail.

---

## Installation

Requires **React 18 or 19**.

```bash
# npm
npm install @vangoat_/rich-text-editor

# pnpm
pnpm add @vangoat_/rich-text-editor

# yarn
yarn add @vangoat_/rich-text-editor

# bun
bun add @vangoat_/rich-text-editor
```

### Import the stylesheet once

Import the bundled CSS in your app entry point (`main.tsx`, `layout.tsx`, or root component):

```tsx
import '@vangoat_/rich-text-editor/styles.css';
```

> **Next.js App Router:** Add `'use client';` at the top of any component that renders `<RichTextEditor />`, and import `@vangoat_/rich-text-editor/styles.css` in your root `app/layout.tsx` or client component.

---

## Integration Guides

### 1. Basic Usage (A2 Ribbon Tabs)

```tsx
import { RichTextEditor } from '@vangoat_/rich-text-editor';
import '@vangoat_/rich-text-editor/styles.css';

export function AnnouncementEditor() {
  return (
    <RichTextEditor
      theme="emerald-light"
      placeholder="Write your announcement or newsletter..."
      minHeight={320}
      onChange={(_value, meta) => {
        console.log('Sanitized HTML:', meta.html);
        console.log('Email-safe HTML:', meta.emailHtml);
        console.log('Word count:', meta.words);
      }}
    />
  );
}
```

### 2. Email Marketing Composer (Save Semantic + Send Email-Safe HTML)

Email clients strip `<style>` blocks and CSS classes. Use `meta.html` to re-edit later inside your app and `meta.emailHtml` when sending campaigns:

```tsx
import { useRef, useState } from 'react';
import { RichTextEditor, type RichTextEditorRef } from '@vangoat_/rich-text-editor';
import '@vangoat_/rich-text-editor/styles.css';

export function CampaignComposer() {
  const editorRef = useRef<RichTextEditorRef>(null);
  const [subject, setSubject] = useState('');

  async function handleSend() {
    const htmlForStorage = editorRef.current?.getHTML() ?? '';
    const htmlForEmail = editorRef.current?.getEmailHTML({
      maxWidth: 640,
      accentColor: '#1b6b46',
      outerBackground: '#f4f6f8',
      cardBackground: '#ffffff',
    }) ?? '';

    await fetch('/api/campaigns/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject, html: htmlForStorage, emailHtml: htmlForEmail }),
    });
  }

  return (
    <div>
      <input
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        placeholder="Campaign subject line"
      />
      <RichTextEditor ref={editorRef} placeholder="Design your email..." />
      <button onClick={handleSend}>Send Campaign</button>
    </div>
  );
}
```

### 3. Controlled Value (Edit Existing Post / Form Libraries)

```tsx
import { useState } from 'react';
import { RichTextEditor } from '@vangoat_/rich-text-editor';
import '@vangoat_/rich-text-editor/styles.css';

export function EditPostForm({ initialHtml }: { initialHtml: string }) {
  const [body, setBody] = useState(initialHtml);

  return (
    <RichTextEditor
      value={body}
      onChange={(_value, meta) => setBody(meta.html)}
      maxLength={5000}
    />
  );
}
```

### 4. Plug In Your Own Image & File Uploads (S3, Supabase, Cloudinary, R2, etc.)

Uploads are fully decoupled from storage providers. Return `{ url }` (plus optional `alt`, `name`, `size`, `mimeType`). If either callback is omitted, the popover gracefully falls back to validated URL insertion.

```tsx
<RichTextEditor
  onImageUpload={async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/uploads/image', { method: 'POST', body: formData });
    if (!res.ok) throw new Error('Image upload failed');
    const data = await res.json();
    return { url: data.url, alt: file.name };
  }}
  onFileUpload={async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/uploads/file', { method: 'POST', body: formData });
    if (!res.ok) throw new Error('File upload failed');
    const data = await res.json();
    return {
      url: data.url,
      name: file.name,
      size: file.size,
      mimeType: file.type,
    };
  }}
  onError={(err) => toast.error(err.message)}
/>
```

### 5. Configurable Flat Toolbar & Removing/Adding Tools

Passing `toolbar={[...]}` automatically switches to the compact single-row toolbar:

```tsx
<RichTextEditor
  toolbar={[
    'undo', 'redo', 'separator',
    'bold', 'italic', 'underline', 'separator',
    'bulletList', 'orderedList', 'separator',
    'link', 'table', 'emoticon',
  ]}
  width="680px"
  minHeight={220}
/>
```

Add brand-new buttons with `customTools`:

```tsx
import { CalendarClock } from 'lucide-react';
import { RichTextEditor } from '@vangoat_/rich-text-editor';

<RichTextEditor
  toolbar={['bold', 'italic', 'separator', 'insertDate']}
  customTools={[
    {
      id: 'insertDate',
      label: 'Insert Date',
      tooltip: 'Insert today’s date',
      icon: <CalendarClock size={15} />,
      onExecute: (editor) => {
        editor.chain().focus().insertContent(new Date().toLocaleDateString()).run();
      },
    },
  ]}
/>
```

### 6. Custom Ribbon Tabs

Customize the tabs and groups in `layout="ribbon"` using `ribbonTabs`:

```tsx
import { RichTextEditor, type RibbonTabConfig } from '@vangoat_/rich-text-editor';

const myTabs: RibbonTabConfig[] = [
  {
    id: 'write',
    label: 'Write',
    groups: [
      { id: 'format', label: 'Format', layout: 'row', items: ['bold', 'italic', 'underline'] },
      { id: 'insert', label: 'Insert', layout: 'large', items: ['link', 'image', 'emoticon'] },
    ],
  },
];

<RichTextEditor layout="ribbon" ribbonTabs={myTabs} defaultTab="write" />
```

### 7. Theming (Light/Dark Presets, Props & CSS Variables)

Built-in presets: `'emerald-light'` (alias `'light'`), `'ocean-light'`, `'neutral-light'`, and `'slate-dark'` (alias `'dark'`).

```tsx
<RichTextEditor
  theme="slate-dark"
  width="100%"
  minHeight={300}
  maxHeight="600px"
  themeOverrides={{
    ribbonBg: '#1e1b4b',
    toolbarBg: '#0f172a',
    iconColor: '#cbd5e1',
    accent: '#818cf8',
    iconActiveBg: 'rgba(129, 140, 248, 0.2)',
    iconActiveColor: '#c7d2fe',
    radius: '12px',
  }}
/>
```

Or override CSS variables globally in your stylesheet:

```css
.rte-root {
  --rte-ribbon-bg: #0f4c81;
  --rte-toolbar-bg: #ffffff;
  --rte-icon-color: #334155;
  --rte-accent: #0284c7;
  --rte-editor-bg: #ffffff;
  --rte-editor-text: #0f172a;
  --rte-radius: 10px;
}
```

---

## Available Toolbar Item IDs

| Category | IDs |
| --- | --- |
| **History** | `'undo'`, `'redo'` |
| **Text** | `'preset'`, `'fontSize'`, `'bold'`, `'italic'`, `'underline'`, `'strike'`, `'textColor'`, `'highlight'`, `'clearFormatting'`, `'code'`, `'codeBlock'` |
| **Paragraph** | `'alignLeft'`, `'alignCenter'`, `'alignRight'`, `'alignJustify'`, `'bulletList'`, `'orderedList'`, `'blockquote'`, `'horizontalRule'` |
| **Insert** | `'link'`, `'image'`, `'file'`, `'table'`, `'emoticon'` |
| **Table Actions** | `'tableAddRowBefore'`, `'tableAddRowAfter'`, `'tableDeleteRow'`, `'tableAddColBefore'`, `'tableAddColAfter'`, `'tableDeleteCol'`, `'tableMergeCells'`, `'tableSplitCell'`, `'tableToggleHeaderRow'`, `'tableDelete'` |
| **View & Utility** | `'viewPreview'`, `'viewSource'`, `'viewEmailHtml'`, `'viewFullscreen'`, `'toggleStatusBar'`, `'shortcuts'`, `'separator'` |

---

## Props Reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | — | Controlled HTML value (sanitized before rendering). |
| `defaultValue` | `string` | `''` | Initial HTML content for uncontrolled usage. |
| `placeholder` | `string` | `'Write your announcement or message...'` | Empty-state placeholder text. |
| `layout` | `'ribbon' \| 'flat'` | `'ribbon'` (or `'flat'` when `toolbar` is passed) | Toolbar layout mode. |
| `toolbar` | `ToolbarItem[]` | `DEFAULT_FLAT_TOOLBAR` | Tool list for flat toolbar mode. |
| `ribbonTabs` | `RibbonTabConfig[]` | `DEFAULT_RIBBON_TABS` | Custom tab & group definitions for ribbon mode. |
| `defaultTab` | `RibbonTabId` | `'home'` | Initially selected ribbon tab. |
| `customTools` | `CustomToolDefinition[]` | — | Register custom toolbar buttons/commands. |
| `theme` | `BuiltinThemeName \| 'light' \| 'dark'` | `'emerald-light'` | Built-in color theme preset. |
| `themeOverrides` | `EditorThemeTokens` | — | Override colors, backgrounds, icons, radius, spacing, fonts. |
| `width` / `height` / `minHeight` / `maxHeight` | `number \| string` | `'100%'` / `'auto'` / `'320px'` / `'none'` | Editor container & canvas dimensions. |
| `readOnly` / `disabled` | `boolean` | `false` | Read-only preview or disabled state. |
| `showStatusBar` | `boolean` | `true` | Toggle bottom word-count & shortcuts bar. |
| `maxLength` | `number` | — | Optional maximum character limit. |
| `outputFormat` | `'html' \| 'email-html' \| 'json' \| 'text'` | `'html'` | Controls the first argument passed to `onChange(value, meta)`. |
| `onImageUpload` | `(file: File) => Promise<UploadResult>` | — | Host upload handler for images (omitting enables URL-only mode). |
| `onFileUpload` | `(file: File) => Promise<UploadResult>` | — | Host upload handler for attachments (omitting enables URL-only mode). |
| `onChange` | `(value, meta) => void` | — | Fires on edits with sanitized `html`, `emailHtml`, `json`, `text`, `words`, `characters`. |
| `onReady` | `(editor) => void` | — | Fires when Tiptap initializes. |
| `onError` | `(error: Error) => void` | — | Fires on upload or URL validation errors. |
| `sanitizeOptions` | `SanitizeOptions` | — | Configure `allowDataImages`, `allowBlankTarget`, `extraAllowedTags`. |
| `emailHtmlOptions` | `EmailHtmlOptions` | — | Customize `maxWidth`, `outerBackground`, `cardBackground`, `accentColor`, `fontFamily`, etc. |

### Imperative Ref API (`RichTextEditorRef`)

`getHTML()`, `getEmailHTML(options?)`, `getJSON()`, `getText()`, `getWords()`, `getCharacters()`, `setContent(html, emitUpdate?)`, `clear()`, `focus()`, `undo()`, `redo()`, `insertLink(url, text?, openInNewTab?)`, `insertImage(src, alt?, width?)`, `insertFile({ url, name, size?, mimeType? })`, `insertTable(rows?, cols?, withHeaderRow?)`, `insertEmoticon(emoji)`, `getEditor()`.

---

## Security

- **DOMPurify Sanitization**: Applied on initial/controlled load, on paste (`transformPastedHTML`), and on every output (`onChange`, `getHTML()`, `getEmailHTML()`).
- **Strict Protocol & Style Allowlists**: Allows `http:`, `https:`, `mailto:`, `tel:`, and relative paths. Blocks `javascript:`, `vbscript:`, `data:text/html`, protocol-relative `//`, `image/svg+xml` data URIs, `<script>`, `<iframe>`, event handlers, and unsafe inline CSS declarations (`position: fixed`, `url(...)`, `expression()`).
- **Safe Links**: External links opened in a new tab always enforce `rel="noopener noreferrer nofollow"`.
- **Server-Side Reminder**: Always re-sanitize user-generated HTML on your backend before persisting or sending emails.

---

## Dependency Licenses

| Package | License |
| --- | --- |
| `@tiptap/*` (v3.35.3) | MIT |
| `dompurify` (v3.5.2) | MPL-2.0 OR Apache-2.0 |
| `lucide-react` (v1.96.0) | ISC |

---

## Local Development

```bash
npm install
npm run dev         # Start interactive playground
npm run typecheck   # Type-check app + library declarations
npm run lint        # Run ESLint
npm test            # Run Vitest suite
npm run build:lib   # Build dist/ (ESM, CJS, .d.ts, styles.css)
npm run build:demo  # Build dist-demo/ playground
```

To release a new version to npm (for example after updating `README.md` or `src/`):

```bash
# Push latest commits & docs/screenshots to GitHub first so npm README images load
git push origin main

# Bump version and publish (runs typecheck, lint, tests, and build:lib via prepublishOnly)
npm version patch
npm publish --access public
```
