'use client';
import { ArrowUpRight } from 'lucide-react';
import { type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_RADIUS,
  withAlpha,
  type ResolvedThemeMode,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';

/**
 * Os 6 tons canônicos de superfície Bento do Syntaxis Design System:
 * 1. `white`      — Elevado adaptativo (#FFFFFF Light / #1D1D1C Ink-850 Dark)
 * 2. `chalk`      — Editorial neutro quente (#F7F7F5 Light / #242423 Ink-800 Dark)
 * 3. `mint`       — Botânico tátil suave (#E6F4EE com texto Ink #141414 e acento Forest-700)
 * 4. `deepForest` — Institucional escuro (#0F3D27 com texto Chalk #F7F7F5 e acento Lime-300, ref02)
 * 5. `ink`        — Contraste obsidiana (#141414 Light / #0C0C0B com borda #323230 Dark, ref01/03/05)
 * 6. `lime`       — KPI protagonista (#CDF163 sempre com texto Ink #141414 e Forest-900, ref04)
 */
export type BentoSurfaceTone = 'white' | 'chalk' | 'mint' | 'deepForest' | 'ink' | 'lime';

export interface BentoSurfaceTokens {
  bg: string;
  fg: string;
  mutedFg: string;
  eyebrowFg: string;
  border: string;
  indexBg: string;
  indexFg: string;
  subCardBg: string;
  subCardBorder: string;
  isDarkSurface: boolean;
}

export const BENTO_SURFACE_TONES: readonly BentoSurfaceTone[] = [
  'white',
  'chalk',
  'mint',
  'deepForest',
  'ink',
  'lime',
] as const;

/**
 * Resolve de forma pura e auditável todos os pares cromáticos de cada tom Bento,
 * garantindo contraste WCAG 2.2 AA+ (>= 4.5:1) tanto no Light quanto no Dark (Ink #141414).
 */
export function resolveBentoSurfaceTokens(
  surface: BentoSurfaceTone,
  mode: ResolvedThemeMode,
): BentoSurfaceTokens {
  const isDark = mode === 'dark';

  switch (surface) {
    case 'white':
      return isDark
        ? {
            bg: SYNTAXIS_INK_SCALE[850],
            fg: SYNTAXIS_PALETTE.neutral.chalk,
            mutedFg: SYNTAXIS_INK_SCALE[300],
            eyebrowFg: SYNTAXIS_PALETTE.grove[100],
            border: SYNTAXIS_INK_SCALE[700],
            indexBg: SYNTAXIS_INK_SCALE[750],
            indexFg: SYNTAXIS_PALETTE.grove[100],
            subCardBg: SYNTAXIS_INK_SCALE[900],
            subCardBorder: SYNTAXIS_INK_SCALE[700],
            isDarkSurface: true,
          }
        : {
            bg: SYNTAXIS_PALETTE.neutral.white,
            fg: SYNTAXIS_PALETTE.neutral.ink,
            mutedFg: SYNTAXIS_PALETTE.neutral.slate,
            eyebrowFg: SYNTAXIS_PALETTE.forest[700],
            border: SYNTAXIS_PALETTE.neutral.mist,
            indexBg: SYNTAXIS_PALETTE.neutral.chalk,
            indexFg: SYNTAXIS_PALETTE.forest[700],
            subCardBg: SYNTAXIS_PALETTE.neutral.chalk,
            subCardBorder: SYNTAXIS_PALETTE.neutral.mist,
            isDarkSurface: false,
          };

    case 'chalk':
      return isDark
        ? {
            bg: SYNTAXIS_INK_SCALE[800],
            fg: SYNTAXIS_PALETTE.neutral.chalk,
            mutedFg: SYNTAXIS_INK_SCALE[300],
            eyebrowFg: SYNTAXIS_PALETTE.grove[300],
            border: SYNTAXIS_INK_SCALE[700],
            indexBg: SYNTAXIS_INK_SCALE[750],
            indexFg: SYNTAXIS_PALETTE.neutral.chalk,
            subCardBg: SYNTAXIS_INK_SCALE[850],
            subCardBorder: SYNTAXIS_INK_SCALE[700],
            isDarkSurface: true,
          }
        : {
            bg: SYNTAXIS_PALETTE.neutral.chalk,
            fg: SYNTAXIS_PALETTE.neutral.ink,
            mutedFg: SYNTAXIS_PALETTE.neutral.slate,
            eyebrowFg: SYNTAXIS_PALETTE.forest[700],
            border: SYNTAXIS_PALETTE.neutral.mist,
            indexBg: SYNTAXIS_PALETTE.neutral.white,
            indexFg: SYNTAXIS_PALETTE.neutral.ink,
            subCardBg: SYNTAXIS_PALETTE.neutral.white,
            subCardBorder: SYNTAXIS_PALETTE.neutral.mist,
            isDarkSurface: false,
          };

    case 'mint':
      return {
        bg: SYNTAXIS_PALETTE.neutral.mint,
        fg: SYNTAXIS_PALETTE.neutral.ink,
        mutedFg: SYNTAXIS_PALETTE.forest[700],
        eyebrowFg: SYNTAXIS_PALETTE.forest[700],
        border: withAlpha(SYNTAXIS_PALETTE.forest[500], 0.24),
        indexBg: SYNTAXIS_PALETTE.forest[500],
        indexFg: SYNTAXIS_PALETTE.neutral.chalk,
        subCardBg: withAlpha(SYNTAXIS_PALETTE.neutral.white, 0.72),
        subCardBorder: withAlpha(SYNTAXIS_PALETTE.forest[500], 0.18),
        isDarkSurface: false,
      };

    case 'deepForest':
      return {
        bg: SYNTAXIS_PALETTE.neutral.deepForest,
        fg: SYNTAXIS_PALETTE.neutral.chalk,
        mutedFg: SYNTAXIS_PALETTE.grove[100],
        eyebrowFg: SYNTAXIS_PALETTE.grove[100],
        border: withAlpha(SYNTAXIS_PALETTE.grove[100], 0.18),
        indexBg: withAlpha(SYNTAXIS_PALETTE.grove[500], 0.2),
        indexFg: SYNTAXIS_PALETTE.grove[100],
        subCardBg: withAlpha(SYNTAXIS_PALETTE.neutral.white, 0.06),
        subCardBorder: withAlpha(SYNTAXIS_PALETTE.grove[100], 0.16),
        isDarkSurface: true,
      };

    case 'ink':
      return {
        bg: isDark ? SYNTAXIS_INK_SCALE[950] : SYNTAXIS_PALETTE.neutral.ink,
        fg: SYNTAXIS_PALETTE.neutral.chalk,
        mutedFg: SYNTAXIS_INK_SCALE[300],
        eyebrowFg: SYNTAXIS_PALETTE.grove[100],
        border: SYNTAXIS_INK_SCALE[700],
        indexBg: SYNTAXIS_INK_SCALE[800],
        indexFg: SYNTAXIS_PALETTE.grove[100],
        subCardBg: isDark ? SYNTAXIS_INK_SCALE[850] : SYNTAXIS_INK_SCALE[800],
        subCardBorder: SYNTAXIS_INK_SCALE[700],
        isDarkSurface: true,
      };

    case 'lime':
      return {
        bg: SYNTAXIS_PALETTE.lime[500],
        fg: SYNTAXIS_PALETTE.neutral.ink,
        mutedFg: SYNTAXIS_PALETTE.forest[900],
        eyebrowFg: SYNTAXIS_PALETTE.neutral.ink,
        border: withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.16),
        indexBg: SYNTAXIS_PALETTE.neutral.ink,
        indexFg: SYNTAXIS_PALETTE.lime[500],
        subCardBg: withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.07),
        subCardBorder: withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.14),
        isDarkSurface: false,
      };
  }
}

export interface BentoCardProps {
  /** Elemento raiz semântico (`<article>` por padrão conforme Modern Web Guidance: card) */
  as?: 'article' | 'section';
  surface?: BentoSurfaceTone;
  /** Colunas ocupadas em um `<BentoGrid>` de 12 colunas */
  colSpan?: 3 | 4 | 5 | 6 | 7 | 8 | 12;
  radius?: 'lg' | 'xl' | '2xl';
  elevation?: 'none' | 'sm' | 'md' | 'floating';
  padding?: 'sm' | 'md' | 'lg';
  /** Índice numérico estilo ref03 (`"01"`, `"02"`, `"03"`) */
  indexBadge?: string;
  eyebrow?: ReactNode;
  title?: ReactNode;
  headingId?: string;
  headingLevel?: 2 | 3 | 4;
  description?: ReactNode;
  /**
   * Destino primário do card via padrão `stretched-link` (`.stx-card-link` dentro do título),
   * mantendo botões/links independentes internos 100% clicáveis (`z-index: 1`).
   */
  href?: string;
  onCardLinkClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  /** Slot extra no canto superior direito (ex.: Tag, StatusBadge ou Toggletip) */
  headerExtra?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  id?: string;
  style?: CSSProperties;
  className?: string;
}

const PADDING_MAP = {
  sm: '1.125rem',
  md: '1.5rem',
  lg: 'clamp(1.5rem, 2.4vw, 2.25rem)',
} as const;

const RADIUS_MAP = {
  lg: `${SYNTAXIS_RADIUS.lg}px`,
  xl: `${SYNTAXIS_RADIUS.xl}px`,
  '2xl': `${SYNTAXIS_RADIUS['2xl']}px`,
} as const;

const SHADOW_MAP = {
  none: 'none',
  sm: 'var(--stx-shadow-sm)',
  md: 'var(--stx-shadow-md)',
  floating: 'var(--stx-shadow-floating)',
} as const;

export function BentoCard({
  as = 'article',
  surface = 'white',
  colSpan,
  radius = 'xl',
  elevation = 'sm',
  padding = 'md',
  indexBadge,
  eyebrow,
  title,
  headingId,
  headingLevel = 3,
  description,
  href,
  onCardLinkClick,
  headerExtra,
  footer,
  children,
  id,
  style,
  className,
}: BentoCardProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const tokens = resolveBentoSurfaceTokens(surface, resolvedMode);

  const RootTag = as;
  const HeadingTag = `h${headingLevel}` as const;

  const hasRichHeader = Boolean(indexBadge || eyebrow || headerExtra || href);

  const renderHeading = () => {
    if (!title) return null;
    return (
      <HeadingTag
        id={headingId}
        className="stx-heading"
        style={{
          fontSize: '1.1875rem',
          fontWeight: 600,
          lineHeight: 1.26,
          letterSpacing: '-0.018em',
          color: tokens.fg,
          margin: 0,
        }}
      >
        {href ? (
          <a href={href} className="stx-card-link" onClick={onCardLinkClick}>
            {title}
          </a>
        ) : (
          title
        )}
      </HeadingTag>
    );
  };

  const mergedClassName = [
    'stx-bento-card',
    tokens.isDarkSurface ? 'stx-surface-dark' : undefined,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <RootTag
      id={id}
      data-bento-surface={surface}
      data-bento-span={colSpan}
      className={mergedClassName}
      style={{
        gridColumn: colSpan ? `span ${colSpan}` : undefined,
        backgroundColor: tokens.bg,
        color: tokens.fg,
        border: `1px solid ${tokens.border}`,
        borderRadius: RADIUS_MAP[radius],
        boxShadow: SHADOW_MAP[elevation],
        padding: PADDING_MAP[padding],
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        minInlineSize: 0,
        ...style,
      }}
    >
      {hasRichHeader ? (
        <header style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', minInlineSize: 0 }}>
          {(indexBadge || eyebrow || headerExtra || href) && (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.45rem 0.75rem',
                minInlineSize: 0,
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  minInlineSize: 0,
                  flex: '1 1 170px',
                }}
              >
                {indexBadge && (
                  <span
                    className="stx-tabular"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: 'var(--stx-font-data)',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      lineHeight: 1,
                      padding: '0.25rem 0.55rem',
                      borderRadius: 'var(--stx-radius-pill)',
                      backgroundColor: tokens.indexBg,
                      color: tokens.indexFg,
                      flexShrink: 0,
                    }}
                  >
                    <span className="stx-chip-label">{indexBadge}</span>
                  </span>
                )}
                {eyebrow && (
                  <span
                    style={{
                      fontFamily: 'var(--stx-font-data)',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      letterSpacing: '0.09em',
                      lineHeight: 1.35,
                      textTransform: 'uppercase',
                      color: tokens.eyebrowFg,
                    }}
                  >
                    {eyebrow}
                  </span>
                )}
              </div>

              {(headerExtra || href) && (
                <div
                  style={{
                    display: 'inline-flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '0.5rem',
                    maxInlineSize: '100%',
                  }}
                >
                  {headerExtra}
                  {href && (
                    <span
                      aria-hidden="true"
                      className="stx-bento-corner-hint"
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: 'var(--stx-radius-pill)',
                        backgroundColor: tokens.indexBg,
                        color: tokens.indexFg,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <ArrowUpRight size={15} style={{ display: 'block' }} />
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
          {renderHeading()}
        </header>
      ) : (
        renderHeading()
      )}

      {description && (
        <p
          style={{
            margin: 0,
            fontSize: '0.9rem',
            lineHeight: 1.58,
            color: tokens.mutedFg,
          }}
        >
          {description}
        </p>
      )}

      {children}

      {footer && (
        <footer
          className="stx-bento-adaptive-footer"
          style={{
            marginBlockStart: 'auto',
            paddingBlockStart: '0.75rem',
            borderBlockStart: `1px solid ${tokens.border}`,
          }}
        >
          {footer}
        </footer>
      )}
    </RootTag>
  );
}

/* ==========================================================================
   BENTO SUB-CARD (Sub-superfície translúcida/em camadas estilo ref02 & ref03)
   ========================================================================== */
export interface BentoSubCardProps {
  parentSurface?: BentoSurfaceTone;
  children: ReactNode;
  style?: CSSProperties;
}

export function BentoSubCard({
  parentSurface = 'white',
  children,
  style,
}: BentoSubCardProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const tokens = resolveBentoSurfaceTokens(parentSurface, resolvedMode);

  return (
    <div
      style={{
        backgroundColor: tokens.subCardBg,
        border: `1px solid ${tokens.subCardBorder}`,
        borderRadius: 'var(--stx-radius-md)',
        padding: '0.875rem 1rem',
        color: tokens.fg,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/* ==========================================================================
   BENTO GRID (Grid modular de 12 colunas responsivo)
   ========================================================================== */
export interface BentoGridProps {
  children: ReactNode;
  style?: CSSProperties;
}

export function BentoGrid({ children, style }: BentoGridProps) {
  return (
    <div className="stx-bento-grid" style={style}>
      {children}
    </div>
  );
}
