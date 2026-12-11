'use client';
import { Popover, Tooltip, type TooltipProps } from 'antd';
import { HelpCircle } from 'lucide-react';
import { type ReactNode } from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_RADIUS,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';

export type TooltipPlacement = NonNullable<TooltipProps['placement']>;

/* ==========================================================================
   1. SYNTAXIS TOOLTIP (Spotlight escuro ref04 · WCAG 1.4.13 Hoverable/Esc)
   ========================================================================== */
export interface SyntaxisTooltipProps {
  label: ReactNode;
  shortcutOrCode?: string;
  placement?: TooltipPlacement;
  children: ReactNode;
}

export function SyntaxisTooltip({
  label,
  shortcutOrCode,
  placement = 'top',
  children,
}: SyntaxisTooltipProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const bg = isDark ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.ink;

  const titleNode = (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        fontFamily: 'var(--stx-font-body)',
        fontSize: '0.78125rem',
        lineHeight: 1.4,
        color: SYNTAXIS_PALETTE.neutral.chalk,
      }}
    >
      <span>{label}</span>
      {shortcutOrCode && (
        <kbd
          style={{
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.7rem',
            fontWeight: 600,
            padding: '0.1rem 0.4rem',
            borderRadius: '4px',
            backgroundColor: withAlpha(SYNTAXIS_PALETTE.lime[500], 0.16),
            border: `1px solid ${withAlpha(SYNTAXIS_PALETTE.lime[500], 0.34)}`,
            color: SYNTAXIS_PALETTE.lime[300],
          }}
        >
          {shortcutOrCode}
        </kbd>
      )}
    </span>
  );

  return (
    <Tooltip
      title={titleNode}
      placement={placement}
      color={bg}
      styles={{
        container: {
          backgroundColor: bg,
          border: `1px solid ${SYNTAXIS_INK_SCALE[700]}`,
          borderRadius: SYNTAXIS_RADIUS.sm,
          padding: '0.45rem 0.7rem',
          boxShadow: 'var(--stx-shadow-md)',
        },
      }}
    >
      {children}
    </Tooltip>
  );
}

/* ==========================================================================
   2. SYNTAXIS POPOVER (Card flutuante escuro/elevado ref04 para memória de cálculo)
   ========================================================================== */
export interface SyntaxisPopoverMetricRow {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface SyntaxisPopoverProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  metrics?: SyntaxisPopoverMetricRow[];
  footerNote?: ReactNode;
  /** Por padrão adota o card flutuante escuro assinatura de ref04 */
  tone?: 'dark-spotlight' | 'adaptive';
  trigger?: 'click' | 'hover' | Array<'click' | 'hover' | 'focus'>;
  placement?: TooltipPlacement;
  children: ReactNode;
}

export function SyntaxisPopover({
  eyebrow,
  title,
  description,
  metrics,
  footerNote,
  tone = 'dark-spotlight',
  trigger = ['click', 'hover'],
  placement = 'top',
  children,
}: SyntaxisPopoverProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const useDarkCard = tone === 'dark-spotlight' || resolvedMode === 'dark';

  const cardBg = useDarkCard
    ? resolvedMode === 'dark'
      ? SYNTAXIS_INK_SCALE[800]
      : SYNTAXIS_PALETTE.neutral.ink
    : SYNTAXIS_PALETTE.neutral.white;
  const fg = useDarkCard ? SYNTAXIS_PALETTE.neutral.chalk : SYNTAXIS_PALETTE.neutral.ink;
  const mutedFg = useDarkCard ? SYNTAXIS_INK_SCALE[300] : SYNTAXIS_PALETTE.neutral.slate;
  const borderColor = useDarkCard ? SYNTAXIS_INK_SCALE[700] : SYNTAXIS_PALETTE.neutral.mist;

  const contentNode = (
    <div
      style={{
        maxInlineSize: '290px',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.625rem',
        color: fg,
      }}
    >
      {eyebrow && (
        <span
          style={{
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.6875rem',
            fontWeight: 600,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: useDarkCard ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
          }}
        >
          {eyebrow}
        </span>
      )}

      <div
        style={{
          fontFamily: 'var(--stx-font-display)',
          fontSize: '0.95rem',
          fontWeight: 600,
          lineHeight: 1.25,
          color: fg,
        }}
      >
        {title}
      </div>

      {description && (
        <div style={{ fontSize: '0.8125rem', lineHeight: 1.5, color: mutedFg }}>{description}</div>
      )}

      {metrics && metrics.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.35rem',
            paddingBlockStart: '0.5rem',
            borderBlockStart: `1px solid ${borderColor}`,
          }}
        >
          {metrics.map((row) => (
            <div
              key={row.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                fontSize: '0.78125rem',
              }}
            >
              <span style={{ color: mutedFg }}>{row.label}</span>
              <span
                className="stx-tabular"
                style={{
                  fontFamily: 'var(--stx-font-data)',
                  fontWeight: 600,
                  color: row.highlight
                    ? useDarkCard
                      ? SYNTAXIS_PALETTE.lime[300]
                      : SYNTAXIS_PALETTE.forest[700]
                    : fg,
                }}
              >
                {row.value}
              </span>
            </div>
          ))}
        </div>
      )}

      {footerNote && (
        <div
          style={{
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.7rem',
            color: mutedFg,
            paddingBlockStart: '0.35rem',
            borderBlockStart: `1px solid ${borderColor}`,
          }}
        >
          {footerNote}
        </div>
      )}
    </div>
  );

  return (
    <Popover
      content={contentNode}
      trigger={trigger}
      placement={placement}
      color={cardBg}
      styles={{
        container: {
          backgroundColor: cardBg,
          border: `1px solid ${borderColor}`,
          borderRadius: SYNTAXIS_RADIUS.lg,
          padding: '0.9rem 1rem',
          boxShadow: 'var(--stx-shadow-floating)',
        },
      }}
    >
      {children}
    </Popover>
  );
}

/* ==========================================================================
   3. SYNTAXIS TOGGLETIP (Modern Web Guidance: tooltip — botão explícito `?`
      acessível por clique, toque e teclado com aria-label semântico)
   ========================================================================== */
export interface SyntaxisToggletipProps {
  /** Tópico específico para o nome acessível (ex.: "cálculo de equivalência isenta") */
  topicLabel: string;
  eyebrow?: string;
  title: ReactNode;
  description: ReactNode;
  metrics?: SyntaxisPopoverMetricRow[];
  onDarkSurface?: boolean;
}

export function SyntaxisToggletip({
  topicLabel,
  eyebrow,
  title,
  description,
  metrics,
  onDarkSurface = false,
}: SyntaxisToggletipProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = onDarkSurface || resolvedMode === 'dark';

  return (
    <SyntaxisPopover
      eyebrow={eyebrow}
      title={title}
      description={description}
      metrics={metrics}
      trigger={['click']}
    >
      <button
        type="button"
        aria-label={`Mais informações sobre ${topicLabel}`}
        className="stx-btn"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '32px',
          height: '32px',
          minWidth: '32px',
          minHeight: '32px',
          padding: 0,
          borderRadius: 'var(--stx-radius-pill)',
          border: `1px solid ${isDark ? SYNTAXIS_INK_SCALE[700] : SYNTAXIS_PALETTE.neutral.mist}`,
          backgroundColor: isDark ? withAlpha(SYNTAXIS_PALETTE.neutral.chalk, 0.08) : SYNTAXIS_PALETTE.neutral.chalk,
          color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
          cursor: 'pointer',
          flexShrink: 0,
        }}
      >
        <HelpCircle size={15} aria-hidden="true" />
      </button>
    </SyntaxisPopover>
  );
}
