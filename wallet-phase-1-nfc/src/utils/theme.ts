import type { CustomThemeConfig } from '../types';
import { defaultCustomTheme } from '../data/mockProfile';

export function getFontClass(fontFamily?: string): string {
  if (!fontFamily) return 'font-outfit';
  const name = fontFamily.toLowerCase();
  if (name.includes('playfair')) return 'font-playfair';
  if (name.includes('fira')) return 'font-firacode';
  if (name.includes('inter')) return 'font-inter';
  if (name.includes('roboto')) return 'font-roboto';
  return 'font-outfit';
}

export function hexToRgba(hex: string, alpha: number): string {
  if (!hex || typeof hex !== 'string' || !hex.startsWith('#')) {
    return `rgba(56, 189, 248, ${alpha})`;
  }
  const cleanHex = hex.replace('#', '');
  let r = 56, g = 189, b = 248;
  
  if (cleanHex.length === 3) {
    r = parseInt(cleanHex[0] + cleanHex[0], 16);
    g = parseInt(cleanHex[1] + cleanHex[1], 16);
    b = parseInt(cleanHex[2] + cleanHex[2], 16);
  } else if (cleanHex.length >= 6) {
    r = parseInt(cleanHex.slice(0, 2), 16);
    g = parseInt(cleanHex.slice(2, 4), 16);
    b = parseInt(cleanHex.slice(4, 6), 16);
  }
  
  return `rgba(${r || 56}, ${g || 189}, ${b || 248}, ${alpha})`;
}

export function getCustomThemeStyles(customTheme?: CustomThemeConfig): React.CSSProperties {
  const theme = { ...defaultCustomTheme, ...(customTheme || {}) };
  return {
    backgroundColor: theme.backgroundColor,
    color: theme.textColor,
    borderRadius: theme.borderRadius || '24px',
    backdropFilter: theme.glassmorphism ? 'blur(20px)' : 'none',
    WebkitBackdropFilter: theme.glassmorphism ? 'blur(20px)' : 'none',
    '--custom-primary': theme.primaryColor,
    '--custom-secondary': theme.secondaryColor,
    '--custom-primary-alpha': hexToRgba(theme.primaryColor, 0.25),
    '--custom-secondary-alpha': hexToRgba(theme.secondaryColor, 0.25),
    '--custom-primary-border': hexToRgba(theme.primaryColor, 0.4),
    '--custom-primary-shadow': hexToRgba(theme.primaryColor, 0.35),
  } as React.CSSProperties;
}
