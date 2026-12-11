/**
 * Motor WCAG 2.2 de luminância relativa e razão de contraste.
 * Usado tanto na suíte automatizada de testes (gate de cada Épico)
 * quanto ao vivo no Inspetor de Tokens do Workbench.
 */

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export function hexToRgb(hex: string): RgbColor {
  const normalized = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    throw new Error(`Invalid 6-digit hex color: "${hex}"`);
  }
  return {
    r: Number.parseInt(normalized.slice(0, 2), 16),
    g: Number.parseInt(normalized.slice(2, 4), 16),
    b: Number.parseInt(normalized.slice(4, 6), 16),
  };
}

function channelToLinear(channel8Bit: number): number {
  const srgb = channel8Bit / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

/**
 * Luminância relativa WCAG 2.x (0 = preto puro, 1 = branco puro).
 */
export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const R = channelToLinear(r);
  const G = channelToLinear(g);
  const B = channelToLinear(b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

/**
 * Razão de contraste WCAG 2.x entre dois hex (1.0 a 21.0).
 */
export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const lumA = relativeLuminance(foregroundHex);
  const lumB = relativeLuminance(backgroundHex);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

export type WcagLevel = 'AAA' | 'AA' | 'AA Large / UI' | 'Fail';

export function evaluateWcagContrast(fgHex: string, bgHex: string): {
  ratio: number;
  formatted: string;
  passesNormalAA: boolean;
  passesNormalAAA: boolean;
  passesLargeOrUiAA: boolean;
  level: WcagLevel;
} {
  const ratio = contrastRatio(fgHex, bgHex);
  const rounded = Math.round(ratio * 100) / 100;
  const passesNormalAAA = ratio >= 7.0;
  const passesNormalAA = ratio >= 4.5;
  const passesLargeOrUiAA = ratio >= 3.0;

  let level: WcagLevel = 'Fail';
  if (passesNormalAAA) level = 'AAA';
  else if (passesNormalAA) level = 'AA';
  else if (passesLargeOrUiAA) level = 'AA Large / UI';

  return {
    ratio: rounded,
    formatted: `${rounded.toFixed(2)}:1`,
    passesNormalAA,
    passesNormalAAA,
    passesLargeOrUiAA,
    level,
  };
}
