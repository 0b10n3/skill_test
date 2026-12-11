'use client';
import { Avatar, Tag } from 'antd';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Info,
  TrendingDown,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { type CSSProperties, type ReactNode } from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_SEMANTIC_TINTS,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';

/* ==========================================================================
   1. SYNTAXIS TAG (Semântica & Financeira — WCAG 1.4.1 nunca só por cor)
   ========================================================================== */
export type SyntaxisTagTone =
  | 'neutral'
  | 'forest'
  | 'grove'
  | 'lime'
  | 'mint'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

export interface SyntaxisTagProps {
  children: ReactNode;
  tone?: SyntaxisTagTone;
  shape?: 'pill' | 'compact';
  mono?: boolean;
  icon?: ReactNode;
  /** Em tons semânticos/delta, adiciona ícone automático para cumprir WCAG 1.4.1 */
  autoSemanticIcon?: boolean;
  onDarkSurface?: boolean;
  style?: CSSProperties;
}

export function SyntaxisTag({
  children,
  tone = 'neutral',
  shape = 'pill',
  mono = false,
  icon,
  autoSemanticIcon = true,
  onDarkSurface = false,
  style,
}: SyntaxisTagProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = onDarkSurface || resolvedMode === 'dark';

  const getToneColors = (): { bg: string; fg: string; border: string; defaultIcon?: ReactNode } => {
    switch (tone) {
      case 'lime':
        return {
          bg: SYNTAXIS_PALETTE.lime[500],
          fg: SYNTAXIS_PALETTE.neutral.ink,
          border: SYNTAXIS_PALETTE.lime[500],
        };
      case 'forest':
        return isDark
          ? {
              bg: withAlpha(SYNTAXIS_PALETTE.forest[500], 0.35),
              fg: SYNTAXIS_PALETTE.grove[100],
              border: withAlpha(SYNTAXIS_PALETTE.forest[300], 0.36),
            }
          : {
              bg: SYNTAXIS_PALETTE.forest[500],
              fg: SYNTAXIS_PALETTE.neutral.chalk,
              border: SYNTAXIS_PALETTE.forest[500],
            };
      case 'grove':
        return isDark
          ? {
              bg: withAlpha(SYNTAXIS_PALETTE.grove[500], 0.2),
              fg: SYNTAXIS_PALETTE.grove[100],
              border: withAlpha(SYNTAXIS_PALETTE.grove[300], 0.34),
              defaultIcon: <TrendingUp size={12} aria-hidden="true" />,
            }
          : {
              bg: SYNTAXIS_PALETTE.grove[100],
              fg: SYNTAXIS_PALETTE.forest[700],
              border: withAlpha(SYNTAXIS_PALETTE.grove[700], 0.25),
              defaultIcon: <TrendingUp size={12} aria-hidden="true" />,
            };
      case 'mint':
        return {
          bg: SYNTAXIS_PALETTE.neutral.mint,
          fg: SYNTAXIS_PALETTE.forest[700],
          border: withAlpha(SYNTAXIS_PALETTE.forest[500], 0.2),
        };
      case 'success':
        return isDark
          ? {
              bg: withAlpha(SYNTAXIS_PALETTE.semantic.success, 0.16),
              fg: SYNTAXIS_SEMANTIC_TINTS.success.darkFg,
              border: withAlpha(SYNTAXIS_PALETTE.semantic.success, 0.36),
              defaultIcon: <CheckCircle2 size={12} aria-hidden="true" />,
            }
          : {
              bg: SYNTAXIS_PALETTE.neutral.mint,
              fg: SYNTAXIS_PALETTE.forest[700],
              border: withAlpha(SYNTAXIS_PALETTE.forest[500], 0.28),
              defaultIcon: <CheckCircle2 size={12} aria-hidden="true" />,
            };
      case 'warning':
        return isDark
          ? {
              bg: withAlpha(SYNTAXIS_PALETTE.semantic.warning, 0.16),
              fg: SYNTAXIS_SEMANTIC_TINTS.warning.darkFg,
              border: withAlpha(SYNTAXIS_PALETTE.semantic.warning, 0.38),
              defaultIcon: <AlertTriangle size={12} aria-hidden="true" />,
            }
          : {
              bg: SYNTAXIS_SEMANTIC_TINTS.warning.lightBg,
              fg: SYNTAXIS_SEMANTIC_TINTS.warning.lightFg,
              border: withAlpha(SYNTAXIS_SEMANTIC_TINTS.warning.lightFg, 0.24),
              defaultIcon: <AlertTriangle size={12} aria-hidden="true" />,
            };
      case 'error':
        return isDark
          ? {
              bg: withAlpha(SYNTAXIS_PALETTE.semantic.error, 0.16),
              fg: SYNTAXIS_SEMANTIC_TINTS.error.darkFg,
              border: withAlpha(SYNTAXIS_PALETTE.semantic.error, 0.38),
              defaultIcon: <XCircle size={12} aria-hidden="true" />,
            }
          : {
              bg: SYNTAXIS_SEMANTIC_TINTS.error.lightBg,
              fg: SYNTAXIS_PALETTE.semantic.errorText,
              border: withAlpha(SYNTAXIS_PALETTE.semantic.errorText, 0.24),
              defaultIcon: <TrendingDown size={12} aria-hidden="true" />,
            };
      case 'info':
        return isDark
          ? {
              bg: withAlpha(SYNTAXIS_PALETTE.semantic.info, 0.16),
              fg: SYNTAXIS_SEMANTIC_TINTS.info.darkFg,
              border: withAlpha(SYNTAXIS_PALETTE.semantic.info, 0.38),
              defaultIcon: <Info size={12} aria-hidden="true" />,
            }
          : {
              bg: SYNTAXIS_SEMANTIC_TINTS.info.lightBg,
              fg: SYNTAXIS_SEMANTIC_TINTS.info.lightFg,
              border: withAlpha(SYNTAXIS_SEMANTIC_TINTS.info.lightFg, 0.22),
              defaultIcon: <Info size={12} aria-hidden="true" />,
            };
      case 'neutral':
      default:
        return isDark
          ? {
              bg: SYNTAXIS_INK_SCALE[750],
              fg: SYNTAXIS_PALETTE.neutral.chalk,
              border: SYNTAXIS_INK_SCALE[700],
            }
          : {
              bg: SYNTAXIS_PALETTE.neutral.chalk,
              fg: SYNTAXIS_PALETTE.neutral.ink,
              border: SYNTAXIS_PALETTE.neutral.mist,
            };
    }
  };

  const c = getToneColors();
  const resolvedIcon = icon ?? (autoSemanticIcon ? c.defaultIcon : undefined);

  return (
    <Tag
      data-tone={tone}
      style={{
        margin: 0,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.35rem',
        paddingInline: shape === 'pill' ? '0.72rem' : '0.52rem',
        paddingBlock: '0.28rem',
        borderRadius: shape === 'pill' ? 'var(--stx-radius-pill)' : 'var(--stx-radius-xs)',
        backgroundColor: c.bg,
        color: c.fg,
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: c.border,
        fontFamily: mono ? 'var(--stx-font-data)' : 'var(--stx-font-body)',
        fontSize: '0.75rem',
        fontWeight: 500,
        lineHeight: 1,
        ...style,
      }}
    >
      {resolvedIcon && (
        <span className="stx-inline-icon" aria-hidden="true">
          {resolvedIcon}
        </span>
      )}
      <span className="stx-chip-label">{children}</span>
    </Tag>
  );
}

/* ==========================================================================
   2. SYNTAXIS STATUS BADGE (Pregão B3, Liquidação, Gate WCAG)
   ========================================================================== */
export type SyntaxisStatusState = 'live' | 'settled' | 'attention' | 'offline';

export interface SyntaxisStatusBadgeProps {
  label: ReactNode;
  code?: string;
  state?: SyntaxisStatusState;
  onDarkSurface?: boolean;
}

export function SyntaxisStatusBadge({
  label,
  code,
  state = 'live',
  onDarkSurface = false,
}: SyntaxisStatusBadgeProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = onDarkSurface || resolvedMode === 'dark';

  const renderStateGlyph = () => {
    switch (state) {
      case 'live':
        return (
          <span
            aria-hidden="true"
            style={{
              width: '7px',
              height: '7px',
              borderRadius: 'var(--stx-radius-pill)',
              backgroundColor: isDark ? SYNTAXIS_PALETTE.lime[500] : SYNTAXIS_PALETTE.grove[500],
              flexShrink: 0,
            }}
          />
        );
      case 'settled':
        return (
          <span
            className="stx-inline-icon"
            aria-hidden="true"
            style={{ color: isDark ? SYNTAXIS_PALETTE.grove[300] : SYNTAXIS_PALETTE.forest[500] }}
          >
            <Check size={13} strokeWidth={2.4} />
          </span>
        );
      case 'attention':
        return (
          <span
            className="stx-inline-icon"
            aria-hidden="true"
            style={{ color: SYNTAXIS_PALETTE.semantic.warning }}
          >
            <AlertTriangle size={12.5} />
          </span>
        );
      case 'offline':
        return (
          <span
            aria-hidden="true"
            style={{
              width: '7px',
              height: '7px',
              borderRadius: 'var(--stx-radius-pill)',
              border: `1.5px solid ${isDark ? SYNTAXIS_INK_SCALE[300] : SYNTAXIS_PALETTE.neutral.slate}`,
              flexShrink: 0,
            }}
          />
        );
    }
  };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.45rem',
        padding: '0.35rem 0.78rem',
        borderRadius: 'var(--stx-radius-pill)',
        backgroundColor: isDark ? withAlpha(SYNTAXIS_PALETTE.neutral.chalk, 0.06) : SYNTAXIS_PALETTE.neutral.white,
        border: `1px solid ${isDark ? SYNTAXIS_INK_SCALE[700] : SYNTAXIS_PALETTE.neutral.mist}`,
        color: isDark ? SYNTAXIS_PALETTE.neutral.chalk : SYNTAXIS_PALETTE.neutral.ink,
        fontSize: '0.8125rem',
        fontWeight: 500,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      {renderStateGlyph()}
      <span className="stx-chip-label">{label}</span>
      {code && (
        <span
          className="stx-tabular stx-chip-label"
          style={{
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.72rem',
            color: isDark ? SYNTAXIS_INK_SCALE[300] : SYNTAXIS_PALETTE.neutral.slate,
            paddingInlineStart: '0.15rem',
          }}
        >
          {code}
        </span>
      )}
    </span>
  );
}

/* ==========================================================================
   3. SYNTAXIS AVATAR STACK (Inspirado em ref05 WaysOn `250k+`)
   ========================================================================== */
export interface SyntaxisAvatarMember {
  id: string;
  name: string;
  initials: string;
  role?: string;
  tone?: 'deepForest' | 'forest' | 'grove' | 'lime' | 'ink';
}

export interface SyntaxisAvatarStackProps {
  members: SyntaxisAvatarMember[];
  totalBadge?: string;
  caption?: ReactNode;
  subcaption?: ReactNode;
  size?: number;
  onDarkSurface?: boolean;
}

const AVATAR_TONES = {
  deepForest: { bg: SYNTAXIS_PALETTE.neutral.deepForest, fg: SYNTAXIS_PALETTE.lime[300] },
  forest: { bg: SYNTAXIS_PALETTE.forest[500], fg: SYNTAXIS_PALETTE.neutral.chalk },
  grove: { bg: SYNTAXIS_PALETTE.grove[700], fg: SYNTAXIS_PALETTE.neutral.chalk },
  lime: { bg: SYNTAXIS_PALETTE.lime[500], fg: SYNTAXIS_PALETTE.neutral.ink },
  ink: { bg: SYNTAXIS_PALETTE.neutral.ink, fg: SYNTAXIS_PALETTE.neutral.chalk },
} as const;

export function SyntaxisAvatarStack({
  members,
  totalBadge,
  caption,
  subcaption,
  size = 38,
  onDarkSurface = false,
}: SyntaxisAvatarStackProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = onDarkSurface || resolvedMode === 'dark';
  const ringBorderColor = onDarkSurface
    ? SYNTAXIS_PALETTE.neutral.deepForest
    : isDark
      ? SYNTAXIS_INK_SCALE[850]
      : SYNTAXIS_PALETTE.neutral.white;

  const toneKeys = Object.keys(AVATAR_TONES) as Array<keyof typeof AVATAR_TONES>;

  return (
    <div
      style={{
        display: 'inline-flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '0.875rem',
      }}
    >
      <div style={{ display: 'inline-flex', alignItems: 'center' }}>
        <Avatar.Group>
          {members.map((member, index) => {
            const key = member.tone ?? toneKeys[index % toneKeys.length];
            const palette = AVATAR_TONES[key];
            return (
              <Avatar
                key={member.id}
                size={size}
                alt={member.name}
                style={{
                  backgroundColor: palette.bg,
                  color: palette.fg,
                  border: `2px solid ${ringBorderColor}`,
                  fontFamily: 'var(--stx-font-display)',
                  fontWeight: 600,
                  fontSize: size <= 34 ? '0.72rem' : '0.8125rem',
                }}
              >
                {member.initials}
              </Avatar>
            );
          })}
        </Avatar.Group>

        {totalBadge && (
          <span
            className="stx-tabular"
            style={{
              marginInlineStart: '-0.5rem',
              position: 'relative',
              zIndex: 2,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: `${size}px`,
              paddingInline: '0.75rem',
              borderRadius: 'var(--stx-radius-pill)',
              backgroundColor: SYNTAXIS_PALETTE.lime[500],
              color: SYNTAXIS_PALETTE.neutral.ink,
              border: `2px solid ${ringBorderColor}`,
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.78rem',
              fontWeight: 600,
              lineHeight: 1,
            }}
          >
            <span className="stx-chip-label">{totalBadge}</span>
          </span>
        )}
      </div>

      {(caption || subcaption) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
          {caption && (
            <span
              style={{
                fontSize: '0.875rem',
                fontWeight: 600,
                lineHeight: 1.25,
                color: isDark ? SYNTAXIS_PALETTE.neutral.chalk : SYNTAXIS_PALETTE.neutral.ink,
              }}
            >
              {caption}
            </span>
          )}
          {subcaption && (
            <span
              style={{
                fontSize: '0.75rem',
                lineHeight: 1.35,
                color: onDarkSurface
                  ? SYNTAXIS_PALETTE.neutral.mint
                  : isDark
                    ? SYNTAXIS_INK_SCALE[300]
                    : SYNTAXIS_PALETTE.neutral.slate,
              }}
            >
              {subcaption}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   4. SYNTAXIS DIVIDER (Hairlines estruturais ref01 & ref04)
   ========================================================================== */
export interface SyntaxisDividerProps {
  orientation?: 'horizontal' | 'vertical';
  /** Rótulo técnico opcional alinhado à esquerda/centro (ex.: `01 / FUNDAÇÃO`) */
  indexLabel?: string;
  trailingLabel?: string;
  onDarkSurface?: boolean;
  style?: CSSProperties;
}

export function SyntaxisDivider({
  orientation = 'horizontal',
  indexLabel,
  trailingLabel,
  onDarkSurface = false,
  style,
}: SyntaxisDividerProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = onDarkSurface || resolvedMode === 'dark';
  const lineColor = onDarkSurface
    ? withAlpha(SYNTAXIS_PALETTE.grove[100], 0.16)
    : isDark
      ? SYNTAXIS_INK_SCALE[700]
      : SYNTAXIS_PALETTE.neutral.mist;

  if (orientation === 'vertical') {
    return (
      <span
        role="separator"
        aria-orientation="vertical"
        style={{
          display: 'inline-block',
          inlineSize: '1px',
          alignSelf: 'stretch',
          minBlockSize: '1.5rem',
          backgroundColor: lineColor,
          flexShrink: 0,
          ...style,
        }}
      />
    );
  }

  if (!indexLabel && !trailingLabel) {
    return (
      <hr
        style={{
          border: 0,
          borderBlockStart: `1px solid ${lineColor}`,
          margin: 0,
          inlineSize: '100%',
          ...style,
        }}
      />
    );
  }

  const labelColor = onDarkSurface
    ? SYNTAXIS_PALETTE.grove[100]
    : isDark
      ? SYNTAXIS_INK_SCALE[300]
      : SYNTAXIS_PALETTE.neutral.slate;

  return (
    <div
      role="separator"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '0.35rem 0.75rem',
        inlineSize: '100%',
        ...style,
      }}
    >
      {indexLabel && (
        <span
          className="stx-tabular"
          style={{
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.72rem',
            fontWeight: 500,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: labelColor,
            minInlineSize: 0,
            overflowWrap: 'anywhere',
          }}
        >
          {indexLabel}
        </span>
      )}
      <span
        aria-hidden="true"
        style={{
          flex: '1 1 24px',
          blockSize: '1px',
          backgroundColor: lineColor,
        }}
      />
      {trailingLabel && (
        <span
          className="stx-tabular stx-divider-trailing"
          style={{
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.72rem',
            color: labelColor,
            flexShrink: 0,
          }}
        >
          {trailingLabel}
        </span>
      )}
    </div>
  );
}
