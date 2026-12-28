import type { CSSProperties } from 'react';
import type { BuiltinThemeName, EditorThemeTokens } from '../types';

export const BUILTIN_THEMES: Record<BuiltinThemeName, Required<EditorThemeTokens>> = {
  'emerald-light': {
    ribbonBg: '#1b6b46',
    ribbonText: '#e6f4ec',
    ribbonActiveBg: '#ffffff',
    ribbonActiveText: '#144d32',
    toolbarBg: '#ffffff',
    toolbarBorder: '#e5e7eb',
    toolbarLabel: '#6b7280',
    iconColor: '#374151',
    iconHoverBg: '#f3f4f6',
    iconActiveBg: '#e1f2e9',
    iconActiveColor: '#145a3a',
    accent: '#1b6b46',
    accentHover: '#155437',
    accentSoft: '#e6f4ec',
    surfaceBg: '#ffffff',
    surfaceMutedBg: '#f9fafb',
    editorBg: '#ffffff',
    editorText: '#18181b',
    editorMuted: '#6b7280',
    border: '#e5e7eb',
    borderStrong: '#d1d5db',
    statusBarBg: '#f9fafb',
    statusBarText: '#6b7280',
    popoverBg: '#ffffff',
    popoverShadow: '0 14px 36px rgba(15, 23, 42, 0.14), 0 2px 8px rgba(15, 23, 42, 0.08)',
    danger: '#dc2626',
    dangerSoft: '#fef2f2',
    radius: '10px',
    radiusSm: '6px',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    editorFontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    editorFontSize: '15px',
    editorPadding: '28px 36px',
    spacing: '8px',
    width: '100%',
    height: 'auto',
    minHeight: '320px',
    maxHeight: 'none',
    focusRing: '0 0 0 2px rgba(27, 107, 70, 0.25)',
  },
  'ocean-light': {
    ribbonBg: '#0f4c81',
    ribbonText: '#e0f2fe',
    ribbonActiveBg: '#ffffff',
    ribbonActiveText: '#0c3a63',
    toolbarBg: '#ffffff',
    toolbarBorder: '#e2e8f0',
    toolbarLabel: '#64748b',
    iconColor: '#334155',
    iconHoverBg: '#f1f5f9',
    iconActiveBg: '#e0f2fe',
    iconActiveColor: '#0369a1',
    accent: '#0284c7',
    accentHover: '#0369a1',
    accentSoft: '#e0f2fe',
    surfaceBg: '#ffffff',
    surfaceMutedBg: '#f8fafc',
    editorBg: '#ffffff',
    editorText: '#0f172a',
    editorMuted: '#64748b',
    border: '#e2e8f0',
    borderStrong: '#cbd5e1',
    statusBarBg: '#f8fafc',
    statusBarText: '#64748b',
    popoverBg: '#ffffff',
    popoverShadow: '0 14px 36px rgba(15, 23, 42, 0.14), 0 2px 8px rgba(15, 23, 42, 0.08)',
    danger: '#dc2626',
    dangerSoft: '#fef2f2',
    radius: '10px',
    radiusSm: '6px',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    editorFontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    editorFontSize: '15px',
    editorPadding: '28px 36px',
    spacing: '8px',
    width: '100%',
    height: 'auto',
    minHeight: '320px',
    maxHeight: 'none',
    focusRing: '0 0 0 2px rgba(2, 132, 199, 0.25)',
  },
  'neutral-light': {
    ribbonBg: '#18181b',
    ribbonText: '#e4e4e7',
    ribbonActiveBg: '#ffffff',
    ribbonActiveText: '#18181b',
    toolbarBg: '#fafafa',
    toolbarBorder: '#e4e4e7',
    toolbarLabel: '#71717a',
    iconColor: '#3f3f46',
    iconHoverBg: '#ececef',
    iconActiveBg: '#e4e4e7',
    iconActiveColor: '#09090b',
    accent: '#27272a',
    accentHover: '#18181b',
    accentSoft: '#f4f4f5',
    surfaceBg: '#ffffff',
    surfaceMutedBg: '#fafafa',
    editorBg: '#ffffff',
    editorText: '#18181b',
    editorMuted: '#71717a',
    border: '#e4e4e7',
    borderStrong: '#d4d4d8',
    statusBarBg: '#fafafa',
    statusBarText: '#71717a',
    popoverBg: '#ffffff',
    popoverShadow: '0 14px 36px rgba(9, 9, 11, 0.14), 0 2px 8px rgba(9, 9, 11, 0.08)',
    danger: '#dc2626',
    dangerSoft: '#fef2f2',
    radius: '8px',
    radiusSm: '5px',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    editorFontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    editorFontSize: '15px',
    editorPadding: '28px 36px',
    spacing: '8px',
    width: '100%',
    height: 'auto',
    minHeight: '320px',
    maxHeight: 'none',
    focusRing: '0 0 0 2px rgba(24, 24, 27, 0.2)',
  },
  'slate-dark': {
    ribbonBg: '#0b1220',
    ribbonText: '#94a3b8',
    ribbonActiveBg: '#162033',
    ribbonActiveText: '#f8fafc',
    toolbarBg: '#162033',
    toolbarBorder: '#24324a',
    toolbarLabel: '#94a3b8',
    iconColor: '#cbd5e1',
    iconHoverBg: '#1e2c44',
    iconActiveBg: '#144d38',
    iconActiveColor: '#6ee7b7',
    accent: '#10b981',
    accentHover: '#34d399',
    accentSoft: 'rgba(16, 185, 129, 0.18)',
    surfaceBg: '#0f172a',
    surfaceMutedBg: '#162033',
    editorBg: '#0f172a',
    editorText: '#e2e8f0',
    editorMuted: '#94a3b8',
    border: '#24324a',
    borderStrong: '#334155',
    statusBarBg: '#111a2c',
    statusBarText: '#94a3b8',
    popoverBg: '#162033',
    popoverShadow: '0 18px 42px rgba(0, 0, 0, 0.52), 0 4px 12px rgba(0, 0, 0, 0.35)',
    danger: '#f87171',
    dangerSoft: 'rgba(248, 113, 113, 0.16)',
    radius: '10px',
    radiusSm: '6px',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    editorFontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    editorFontSize: '15px',
    editorPadding: '28px 36px',
    spacing: '8px',
    width: '100%',
    height: 'auto',
    minHeight: '320px',
    maxHeight: 'none',
    focusRing: '0 0 0 2px rgba(16, 185, 129, 0.32)',
  },
};

const TOKEN_TO_CSS_VAR: Record<keyof EditorThemeTokens, string> = {
  ribbonBg: '--rte-ribbon-bg',
  ribbonText: '--rte-ribbon-text',
  ribbonActiveBg: '--rte-ribbon-active-bg',
  ribbonActiveText: '--rte-ribbon-active-text',
  toolbarBg: '--rte-toolbar-bg',
  toolbarBorder: '--rte-toolbar-border',
  toolbarLabel: '--rte-toolbar-label',
  iconColor: '--rte-icon-color',
  iconHoverBg: '--rte-icon-hover-bg',
  iconActiveBg: '--rte-icon-active-bg',
  iconActiveColor: '--rte-icon-active-color',
  accent: '--rte-accent',
  accentHover: '--rte-accent-hover',
  accentSoft: '--rte-accent-soft',
  surfaceBg: '--rte-surface-bg',
  surfaceMutedBg: '--rte-surface-muted-bg',
  editorBg: '--rte-editor-bg',
  editorText: '--rte-editor-text',
  editorMuted: '--rte-editor-muted',
  border: '--rte-border',
  borderStrong: '--rte-border-strong',
  statusBarBg: '--rte-status-bg',
  statusBarText: '--rte-status-text',
  popoverBg: '--rte-popover-bg',
  popoverShadow: '--rte-popover-shadow',
  danger: '--rte-danger',
  dangerSoft: '--rte-danger-soft',
  radius: '--rte-radius',
  radiusSm: '--rte-radius-sm',
  fontFamily: '--rte-font-family',
  editorFontFamily: '--rte-editor-font-family',
  editorFontSize: '--rte-editor-font-size',
  editorPadding: '--rte-editor-padding',
  spacing: '--rte-spacing',
  width: '--rte-width',
  height: '--rte-height',
  minHeight: '--rte-min-height',
  maxHeight: '--rte-max-height',
  focusRing: '--rte-focus-ring',
};

export function resolveThemeName(theme?: BuiltinThemeName | 'light' | 'dark'): BuiltinThemeName {
  if (!theme || theme === 'light') return 'emerald-light';
  if (theme === 'dark') return 'slate-dark';
  return BUILTIN_THEMES[theme] ? theme : 'emerald-light';
}

export function normalizeDimension(value?: number | string): string | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  return typeof value === 'number' ? `${value}px` : value;
}

/**
 * Merges a built-in theme preset, user `themeOverrides`, and dimension props
 * into a React inline `style` object containing `--rte-*` CSS custom properties.
 */
export function buildThemeStyle(
  theme?: BuiltinThemeName | 'light' | 'dark',
  overrides?: EditorThemeTokens,
  dimensions?: {
    width?: number | string;
    height?: number | string;
    minHeight?: number | string;
    maxHeight?: number | string;
  }
): CSSProperties {
  const resolved = BUILTIN_THEMES[resolveThemeName(theme)];
  const merged: EditorThemeTokens = {
    ...resolved,
    ...overrides,
  };

  if (dimensions?.width !== undefined) merged.width = normalizeDimension(dimensions.width);
  if (dimensions?.height !== undefined) merged.height = normalizeDimension(dimensions.height);
  if (dimensions?.minHeight !== undefined) merged.minHeight = normalizeDimension(dimensions.minHeight);
  if (dimensions?.maxHeight !== undefined) merged.maxHeight = normalizeDimension(dimensions.maxHeight);

  const style: Record<string, string> = {};
  for (const key of Object.keys(TOKEN_TO_CSS_VAR) as Array<keyof EditorThemeTokens>) {
    const val = merged[key];
    if (val !== undefined && val !== '') {
      style[TOKEN_TO_CSS_VAR[key]] = val;
    }
  }
  return style as CSSProperties;
}
