'use client';
import { Timeline } from 'antd';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  Clock,
} from 'lucide-react';
import { useState, type CSSProperties, type ReactNode, type SyntheticEvent } from 'react';
import { SYNTAXIS_INK_SCALE, SYNTAXIS_PALETTE } from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { SyntaxisButton } from './SyntaxisButton';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';

/* ==========================================================================
   1. SYNTAXIS NUMBERED ACCORDION (Modern Web Guidance: accordion)
   - Construído com elementos <details> + <summary> adjacentes nativos
   - NUNCA insere headings (h1-h6) dentro de <summary> (JAWS/TalkBack removem a semântica)
   - Sem navegação customizada por setas/roving tabindex (preserva scroll nativo)
   - Chevron rotacionável imediatamente antes do índice monoespaçado e do rótulo
   - Botão opcional Expandir todos / Recolher todos sincronizado via aria-expanded
   ========================================================================== */
export interface SyntaxisAccordionItem {
  id: string;
  /** Índice técnico monoespaçado (ex.: "01", "02") */
  number?: string;
  title: string;
  badge?: string;
  defaultOpen?: boolean;
  content: ReactNode;
}

export interface SyntaxisNumberedAccordionProps {
  items: readonly SyntaxisAccordionItem[];
  /**
   * Quando definido, aplica `name={exclusiveGroupName}` nos `<details>` para abertura exclusiva.
   * Por padrão é omitido (não-exclusivo), permitindo comparar múltiplas premissas simultaneamente.
   */
  exclusiveGroupName?: string;
  /** Exibe controle único Expandir todos / Recolher todos (apenas para modo não-exclusivo) */
  showToggleAll?: boolean;
  ariaLabel?: string;
  style?: CSSProperties;
}

export function SyntaxisNumberedAccordion({
  items,
  exclusiveGroupName,
  showToggleAll = true,
  ariaLabel,
  style,
}: SyntaxisNumberedAccordionProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';

  const [openMap, setOpenMap] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const item of items) {
      initial[item.id] = Boolean(item.defaultOpen);
    }
    return initial;
  });

  // Marcado como expandido apenas quando TODOS os itens estão abertos (no estado misto lê "Expandir todos")
  const allOpen = items.length > 0 && items.every((item) => Boolean(openMap[item.id]));

  const handleToggleItem = (id: string, event: SyntheticEvent<HTMLDetailsElement>) => {
    const isOpen = event.currentTarget.open;
    setOpenMap((prev) => {
      if (exclusiveGroupName && isOpen) {
        const next: Record<string, boolean> = {};
        for (const item of items) {
          next[item.id] = item.id === id;
        }
        return next;
      }
      if (prev[id] === isOpen) return prev;
      return { ...prev, [id]: isOpen };
    });
  };

  const handleToggleAll = () => {
    const shouldExpand = !allOpen;
    const next: Record<string, boolean> = {};
    for (const item of items) {
      next[item.id] = shouldExpand;
    }
    setOpenMap(next);
  };

  return (
    <div
      aria-label={ariaLabel}
      style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', ...style }}
    >
      {showToggleAll && !exclusiveGroupName && items.length > 1 && (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <SyntaxisButton
            variant="subtle"
            size="sm"
            ariaExpanded={allOpen}
            leadingIcon={
              allOpen ? <ChevronsDownUp size={14} /> : <ChevronsUpDown size={14} />
            }
            onClick={handleToggleAll}
          >
            {allOpen ? 'Recolher todos' : 'Expandir todos'}
          </SyntaxisButton>
        </div>
      )}

      <div className="stx-accordion-list">
        {items.map((item, idx) => {
          const indexText = item.number ?? String(idx + 1).padStart(2, '0');
          const isOpen = Boolean(openMap[item.id]);

          return (
            <details
              key={item.id}
              className="stx-accordion-item"
              name={exclusiveGroupName}
              open={isOpen}
              onToggle={(e) => handleToggleItem(item.id, e)}
            >
              <summary className="stx-accordion-summary">
                <span className="stx-accordion-chevron" aria-hidden="true">
                  <ChevronDown size={17} style={{ display: 'block' }} />
                </span>

                <span
                  className="stx-tabular"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0.24rem 0.52rem',
                    borderRadius: 'var(--stx-radius-pill)',
                    backgroundColor: isOpen
                      ? SYNTAXIS_PALETTE.lime[500]
                      : isDark
                        ? SYNTAXIS_INK_SCALE[750]
                        : SYNTAXIS_PALETTE.neutral.mint,
                    color: isOpen
                      ? SYNTAXIS_PALETTE.neutral.ink
                      : isDark
                        ? SYNTAXIS_PALETTE.lime[300]
                        : SYNTAXIS_PALETTE.forest[700],
                    fontFamily: 'var(--stx-font-data)',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    lineHeight: 1,
                    flexShrink: 0,
                  }}
                >
                  <span className="stx-chip-label">{indexText}</span>
                </span>

                <span style={{ flex: 1, minInlineSize: 0 }}>{item.title}</span>

                {item.badge && (
                  <SyntaxisTag tone="neutral" mono shape="compact">
                    {item.badge}
                  </SyntaxisTag>
                )}
              </summary>

              <div className="stx-accordion-body">{item.content}</div>
            </details>
          );
        })}
      </div>
    </div>
  );
}

/* ==========================================================================
   2. SYNTAXIS MARKET TIMELINE (Ant Design v6 Timeline para Liquidação / COPOM)
   ========================================================================== */
export type SyntaxisTimelineMilestoneState = 'settled' | 'live' | 'upcoming' | 'attention';

export interface SyntaxisMarketMilestone {
  id: string;
  timestamp: string;
  title: string;
  description: ReactNode;
  badgeText?: string;
  state: SyntaxisTimelineMilestoneState;
}

export interface SyntaxisMarketTimelineProps {
  milestones: readonly SyntaxisMarketMilestone[];
  style?: CSSProperties;
}

export function SyntaxisMarketTimeline({
  milestones,
  style,
}: SyntaxisMarketTimelineProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';

  const renderDot = (state: SyntaxisTimelineMilestoneState) => {
    switch (state) {
      case 'settled':
        return (
          <CheckCircle2
            size={16}
            aria-hidden="true"
            color={isDark ? SYNTAXIS_PALETTE.grove[300] : SYNTAXIS_PALETTE.forest[500]}
            style={{ display: 'block' }}
          />
        );
      case 'live':
        return (
          <Activity
            size={16}
            aria-hidden="true"
            color={isDark ? SYNTAXIS_PALETTE.lime[500] : SYNTAXIS_PALETTE.grove[500]}
            style={{ display: 'block' }}
          />
        );
      case 'attention':
        return (
          <AlertTriangle
            size={16}
            aria-hidden="true"
            color={SYNTAXIS_PALETTE.semantic.warning}
            style={{ display: 'block' }}
          />
        );
      case 'upcoming':
      default:
        return (
          <Clock
            size={15}
            aria-hidden="true"
            color={isDark ? SYNTAXIS_INK_SCALE[300] : SYNTAXIS_PALETTE.neutral.slate}
            style={{ display: 'block' }}
          />
        );
    }
  };

  const tagToneForState = (state: SyntaxisTimelineMilestoneState) => {
    if (state === 'settled') return 'success' as const;
    if (state === 'live') return 'lime' as const;
    if (state === 'attention') return 'warning' as const;
    return 'neutral' as const;
  };

  return (
    <div style={style}>
      <Timeline
        items={milestones.map((m) => ({
          key: m.id,
          icon: renderDot(m.state),
          content: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', paddingInlineStart: '0.25rem' }}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <span
                  className="stx-tabular"
                  style={{
                    fontFamily: 'var(--stx-font-data)',
                    fontSize: '0.73rem',
                    fontWeight: 600,
                    color: 'var(--stx-eyebrow-color)',
                  }}
                >
                  {m.timestamp}
                </span>
                {m.badgeText && (
                  <SyntaxisTag
                    tone={tagToneForState(m.state)}
                    mono
                    shape="compact"
                    autoSemanticIcon={false}
                  >
                    {m.badgeText}
                  </SyntaxisTag>
                )}
              </div>

              <strong
                style={{
                  fontFamily: 'var(--stx-font-display)',
                  fontSize: '0.9375rem',
                  fontWeight: 600,
                  color: 'var(--stx-fg)',
                }}
              >
                {m.title}
              </strong>

              <div
                style={{
                  fontSize: '0.84375rem',
                  lineHeight: 1.55,
                  color: 'var(--stx-muted-fg)',
                }}
              >
                {m.description}
              </div>
            </div>
          ),
        }))}
      />
    </div>
  );
}
