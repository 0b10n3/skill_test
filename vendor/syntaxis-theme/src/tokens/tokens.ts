// SSOT: o arquivo de tokens da marca (brand/tokens). O pack:theme copia o JSON para dentro do pacote.
import rawTokens from './syntaxis.tokens.runtime.json';

export type ResolvedThemeMode = 'light' | 'dark';
export type ThemePreference = 'system' | 'light' | 'dark';

/**
 * Paleta primitiva canônica Syntaxis, lida de brand/tokens/syntaxis.tokens.json.
 */
export const SYNTAXIS_PALETTE = {
  forest: {
    100: rawTokens.color.forest['100'].$value,
    300: rawTokens.color.forest['300'].$value,
    500: rawTokens.color.forest['500'].$value,
    700: rawTokens.color.forest['700'].$value,
    900: rawTokens.color.forest['900'].$value,
  },
  grove: {
    100: rawTokens.color.grove['100'].$value,
    300: rawTokens.color.grove['300'].$value,
    500: rawTokens.color.grove['500'].$value,
    700: rawTokens.color.grove['700'].$value,
    900: rawTokens.color.grove['900'].$value,
  },
  lime: {
    100: rawTokens.color.lime['100'].$value,
    300: rawTokens.color.lime['300'].$value,
    500: rawTokens.color.lime['500'].$value,
    700: rawTokens.color.lime['700'].$value,
    900: rawTokens.color.lime['900'].$value,
  },
  neutral: {
    chalk: rawTokens.color.neutral.chalk.$value,
    ink: rawTokens.color.neutral.ink.$value,
    slate: rawTokens.color.neutral.slate.$value,
    mint: rawTokens.color.neutral.mint.$value,
    mist: rawTokens.color.neutral.mist.$value,
    deepForest: rawTokens.color.neutral.deepForest.$value,
    white: rawTokens.color.neutral.white.$value,
  },
  semantic: {
    success: rawTokens.color.semantic.success.$value,
    error: rawTokens.color.semantic.error.$value,
    errorText: rawTokens.color.semantic.errorText.$value,
    warning: rawTokens.color.semantic.warning.$value,
    info: rawTokens.color.semantic.info.$value,
    progressBar: rawTokens.color.grove['500'].$value,
    progressTrack: rawTokens.color.neutral.mist.$value,
  },
} as const;

/**
 * Cor de token com transparência. É o único caminho para uma cor translúcida no
 * DS: o gate (`audit:palette`) reprova `rgb(`/`rgba(` escritos à mão fora de
 * `tokens/`. Devolve `rgba()` calculado — Ant Design e ECharts precisam de cor
 * resolvida (não entendem `var()` nem `color-mix()`). No CSS use
 * `color-mix(in oklab, var(--stx-…) N%, transparent)`.
 */
export function withAlpha(hex: string, alpha: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/**
 * Escala tonal neutra de Ink para hierarquia de superfícies em Dark Mode.
 */
export const SYNTAXIS_INK_SCALE = {
  950: rawTokens.color.inkScale['950'].$value, // #0C0C0B
  900: SYNTAXIS_PALETTE.neutral.ink, // #141414 (Ink canônico)
  850: rawTokens.color.inkScale['850'].$value, // #1D1D1C
  800: rawTokens.color.inkScale['800'].$value, // #242423
  750: rawTokens.color.inkScale['750'].$value, // #2A2A28
  700: rawTokens.color.inkScale['700'].$value, // #323230
  400: rawTokens.color.inkScale['400'].$value, // #7A7A75
  300: rawTokens.color.inkScale['300'].$value, // #A3A39E
} as const;

/**
 * Rampas semânticas de superfície e primeiro plano auditadas (>= 4.5:1 WCAG AA)
 * para Tags, Alert Banners, Deltas e Estados em Light e Dark Mode (Ink #141414),
 * evitando qualquer literal hexadecimal hardcoded nos componentes.
 */
export const SYNTAXIS_SEMANTIC_TINTS = {
  success: {
    darkFg: '#86EFAC',
  },
  warning: {
    lightBg: '#FEF3C7',
    lightSubtleBg: '#FFFBEB',
    lightFg: '#92400E',
    darkFg: '#FCD34D',
  },
  error: {
    lightBg: '#FEE2E2',
    lightSubtleBg: '#FEF2F2',
    darkFg: '#FCA5A5',
  },
  info: {
    lightBg: '#DBEAFE',
    lightSubtleBg: '#EFF6FF',
    lightFg: '#1E40AF',
    darkFg: '#93C5FD',
  },
} as const;

export interface SemanticThemeTokens {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  accent: string;
  accentForeground: string;
  muted: string;
  mutedForeground: string;
  destructive: string;
  destructiveForeground: string;
  errorText: string;
  achievementForeground: string;
  linkForeground: string;
  attentionText: string;
  border: string;
  controlBorderStrong: string;
  input: string;
  ring: string;
}

export const SYNTAXIS_SEMANTIC_THEME: Record<ResolvedThemeMode, SemanticThemeTokens> = {
  light: {
    background: SYNTAXIS_PALETTE.neutral.chalk,
    foreground: SYNTAXIS_PALETTE.neutral.ink,
    card: SYNTAXIS_PALETTE.neutral.white,
    cardForeground: SYNTAXIS_PALETTE.neutral.ink,
    popover: SYNTAXIS_PALETTE.neutral.white,
    popoverForeground: SYNTAXIS_PALETTE.neutral.ink,
    primary: SYNTAXIS_PALETTE.forest[500],
    primaryForeground: SYNTAXIS_PALETTE.neutral.chalk,
    secondary: SYNTAXIS_PALETTE.grove[700],
    secondaryForeground: SYNTAXIS_PALETTE.neutral.chalk,
    accent: SYNTAXIS_PALETTE.lime[500],
    accentForeground: SYNTAXIS_PALETTE.neutral.ink,
    muted: SYNTAXIS_PALETTE.neutral.mint,
    mutedForeground: SYNTAXIS_PALETTE.neutral.slate,
    destructive: SYNTAXIS_PALETTE.semantic.error,
    destructiveForeground: SYNTAXIS_PALETTE.neutral.chalk,
    errorText: SYNTAXIS_PALETTE.semantic.errorText,
    achievementForeground: SYNTAXIS_PALETTE.lime[900],
    linkForeground: SYNTAXIS_PALETTE.forest[500],
    attentionText: SYNTAXIS_PALETTE.lime[700],
    border: SYNTAXIS_PALETTE.neutral.mist,
    controlBorderStrong: SYNTAXIS_PALETTE.neutral.slate,
    input: SYNTAXIS_PALETTE.neutral.mist,
    ring: SYNTAXIS_PALETTE.forest[500],
  },
  dark: {
    background: SYNTAXIS_INK_SCALE[900], // #141414 (Ink canônico aprovado como canvas Dark Mode)
    foreground: SYNTAXIS_PALETTE.neutral.chalk,
    card: SYNTAXIS_INK_SCALE[850], // #1D1D1C (Card Bento elevado)
    cardForeground: SYNTAXIS_PALETTE.neutral.chalk,
    popover: SYNTAXIS_INK_SCALE[800], // #242423 (Popover / Topbar flutuante)
    popoverForeground: SYNTAXIS_PALETTE.neutral.chalk,
    primary: SYNTAXIS_PALETTE.grove[700],
    primaryForeground: SYNTAXIS_PALETTE.neutral.chalk,
    secondary: SYNTAXIS_PALETTE.neutral.mint,
    secondaryForeground: SYNTAXIS_PALETTE.forest[500],
    accent: SYNTAXIS_PALETTE.lime[500],
    accentForeground: SYNTAXIS_PALETTE.neutral.ink,
    muted: SYNTAXIS_INK_SCALE[750], // #2A2A28
    mutedForeground: SYNTAXIS_INK_SCALE[300], // #A3A39E
    destructive: rawTokens.color.theme.darkData.destructive.$value,
    destructiveForeground: SYNTAXIS_PALETTE.neutral.chalk,
    errorText: rawTokens.color.theme.darkData.errorText.$value,
    achievementForeground: SYNTAXIS_PALETTE.lime[100],
    linkForeground: SYNTAXIS_PALETTE.grove[500],
    attentionText: SYNTAXIS_PALETTE.lime[300],
    border: SYNTAXIS_INK_SCALE[700], // #323230
    controlBorderStrong: SYNTAXIS_INK_SCALE[400], // #7A7A75 (>= 3:1 WCAG 1.4.11)
    input: SYNTAXIS_INK_SCALE[400], // = brand color.theme.darkData.input (4,27:1)
    ring: SYNTAXIS_PALETTE.grove[500],
  },
};

export function resolveSemanticTokens(mode: ResolvedThemeMode): SemanticThemeTokens {
  return SYNTAXIS_SEMANTIC_THEME[mode];
}

export const SYNTAXIS_TYPOGRAPHY = {
  fontFamily: {
    display: rawTokens.typography.fontFamily.display.$value.join(', '),
    body: rawTokens.typography.fontFamily.body.$value.join(', '),
    data: rawTokens.typography.fontFamily.data.$value.join(', '),
  },
  fontWeight: {
    regular: rawTokens.typography.fontWeight.regular.$value,
    medium: rawTokens.typography.fontWeight.medium.$value,
    semibold: rawTokens.typography.fontWeight.semibold.$value,
    bold: rawTokens.typography.fontWeight.bold.$value,
  },
  scale: rawTokens.typography.scale,
} as const;

export const SYNTAXIS_RADIUS = {
  none: 0,
  xs: 6,
  sm: 10,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  pill: 9999,
} as const;

export const SYNTAXIS_ELEVATION = {
  none: rawTokens.elevation.none.$value,
  xs: rawTokens.elevation.xs.$value,
  sm: rawTokens.elevation.sm.$value,
  md: rawTokens.elevation.md.$value,
  floating: rawTokens.elevation.floating.$value,
} as const;

export const SYNTAXIS_SPACING = {
  '2xs': 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
  '4xl': 96,
} as const;

export const SYNTAXIS_RAW_TOKENS = rawTokens;
