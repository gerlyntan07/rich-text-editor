import react from '@vitejs/plugin-react';
import { copyFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: false,
  plugins: [
    react(),
    {
      name: 'copy-editor-styles',
      closeBundle() {
        const outDir = resolve(import.meta.dirname, 'dist');
        mkdirSync(outDir, { recursive: true });
        copyFileSync(
          resolve(import.meta.dirname, 'src/lib/styles.css'),
          resolve(outDir, 'styles.css')
        );
      },
    },
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    cssCodeSplit: false,
    lib: {
      entry: resolve(import.meta.dirname, 'src/lib/index.ts'),
      name: 'RichTextEditor',
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'index.js' : 'index.cjs'),
    },
    rolldownOptions: {
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        /^@tiptap\//,
        'dompurify',
        'lucide-react',
      ],
    },
  },
});
