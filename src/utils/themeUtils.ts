/**
 * ============================================================================
 * Tiruvannamalai Portal — Theme Settings & Design System Utilities
 * ============================================================================
 */

export type ThemePresetId = 
  | 'temple-green' 
  | 'royal-black-gold' 
  | 'premium-blue' 
  | 'terracotta-heritage' 
  | 'custom';

export interface ThemeSettings {
  presetId: ThemePresetId;
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  updatedAt?: any;
  updatedBy?: string;
}

export interface ThemePreset {
  id: Exclude<ThemePresetId, 'custom'>;
  name: string;
  description: string;
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
}

export const PREDEFINED_PRESETS: ThemePreset[] = [
  {
    id: 'temple-green',
    name: 'Temple Green — Default',
    description: 'Inspired by ancient sacred groves, bilateral temple tanks, and auspicious bilva leaves of Arunachala.',
    primaryColor: '#173D32',
    accentColor: '#C59A42',
    backgroundColor: '#FFFFFF'
  },
  {
    id: 'royal-black-gold',
    name: 'Royal Black & Gold',
    description: 'Deep stone basalt of the sanctum sanctorum paired with luminous polished brass and golden lamps.',
    primaryColor: '#171715',
    accentColor: '#C6A66B',
    backgroundColor: '#FFFFFF'
  },
  {
    id: 'premium-blue',
    name: 'Premium Blue',
    description: 'Serene dusk sky over Mount Arunachala during auspicious Pournami full moon pradakshina.',
    primaryColor: '#17365D',
    accentColor: '#D2AA62',
    backgroundColor: '#FFFFFF'
  },
  {
    id: 'terracotta-heritage',
    name: 'Terracotta Heritage',
    description: 'Warm earthen courtyard tiles, agni lingam fire element, and heritage Chettinad architecture.',
    primaryColor: '#6B3828',
    accentColor: '#B98A58',
    backgroundColor: '#FFFFFF'
  }
];

export const DEFAULT_THEME: ThemeSettings = {
  presetId: 'temple-green',
  primaryColor: '#173D32',
  accentColor: '#C59A42',
  backgroundColor: '#FFFFFF'
};

/**
 * Validates a six-digit hex color with or without leading #
 */
export function isValidHex(hex: string): boolean {
  if (!hex || typeof hex !== 'string') return false;
  const clean = hex.trim().replace(/^#/, '');
  return /^[0-9A-Fa-f]{6}$/.test(clean);
}

/**
 * Normalizes hex to uppercase with leading #
 */
export function normalizeHex(hex: string): string {
  if (!hex || typeof hex !== 'string') return '#000000';
  let clean = hex.trim();
  if (!clean.startsWith('#')) {
    clean = `#${clean}`;
  }
  return clean.toUpperCase();
}

/**
 * Converts hex to RGB tuple
 */
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  if (!isValidHex(hex)) return null;
  const clean = hex.trim().replace(/^#/, '');
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

/**
 * Calculates relative luminance according to WCAG 2.1
 */
export function getLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const a = [rgb.r, rgb.g, rgb.b].map(v => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

/**
 * Calculates contrast ratio between two hex colors (1:1 to 21:1)
 */
export function getContrastRatio(hex1: string, hex2: string): number {
  if (!isValidHex(hex1) || !isValidHex(hex2)) return 1;
  const lum1 = getLuminance(hex1);
  const lum2 = getLuminance(hex2);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return Number(((brightest + 0.05) / (darkest + 0.05)).toFixed(2));
}

/**
 * Evaluates WCAG AA contrast compliance
 */
export function getContrastStatus(bgHex: string, textHex: string): {
  ratio: number;
  passesAA: boolean;
  passesAALarge: boolean;
} {
  const ratio = getContrastRatio(bgHex, textHex);
  return {
    ratio,
    passesAA: ratio >= 4.5,
    passesAALarge: ratio >= 3.0
  };
}

/**
 * Automatically chooses accessible text color (#FFFFFF or #111418) for any given background
 */
export function getAccessibleTextColor(bgHex: string): string {
  if (!isValidHex(bgHex)) return '#FFFFFF';
  const contrastWithWhite = getContrastRatio(bgHex, '#FFFFFF');
  const contrastWithDark = getContrastRatio(bgHex, '#111418');
  return contrastWithWhite >= contrastWithDark ? '#FFFFFF' : '#111418';
}

/**
 * Derives complementary surface, text, and border tokens
 */
export function deriveThemeTokens(theme: ThemeSettings) {
  const primary = normalizeHex(theme.primaryColor);
  const accent = normalizeHex(theme.accentColor);
  let bg = normalizeHex(theme.backgroundColor);

  const bgLum = getLuminance(bg);
  const isLightBg = bgLum > 0.45;

  if (isLightBg) {
    bg = '#FFFFFF';
  }

  const textColor = isLightBg ? '#14171E' : '#FFFFFF';
  const textMuted = isLightBg ? '#4B5565' : '#94A3B8';
  const surfaceColor = isLightBg ? '#FFFFFF' : '#1B1F27';
  const borderColor = isLightBg ? '#E5E7EB' : 'rgba(255, 255, 255, 0.12)';

  const primaryContrast = getAccessibleTextColor(primary);
  const accentContrast = getAccessibleTextColor(accent);

  return {
    primary,
    accent,
    bg,
    textColor,
    textMuted,
    surfaceColor,
    borderColor,
    primaryContrast,
    accentContrast,
    isLightBg
  };
}

/**
 * Injects CSS custom properties into document.documentElement.style
 */
export function applyThemeToDocument(theme: ThemeSettings): void {
  if (typeof document === 'undefined') return;

  const tokens = deriveThemeTokens(theme);
  const root = document.documentElement;

  // Active theme specification variables
  root.style.setProperty('--color-primary', tokens.primary);
  root.style.setProperty('--color-accent', tokens.accent);
  root.style.setProperty('--color-background', tokens.bg);
  root.style.setProperty('--color-text', tokens.textColor);
  root.style.setProperty('--color-text-muted', tokens.textMuted);
  root.style.setProperty('--color-surface', tokens.surfaceColor);
  root.style.setProperty('--color-border', tokens.borderColor);
  root.style.setProperty('--color-primary-contrast', tokens.primaryContrast);
  root.style.setProperty('--color-accent-contrast', tokens.accentContrast);

  // Harmonize with portal's main UI design system
  root.style.setProperty('--theme-primary', tokens.primary);
  root.style.setProperty('--theme-accent', tokens.accent);
  root.style.setProperty('--theme-bg', tokens.bg);
  root.style.setProperty('--theme-surface', tokens.surfaceColor);
  root.style.setProperty('--theme-border', tokens.borderColor);
}
