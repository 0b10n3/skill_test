'use client';
import { ArrowRight } from 'lucide-react';
import {
  useId,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { BentoCard } from './BentoCard';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';

/* ==========================================================================
   1. SYNTAXIS BREADCRUMBS (Modern Web Guidance: breadcrumbs)
   - <nav> + <ol> + todos os itens como <a> (último com aria-current="page")
   - Separadores puramente via CSS `content: '/' / ''` fora da árvore de acessibilidade
   ========================================================================== */
export interface SyntaxisBreadcrumbItem {
  id: string;
  label: string;
  href?: string;
}

export interface SyntaxisBreadcrumbsProps {
  items: SyntaxisBreadcrumbItem[];
  onNavigate?: (itemId: string) => void;
  ariaLabel?: string;
}

export function SyntaxisBreadcrumbs({
  items,
  onNavigate,
  ariaLabel = 'Trilha hierárquica',
}: SyntaxisBreadcrumbsProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>, itemId: string) => {
    if (onNavigate) {
      event.preventDefault();
      onNavigate(itemId);
    }
  };

  return (
    <nav aria-label={ariaLabel} className="stx-breadcrumbs">
      <ol>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={item.id}>
              <a
                href={item.href ?? `#${item.id}`}
                aria-current={isLast ? 'page' : undefined}
                onClick={(e) => handleClick(e, item.id)}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ==========================================================================
   2. SYNTAXIS TABS (Modern Web Guidance: tabs)
   - Linha única rolável (nunca quebra em múltiplas linhas)
   - Seleção segue foco (ArrowLeft / ArrowRight / Home / End)
   - Sublinhado via ::after border-block-end: 3px solid (forced-colors safe, zero layout shift)
   - Padding/borda estritamente no wrapper filho interno do tabpanel
   ========================================================================== */
export interface SyntaxisTabItem {
  id: string;
  label: string;
  badge?: string;
  icon?: ReactNode;
  content: ReactNode;
}

export interface SyntaxisTabsProps {
  items: SyntaxisTabItem[];
  activeTabId: string;
  onChange: (nextTabId: string) => void;
  ariaLabel: string;
  panelStyle?: CSSProperties;
}

export function SyntaxisTabs({
  items,
  activeTabId,
  onChange,
  ariaLabel,
  panelStyle,
}: SyntaxisTabsProps) {
  const reactId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeIndex = Math.max(
    0,
    items.findIndex((t) => t.id === activeTabId),
  );

  const selectAndFocusIndex = (nextIdx: number) => {
    const target = items[nextIdx];
    if (!target) return;
    onChange(target.id);
    const btn = tabRefs.current[nextIdx];
    btn?.focus();
    btn?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (items.length === 0) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      selectAndFocusIndex((idx + 1) % items.length);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      selectAndFocusIndex((idx - 1 + items.length) % items.length);
    } else if (event.key === 'Home') {
      event.preventDefault();
      selectAndFocusIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      selectAndFocusIndex(items.length - 1);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div role="tablist" aria-label={ariaLabel} className="stx-tablist">
        {items.map((tab, index) => {
          const isSelected = index === activeIndex;
          const tabDomId = `stx-tab-${reactId}-${tab.id}`;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={tabDomId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              className="stx-tab-btn"
              onClick={() => {
                onChange(tab.id);
                tabRefs.current[index]?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
              }}
              onKeyDown={(e) => handleKeyDown(e, index)}
            >
              {tab.icon && (
                <span className="stx-inline-icon" aria-hidden="true">
                  {tab.icon}
                </span>
              )}
              <span className="stx-chip-label">{tab.label}</span>
              {tab.badge && (
                <SyntaxisTag tone={isSelected ? 'lime' : 'neutral'} shape="compact" mono>
                  {tab.badge}
                </SyntaxisTag>
              )}
            </button>
          );
        })}
      </div>

      {items.map((tab, index) => {
        const isSelected = index === activeIndex;
        const tabDomId = `stx-tab-${reactId}-${tab.id}`;
        return (
          <div
            key={tab.id}
            role="tabpanel"
            aria-labelledby={tabDomId}
            hidden={!isSelected}
            tabIndex={isSelected ? 0 : undefined}
          >
            {/* Estilo no wrapper interno conforme Modern Web Guidance: tabs */}
            <div
              className="stx-tabpanel-inner"
              style={{
                paddingBlockStart: '1.125rem',
                ...panelStyle,
              }}
            >
              {tab.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ==========================================================================
   3. SYNTAXIS HAIRLINE STEPPER 01–04 (Inspirado em ref01.webp & ref04.webp)
   - Lista vertical numerada `01–04` com hairlines estruturais de 1px à esquerda
   - Card flutuante elevado de prova de produto à direita (ref04 "Join Us in Four Simple Steps")
   - Navegação completa por clique e setas ↑ / ↓ / Home / End
   ========================================================================== */
export interface SyntaxisHairlineStepItem {
  id: string;
  number: string;
  title: string;
  summary: string;
  durationBadge?: string;
  deliverableEyebrow: string;
  deliverableTitle: string;
  deliverableDescription: string;
  previewContent?: ReactNode;
  footerMeta?: ReactNode;
}

export interface SyntaxisHairlineStepperProps {
  steps: SyntaxisHairlineStepItem[];
  activeStepId: string;
  onSelectStep: (stepId: string) => void;
  ariaLabel?: string;
}

export function SyntaxisHairlineStepper({
  steps,
  activeStepId,
  onSelectStep,
  ariaLabel = 'Etapas da jornada técnica Syntaxis',
}: SyntaxisHairlineStepperProps) {
  const reactId = useId();
  const stepBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';

  const activeIdx = Math.max(
    0,
    steps.findIndex((s) => s.id === activeStepId),
  );
  const activeStep = steps[activeIdx] ?? steps[0];
  const activeTabDomId = `stx-hstep-${reactId}-${activeStep.id}`;

  const moveFocusAndSelect = (nextIdx: number) => {
    const target = steps[nextIdx];
    if (!target) return;
    onSelectStep(target.id);
    stepBtnRefs.current[nextIdx]?.focus();
  };

  const handleStepKeyDown = (event: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (steps.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveFocusAndSelect((idx + 1) % steps.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveFocusAndSelect((idx - 1 + steps.length) % steps.length);
    } else if (event.key === 'Home') {
      event.preventDefault();
      moveFocusAndSelect(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      moveFocusAndSelect(steps.length - 1);
    }
  };

  return (
    <div className="stx-stepper-layout">
      {/* Coluna Esquerda: Lista Numerada 01–04 com Hairlines (ref01 / ref04) */}
      <div
        role="tablist"
        aria-orientation="vertical"
        aria-label={ariaLabel}
        style={{
          display: 'flex',
          flexDirection: 'column',
          borderBlockStart: '1px solid var(--stx-border)',
        }}
      >
        {steps.map((step, index) => {
          const isSelected = index === activeIdx;
          const domId = `stx-hstep-${reactId}-${step.id}`;
          return (
            <button
              key={step.id}
              ref={(el) => {
                stepBtnRefs.current[index] = el;
              }}
              id={domId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelectStep(step.id)}
              onKeyDown={(e) => handleStepKeyDown(e, index)}
              style={{
                width: '100%',
                textAlign: 'start',
                cursor: 'pointer',
                border: 0,
                borderBlockEnd: '1px solid var(--stx-border)',
                padding: '1.125rem 0.875rem',
                backgroundColor: isSelected
                  ? isDark
                    ? withAlpha(SYNTAXIS_PALETTE.lime[500], 0.07)
                    : SYNTAXIS_PALETTE.neutral.mint
                  : 'transparent',
                color: 'var(--stx-fg)',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '0.875rem',
                transition: 'background-color 150ms ease-out',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem', minInlineSize: 0 }}>
                <span
                  className="stx-tabular"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--stx-font-data)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    lineHeight: 1,
                    padding: '0.28rem 0.55rem',
                    borderRadius: 'var(--stx-radius-pill)',
                    backgroundColor: isSelected
                      ? SYNTAXIS_PALETTE.lime[500]
                      : isDark
                        ? SYNTAXIS_INK_SCALE[750]
                        : SYNTAXIS_PALETTE.neutral.chalk,
                    color: isSelected ? SYNTAXIS_PALETTE.neutral.ink : 'var(--stx-muted-fg)',
                    flexShrink: 0,
                    marginBlockStart: '0.08rem',
                  }}
                >
                  <span className="stx-chip-label">{step.number}</span>
                </span>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', minInlineSize: 0 }}>
                  <span
                    style={{
                      fontFamily: 'var(--stx-font-display)',
                      fontSize: '1.0625rem',
                      fontWeight: 600,
                      lineHeight: 1.25,
                      letterSpacing: '-0.015em',
                    }}
                  >
                    {step.title}
                  </span>
                  <span
                    style={{
                      fontSize: '0.8125rem',
                      lineHeight: 1.48,
                      color: 'var(--stx-muted-fg)',
                    }}
                  >
                    {step.summary}
                  </span>
                </div>
              </div>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  flexShrink: 0,
                  marginBlockStart: '0.15rem',
                }}
              >
                {step.durationBadge && (
                  <SyntaxisTag tone={isSelected ? 'forest' : 'neutral'} shape="compact" mono>
                    {step.durationBadge}
                  </SyntaxisTag>
                )}
                <ArrowRight
                  size={15}
                  aria-hidden="true"
                  color={
                    isSelected
                      ? isDark
                        ? SYNTAXIS_PALETTE.lime[300]
                        : SYNTAXIS_PALETTE.forest[500]
                      : 'var(--stx-muted-fg)'
                  }
                  style={{
                    opacity: isSelected ? 1 : 0.4,
                    transform: isSelected ? 'translateX(2px)' : 'none',
                    transition: 'transform 150ms ease, opacity 150ms ease',
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Coluna Direita: Card Flutuante Sobreposto de Prova de Produto (ref04) */}
      <div role="tabpanel" aria-labelledby={activeTabDomId}>
        <BentoCard
          surface="ink"
          radius="2xl"
          elevation="floating"
          padding="lg"
          indexBadge={activeStep.number}
          eyebrow={activeStep.deliverableEyebrow}
          title={activeStep.deliverableTitle}
          description={activeStep.deliverableDescription}
          footer={activeStep.footerMeta}
        >
          {activeStep.previewContent}
        </BentoCard>
      </div>
    </div>
  );
}
