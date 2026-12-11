'use client';
import { type CSSProperties, type ReactNode } from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';

/* ==========================================================================
   1. EYEBROW CHIP (ref01 `[Financial]`, ref03, ref04)
   ========================================================================== */
export type EyebrowChipTone = 'default' | 'mint' | 'lime' | 'on-dark';

export interface EyebrowChipProps {
  children: ReactNode;
  tone?: EyebrowChipTone;
  /** Envolve o texto com colchetes técnicos `[TEXTO]` estilo ref01 */
  bracketed?: boolean;
  /** Exibe ponto indicador sólido antes do rótulo */
  dot?: boolean;
  icon?: ReactNode;
  style?: CSSProperties;
}

export function EyebrowChip({
  children,
  tone = 'default',
  bracketed = false,
  dot = false,
  icon,
  style,
}: EyebrowChipProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';

  const getToneStyle = (): { bg: string; border: string; fg: string; dotColor: string } => {
    // Lime (Q3, 10/12/2026): só no CTA e numa cápsula por bloco — o eyebrow não é nenhum dos dois.
    if (tone === 'on-dark') {
      return {
        bg: withAlpha(SYNTAXIS_PALETTE.grove[500], 0.16),
        border: withAlpha(SYNTAXIS_PALETTE.grove[300], 0.32),
        fg: SYNTAXIS_PALETTE.grove[100],
        dotColor: SYNTAXIS_PALETTE.grove[300],
      };
    }
    if (tone === 'lime') {
      return {
        bg: SYNTAXIS_PALETTE.lime[500],
        border: SYNTAXIS_PALETTE.lime[500],
        fg: SYNTAXIS_PALETTE.neutral.ink,
        dotColor: SYNTAXIS_PALETTE.forest[700],
      };
    }
    if (tone === 'mint') {
      return isDark
        ? {
            bg: withAlpha(SYNTAXIS_PALETTE.grove[500], 0.16),
            border: withAlpha(SYNTAXIS_PALETTE.grove[300], 0.32),
            fg: SYNTAXIS_PALETTE.grove[100],
            dotColor: SYNTAXIS_PALETTE.grove[300],
          }
        : {
            bg: SYNTAXIS_PALETTE.neutral.mint,
            border: withAlpha(SYNTAXIS_PALETTE.forest[500], 0.22),
            fg: SYNTAXIS_PALETTE.forest[700],
            dotColor: SYNTAXIS_PALETTE.forest[500],
          };
    }
    return isDark
      ? {
          bg: SYNTAXIS_INK_SCALE[800],
          border: SYNTAXIS_INK_SCALE[700],
          fg: SYNTAXIS_PALETTE.grove[300],
          dotColor: SYNTAXIS_PALETTE.grove[300],
        }
      : {
          bg: SYNTAXIS_PALETTE.neutral.white,
          border: SYNTAXIS_PALETTE.neutral.mist,
          fg: SYNTAXIS_PALETTE.forest[700],
          dotColor: SYNTAXIS_PALETTE.grove[500],
        };
  };

  const t = getToneStyle();

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.4rem',
        padding: '0.32rem 0.78rem',
        borderRadius: 'var(--stx-radius-pill)',
        backgroundColor: t.bg,
        border: `1px solid ${t.border}`,
        color: t.fg,
        fontFamily: 'var(--stx-font-data)',
        fontSize: '0.75rem',
        fontWeight: 500,
        letterSpacing: '0.09em',
        textTransform: 'uppercase',
        lineHeight: 1,
        ...style,
      }}
    >
      {dot && (
        <span
          aria-hidden="true"
          style={{
            width: '6px',
            height: '6px',
            borderRadius: 'var(--stx-radius-pill)',
            backgroundColor: t.dotColor,
            flexShrink: 0,
          }}
        />
      )}
      {icon && (
        <span className="stx-inline-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="stx-chip-label">{bracketed ? `[${children}]` : children}</span>
    </span>
  );
}

/* ==========================================================================
   2. CAPSULE HIGHLIGHT (ref03 `[Banking]` palavra encapsulada no título)
   ========================================================================== */
export type CapsuleHighlightTone = 'lime' | 'mint' | 'grove-dark';

export interface CapsuleHighlightProps {
  children: ReactNode;
  tone?: CapsuleHighlightTone;
  style?: CSSProperties;
}

export function CapsuleHighlight({
  children,
  tone = 'lime',
  style,
}: CapsuleHighlightProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';

  const getCapsuleColors = () => {
    if (tone === 'grove-dark') {
      return {
        bg: withAlpha(SYNTAXIS_PALETTE.lime[500], 0.16),
        border: SYNTAXIS_PALETTE.lime[300],
        fg: SYNTAXIS_PALETTE.lime[300],
      };
    }
    if (tone === 'mint') {
      return isDark
        ? {
            bg: withAlpha(SYNTAXIS_PALETTE.grove[500], 0.2),
            border: SYNTAXIS_PALETTE.grove[300],
            fg: SYNTAXIS_PALETTE.grove[100],
          }
        : {
            bg: SYNTAXIS_PALETTE.neutral.mint,
            border: SYNTAXIS_PALETTE.forest[500],
            fg: SYNTAXIS_PALETTE.forest[700],
          };
    }
    // lime solid capsule — Ink text passes 13.4:1 AAA in both Light and Dark!
    return {
      bg: SYNTAXIS_PALETTE.lime[500],
      border: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[500],
      fg: SYNTAXIS_PALETTE.neutral.ink,
    };
  };

  const c = getCapsuleColors();

  return (
    <span
      style={{
        display: 'inline-block',
        paddingInline: '0.48em',
        paddingBlock: '0.07em 0.11em',
        borderRadius: 'var(--stx-radius-pill)',
        backgroundColor: c.bg,
        border: `1.5px solid ${c.border}`,
        color: c.fg,
        lineHeight: 1.06,
        verticalAlign: 'baseline',
        ...style,
      }}
    >
      {children}
    </span>
  );
}

/* ==========================================================================
   3. DUAL-TONE HEADING (ref02 Forest+Ink, ref04 Ink+Slate)
   ========================================================================== */
export type DualTonePalette = 'ink-slate' | 'forest-ink' | 'chalk-grove';

export interface DualToneHeadingProps {
  /** Nível semântico real h1–h4 (nunca div simulando título — Modern Web Guidance: accessibility) */
  level?: 1 | 2 | 3 | 4;
  lead: ReactNode;
  accent?: ReactNode;
  palette?: DualTonePalette;
  size?: 'hero' | 'section' | 'card';
  id?: string;
  tabIndex?: number;
  balance?: boolean;
  style?: CSSProperties;
}

const HEADING_SCALE = {
  hero: {
    fontSize: 'clamp(2rem, 1.45rem + 2.2vw, 3.25rem)',
    lineHeight: 1.15,
    letterSpacing: '-0.032em',
    fontWeight: 500,
  },
  section: {
    fontSize: 'clamp(1.5rem, 1.25rem + 1.1vw, 2.25rem)',
    lineHeight: 1.2,
    letterSpacing: '-0.025em',
    fontWeight: 500,
  },
  card: {
    fontSize: '1.25rem',
    lineHeight: 1.28,
    letterSpacing: '-0.018em',
    fontWeight: 600,
  },
} as const;

export function DualToneHeading({
  level = 2,
  lead,
  accent,
  palette = 'ink-slate',
  size = 'section',
  id,
  tabIndex,
  balance = true,
  style,
}: DualToneHeadingProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const scale = HEADING_SCALE[size];

  const resolveColors = (): { leadColor: string; accentColor: string } => {
    switch (palette) {
      case 'forest-ink':
        return isDark
          ? { leadColor: SYNTAXIS_PALETTE.grove[300], accentColor: SYNTAXIS_PALETTE.neutral.chalk }
          : { leadColor: SYNTAXIS_PALETTE.forest[500], accentColor: SYNTAXIS_PALETTE.neutral.ink };
      case 'chalk-grove':
        return {
          leadColor: SYNTAXIS_PALETTE.neutral.chalk,
          accentColor: SYNTAXIS_PALETTE.grove[300],
        };
      case 'ink-slate':
      default:
        return isDark
          ? { leadColor: SYNTAXIS_PALETTE.neutral.chalk, accentColor: SYNTAXIS_INK_SCALE[300] }
          : { leadColor: SYNTAXIS_PALETTE.neutral.ink, accentColor: SYNTAXIS_PALETTE.neutral.slate };
    }
  };

  const { leadColor, accentColor } = resolveColors();
  const TagName = `h${level}` as const;

  return (
    <TagName
      id={id}
      tabIndex={tabIndex}
      className={balance ? 'stx-heading stx-balance' : 'stx-heading'}
      style={{
        fontFamily: 'var(--stx-font-display)',
        fontSize: scale.fontSize,
        lineHeight: scale.lineHeight,
        letterSpacing: scale.letterSpacing,
        fontWeight: scale.fontWeight,
        margin: 0,
        color: leadColor,
        outline: tabIndex === -1 ? 'none' : undefined,
        ...style,
      }}
    >
      <span>{lead}</span>
      {accent != null && (
        <>
          {' '}
          <span style={{ color: accentColor }}>{accent}</span>
        </>
      )}
    </TagName>
  );
}

/* ==========================================================================
   4. MANIFESTO PARAGRAPH (ref04 AVVA Bank parágrafo editorial bicolor)
   ========================================================================== */
export interface ManifestoParagraphProps {
  lead: ReactNode;
  continuation?: ReactNode;
  onDarkSurface?: boolean;
  size?: 'md' | 'lg';
  style?: CSSProperties;
}

export function ManifestoParagraph({
  lead,
  continuation,
  onDarkSurface = false,
  size = 'lg',
  style,
}: ManifestoParagraphProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDarkContext = onDarkSurface || resolvedMode === 'dark';

  const primaryColor = isDarkContext ? SYNTAXIS_PALETTE.neutral.chalk : SYNTAXIS_PALETTE.neutral.ink;
  const secondaryColor = onDarkSurface
    ? SYNTAXIS_PALETTE.neutral.mint
    : isDarkContext
      ? SYNTAXIS_INK_SCALE[300]
      : SYNTAXIS_PALETTE.neutral.slate;

  return (
    <p
      className="stx-pretty"
      style={{
        margin: 0,
        fontFamily: 'var(--stx-font-body)',
        fontSize: size === 'lg' ? 'clamp(1.0625rem, 0.98rem + 0.35vw, 1.25rem)' : '0.96875rem',
        lineHeight: 1.62,
        letterSpacing: '-0.01em',
        color: primaryColor,
        ...style,
      }}
    >
      <span style={{ fontWeight: 500 }}>{lead}</span>
      {continuation != null && (
        <>
          {' '}
          <span style={{ color: secondaryColor, fontWeight: 400 }}>{continuation}</span>
        </>
      )}
    </p>
  );
}

/* ==========================================================================
   5. TABULAR METRIC (Métricas financeiras alinhadas com tabular-nums)
   ========================================================================== */
export interface TabularMetricProps {
  value: ReactNode;
  unit?: ReactNode;
  size?: 'sm' | 'md' | 'hero';
  mono?: boolean;
  style?: CSSProperties;
}

export function TabularMetric({
  value,
  unit,
  size = 'hero',
  mono = false,
  style,
}: TabularMetricProps) {
  const fontSize =
    size === 'hero'
      ? 'clamp(1.875rem, 1.5rem + 1.25vw, 2.625rem)'
      : size === 'md'
        ? '1.375rem'
        : '0.9375rem';

  return (
    <span
      className="stx-tabular"
      style={{
        display: 'inline-flex',
        alignItems: 'baseline',
        gap: '0.3rem',
        fontFamily: mono ? 'var(--stx-font-data)' : 'var(--stx-font-display)',
        fontSize,
        fontWeight: 600,
        lineHeight: 1.08,
        letterSpacing: mono ? '-0.01em' : '-0.03em',
        ...style,
      }}
    >
      <span>{value}</span>
      {unit != null && (
        <span
          style={{
            fontFamily: 'var(--stx-font-data)',
            fontSize: size === 'hero' ? '0.875rem' : '0.75rem',
            fontWeight: 500,
            letterSpacing: '0.02em',
            opacity: 0.85,
          }}
        >
          {unit}
        </span>
      )}
    </span>
  );
}
