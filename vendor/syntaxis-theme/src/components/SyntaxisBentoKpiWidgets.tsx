'use client';
import { Statistic } from 'antd';
import type { EChartsCoreOption } from 'echarts/core';
import {
  ArrowUpRight,
  Plus,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useId, useMemo, type CSSProperties, type ReactNode } from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { BentoCard, type BentoCardProps, type BentoSurfaceTone } from './BentoCard';
import { SyntaxisButton } from './SyntaxisButton';
import { SyntaxisEChart } from './SyntaxisEChart';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';
import { TabularMetric } from './SyntaxisTypography';

/* ==========================================================================
   1. SYNTAXIS LIME KPI WIDGET (ref04.webp AVVA Bank `$49.15B` Protagonista)
   - Superfície Lime-500 (#CDF163) com texto estritamente Ink (#141414 — 13,4:1 AAA)
   - Medalhão circular superior direito em Ink com glifo Lime-500
   ========================================================================== */
export interface SyntaxisLimeKpiWidgetProps {
  eyebrow: string;
  referenceStamp: string;
  title: string;
  value: string;
  unit?: string;
  deltaText: string;
  deltaDirection?: 'up' | 'down';
  footnote?: string;
  cornerIcon?: ReactNode;
  colSpan?: BentoCardProps['colSpan'];
  headingLevel?: 2 | 3 | 4;
  style?: CSSProperties;
}

export function SyntaxisLimeKpiWidget({
  eyebrow,
  referenceStamp,
  title,
  value,
  unit,
  deltaText,
  deltaDirection = 'up',
  footnote,
  cornerIcon,
  colSpan,
  headingLevel = 3,
  style,
}: SyntaxisLimeKpiWidgetProps) {
  const HeadingTag = `h${headingLevel}` as const;

  return (
    <BentoCard
      surface="lime"
      colSpan={colSpan}
      radius="2xl"
      padding="md"
      style={{ justifyContent: 'space-between', minBlockSize: '252px', ...style }}
    >
      {/* Topo: Eyebrow técnico + Medalhão circular Ink (ref04.webp) */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '0.5rem 0.75rem',
          minInlineSize: 0,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', minInlineSize: 0, flex: '1 1 110px' }}>
          <span
            style={{
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.72rem',
              fontWeight: 600,
              letterSpacing: '0.09em',
              textTransform: 'uppercase',
              color: SYNTAXIS_PALETTE.neutral.ink,
            }}
          >
            {eyebrow}
          </span>
          <span
            className="stx-tabular"
            style={{
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.75rem',
              fontWeight: 500,
              color: SYNTAXIS_PALETTE.forest[900],
            }}
          >
            {referenceStamp}
          </span>
        </div>

        <span
          aria-hidden="true"
          style={{
            width: '40px',
            height: '40px',
            borderRadius: 'var(--stx-radius-pill)',
            backgroundColor: SYNTAXIS_PALETTE.neutral.ink,
            color: SYNTAXIS_PALETTE.lime[500],
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: `0 4px 12px ${withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.18)}`,
          }}
        >
          {cornerIcon ?? <ArrowUpRight size={18} style={{ display: 'block' }} />}
        </span>
      </div>

      {/* Centro/Base: Título semântico + Métrica Hero Tabular + Delta SC 1.4.1 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBlockStart: '0.5rem' }}>
        <HeadingTag
          className="stx-heading"
          style={{
            fontSize: '0.95rem',
            fontWeight: 600,
            lineHeight: 1.3,
            color: SYNTAXIS_PALETTE.forest[900],
            margin: 0,
          }}
        >
          {title}
        </HeadingTag>

        <TabularMetric
          value={value}
          unit={unit}
          size="hero"
          style={{
            color: SYNTAXIS_PALETTE.neutral.ink,
            fontSize: 'clamp(1.45rem, 1.2rem + 0.8vw, 2.15rem)',
            flexWrap: 'wrap',
            maxInlineSize: '100%',
          }}
        />

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            paddingBlockStart: '0.5rem',
            borderBlockStart: `1px solid ${withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.14)}`,
          }}
        >
          <span
            className="stx-tabular"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.28rem 0.68rem',
              borderRadius: 'var(--stx-radius-pill)',
              backgroundColor: SYNTAXIS_PALETTE.neutral.ink,
              color: SYNTAXIS_PALETTE.lime[300],
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.73rem',
              fontWeight: 600,
              lineHeight: 1,
            }}
          >
            {deltaDirection === 'up' ? (
              <TrendingUp size={13} aria-hidden="true" style={{ display: 'block' }} />
            ) : (
              <TrendingDown size={13} aria-hidden="true" style={{ display: 'block' }} />
            )}
            <span className="stx-chip-label">{deltaText}</span>
          </span>

          {footnote && (
            <span
              style={{
                fontFamily: 'var(--stx-font-data)',
                fontSize: '0.72rem',
                fontWeight: 500,
                color: SYNTAXIS_PALETTE.forest[900],
              }}
            >
              {footnote}
            </span>
          )}
        </div>
      </div>
    </BentoCard>
  );
}

/* ==========================================================================
   2. SYNTAXIS SPARKLINE KPI WIDGET (ref02.webp Bank.io `$2779 Savings`)
   - Superfície Deep Forest (#0F3D27) com curva SVG suavizada em Lime-500
   ========================================================================== */
export interface SyntaxisSparklineKpiWidgetProps {
  eyebrow: string;
  title: string;
  value: string;
  unit?: string;
  deltaText: string;
  deltaDirection?: 'up' | 'down';
  series: readonly number[];
  seriesSummaryLabel: string;
  categoryLabel: string;
  actionLabel?: string;
  onAction?: () => void;
  colSpan?: BentoCardProps['colSpan'];
  headingLevel?: 2 | 3 | 4;
  style?: CSSProperties;
}

export function SyntaxisSparklineKpiWidget({
  eyebrow,
  title,
  value,
  unit,
  deltaText,
  deltaDirection = 'up',
  series,
  seriesSummaryLabel,
  categoryLabel,
  actionLabel = 'Simular aporte',
  onAction,
  colSpan,
  headingLevel = 3,
  style,
}: SyntaxisSparklineKpiWidgetProps) {
  const HeadingTag = `h${headingLevel}` as const;

  const sparkOption = useMemo<EChartsCoreOption>(() => {
    const safeSeries = series.length >= 2 ? [...series] : [0, 1];
    const min = Math.min(...safeSeries);
    const max = Math.max(...safeSeries);
    const span = max - min || 1;
    const lastIdx = safeSeries.length - 1;

    return {
      grid: { left: 6, right: 8, top: 10, bottom: 10, containLabel: false },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        show: false,
        data: safeSeries.map((_, idx) => String(idx)),
      },
      yAxis: {
        type: 'value',
        show: false,
        min: min - span * 0.12,
        max: max + span * 0.14,
      },
      series: [
        {
          type: 'line',
          data: safeSeries,
          smooth: 0.4,
          showSymbol: false,
          lineStyle: {
            color: SYNTAXIS_PALETTE.lime[500],
            width: 2.4,
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: withAlpha(SYNTAXIS_PALETTE.lime[500], 0.32) },
                { offset: 1, color: withAlpha(SYNTAXIS_PALETTE.grove[500], 0) },
              ],
            },
          },
          markPoint: {
            symbol: 'circle',
            symbolSize: 11,
            label: { show: false },
            itemStyle: {
              color: SYNTAXIS_PALETTE.lime[500],
              borderColor: SYNTAXIS_PALETTE.neutral.deepForest,
              borderWidth: 2,
            },
            data: [{ coord: [lastIdx, safeSeries[lastIdx]] }],
          },
        },
      ],
    };
  }, [series]);

  return (
    <BentoCard
      surface="deepForest"
      colSpan={colSpan}
      radius="2xl"
      padding="md"
      style={{ justifyContent: 'space-between', minBlockSize: '252px', ...style }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', minInlineSize: 0 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.4rem 0.5rem',
            minInlineSize: 0,
          }}
        >
          <span
            style={{
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.72rem',
              fontWeight: 600,
              letterSpacing: '0.09em',
              textTransform: 'uppercase',
              color: SYNTAXIS_PALETTE.lime[300],
              minInlineSize: 0,
            }}
          >
            {eyebrow}
          </span>

          <SyntaxisTag
            tone={deltaDirection === 'up' ? 'grove' : 'error'}
            mono
            onDarkSurface
            icon={
              deltaDirection === 'up' ? (
                <TrendingUp size={12} aria-hidden="true" />
              ) : (
                <TrendingDown size={12} aria-hidden="true" />
              )
            }
          >
            {deltaText}
          </SyntaxisTag>
        </div>

        <HeadingTag
          className="stx-heading"
          style={{
            fontSize: '0.95rem',
            fontWeight: 500,
            color: SYNTAXIS_PALETTE.grove[100],
            margin: 0,
          }}
        >
          {title}
        </HeadingTag>

        <TabularMetric
          value={value}
          unit={unit}
          size="hero"
          style={{
            color: SYNTAXIS_PALETTE.neutral.chalk,
            fontSize: 'clamp(1.45rem, 1.2rem + 0.75vw, 2.05rem)',
            flexWrap: 'wrap',
            maxInlineSize: '100%',
            overflowWrap: 'anywhere',
          }}
        />
      </div>

      {/* Curva Sparkline ECharts (SVGRenderer) estilo ref02 + resumo textual para leitores de tela */}
      <div style={{ position: 'relative', inlineSize: '100%', marginBlock: '0.15rem' }}>
        <span className="visually-hidden">{seriesSummaryLabel}</span>
        <SyntaxisEChart
          option={sparkOption}
          heightPx={74}
          fallbackWidthPx={280}
          ariaLabel={seriesSummaryLabel}
          decorative
        />
      </div>

      {/* Rodapé translúcido estilo ref02 com categoria + ação tátil */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.625rem',
          padding: '0.5rem 0.65rem 0.5rem 0.85rem',
          borderRadius: 'var(--stx-radius-pill)',
          backgroundColor: withAlpha(SYNTAXIS_PALETTE.neutral.white, 0.07),
          border: `1px solid ${withAlpha(SYNTAXIS_PALETTE.grove[100], 0.16)}`,
        }}
      >
        <span
          style={{
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.74rem',
            fontWeight: 500,
            color: SYNTAXIS_PALETTE.grove[100],
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {categoryLabel}
        </span>

        {onAction && (
          <SyntaxisButton
            variant="cta-lime"
            size="sm"
            leadingIcon={<Plus size={14} />}
            onClick={onAction}
          >
            {actionLabel}
          </SyntaxisButton>
        )}
      </div>
    </BentoCard>
  );
}

/* ==========================================================================
   3. SYNTAXIS CAPACITY KPI WIDGET (ref03.webp Uxperia `$65,258 Funding capacity`)
   - Usa <progress class="stx-progress"> nativo (Modern Web Guidance: progress)
   ========================================================================== */
export interface SyntaxisCapacitySlice {
  id: string;
  label: string;
  shareText: string;
  tone: 'forest' | 'grove' | 'lime';
}

export interface SyntaxisCapacityKpiWidgetProps {
  eyebrow: string;
  title: string;
  availableFormatted: string;
  availableUnit?: string;
  usedAmount: number;
  limitAmount: number;
  usedSummaryText: string;
  slices?: readonly SyntaxisCapacitySlice[];
  colSpan?: BentoCardProps['colSpan'];
  headingLevel?: 2 | 3 | 4;
  style?: CSSProperties;
}

export function SyntaxisCapacityKpiWidget({
  eyebrow,
  title,
  availableFormatted,
  availableUnit,
  usedAmount,
  limitAmount,
  usedSummaryText,
  slices = [],
  colSpan,
  headingLevel = 3,
  style,
}: SyntaxisCapacityKpiWidgetProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const headingId = useId();
  const safeLimit = limitAmount > 0 ? limitAmount : 100;
  const clampedUsed = Math.min(Math.max(usedAmount, 0), safeLimit);
  const ratioPct = ((clampedUsed / safeLimit) * 100).toFixed(1).replace('.', ',');

  const sliceDotColor = (tone: SyntaxisCapacitySlice['tone']) => {
    if (tone === 'lime') return SYNTAXIS_PALETTE.lime[500];
    if (tone === 'grove') return SYNTAXIS_PALETTE.grove[500];
    return isDark ? SYNTAXIS_PALETTE.forest[300] : SYNTAXIS_PALETTE.forest[500];
  };

  return (
    <BentoCard
      surface="white"
      colSpan={colSpan}
      radius="2xl"
      padding="md"
      eyebrow={eyebrow}
      title={title}
      headingId={headingId}
      headingLevel={headingLevel}
      headerExtra={
        <SyntaxisTag tone="mint" mono>
          {ratioPct}% utilizado
        </SyntaxisTag>
      }
      style={{ justifyContent: 'space-between', minBlockSize: '252px', ...style }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <TabularMetric
          value={availableFormatted}
          unit={availableUnit}
          size="hero"
          style={{
            fontSize: 'clamp(1.4rem, 1.15rem + 0.75vw, 1.95rem)',
            flexWrap: 'wrap',
            maxInlineSize: '100%',
          }}
        />

        {/* Native <progress> sem texto interno e sem tabindex (Modern Web Guidance: progress) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          <progress
            className="stx-progress"
            value={clampedUsed}
            max={safeLimit}
            aria-labelledby={headingId}
            style={
              {
                '--progress-bar-height': '11px',
                '--progress-bar-fill': isDark
                  ? SYNTAXIS_PALETTE.lime[500]
                  : SYNTAXIS_PALETTE.grove[500],
                '--progress-bar-track': isDark
                  ? SYNTAXIS_INK_SCALE[750]
                  : SYNTAXIS_PALETTE.neutral.mint,
              } as CSSProperties
            }
          />
          <span
            className="stx-tabular"
            style={{
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.75rem',
              color: 'var(--stx-muted-fg)',
            }}
          >
            {usedSummaryText}
          </span>
        </div>
      </div>

      {slices.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.45rem',
            paddingBlockStart: '0.65rem',
            borderBlockStart: '1px solid var(--stx-border)',
          }}
        >
          {slices.map((slice) => (
            <span
              key={slice.id}
              className="stx-tabular"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.26rem 0.6rem',
                borderRadius: 'var(--stx-radius-pill)',
                backgroundColor: isDark ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.chalk,
                border: '1px solid var(--stx-border)',
                fontSize: '0.73rem',
                fontWeight: 500,
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '9999px',
                  backgroundColor: sliceDotColor(slice.tone),
                  flexShrink: 0,
                }}
              />
              <span>{slice.label}</span>
              <strong style={{ fontFamily: 'var(--stx-font-data)', fontWeight: 600 }}>
                {slice.shareText}
              </strong>
            </span>
          ))}
        </div>
      )}
    </BentoCard>
  );
}

/* ==========================================================================
   4. SYNTAXIS STATISTIC PAIR WIDGET (ref04.webp `1.5M+ / 2.3%` Antd v6 Statistic)
   ========================================================================== */
export interface SyntaxisStatisticEntry {
  label: string;
  value: string | number;
  suffix?: string;
  deltaText?: string;
  deltaTone?: 'grove' | 'error' | 'neutral';
}

export interface SyntaxisStatisticPairWidgetProps {
  eyebrow?: string;
  title?: string;
  primary: SyntaxisStatisticEntry;
  secondary: SyntaxisStatisticEntry;
  footnote?: string;
  surface?: BentoSurfaceTone;
  colSpan?: BentoCardProps['colSpan'];
  headingLevel?: 2 | 3 | 4;
  style?: CSSProperties;
}

export function SyntaxisStatisticPairWidget({
  eyebrow,
  title,
  primary,
  secondary,
  footnote,
  surface = 'chalk',
  colSpan,
  headingLevel = 3,
  style,
}: SyntaxisStatisticPairWidgetProps) {
  const entries = [primary, secondary] as const;

  return (
    <BentoCard
      surface={surface}
      colSpan={colSpan}
      radius="2xl"
      padding="md"
      eyebrow={eyebrow}
      title={title}
      headingLevel={headingLevel}
      footer={
        footnote ? (
          <span
            style={{
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.73rem',
              color: 'var(--stx-muted-fg)',
            }}
          >
            {footnote}
          </span>
        ) : undefined
      }
      style={style}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '1.125rem',
          alignItems: 'start',
        }}
      >
        {entries.map((entry) => (
          <div
            key={entry.label}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.45rem',
              padding: '0.85rem 1rem',
              borderRadius: 'var(--stx-radius-lg)',
              backgroundColor: 'var(--stx-card)',
              border: '1px solid var(--stx-border)',
            }}
          >
            <Statistic
              title={
                <span
                  style={{
                    fontFamily: 'var(--stx-font-data)',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    letterSpacing: '0.07em',
                    textTransform: 'uppercase',
                    color: 'var(--stx-muted-fg)',
                  }}
                >
                  {entry.label}
                </span>
              }
              value={entry.value}
              suffix={entry.suffix}
              styles={{
                content: {
                  fontFamily: 'var(--stx-font-display)',
                  fontVariantNumeric: 'tabular-nums',
                  fontWeight: 600,
                  fontSize: '1.75rem',
                  letterSpacing: '-0.025em',
                  color: 'var(--stx-fg)',
                },
              }}
            />
            {entry.deltaText && (
              <div>
                <SyntaxisTag
                  tone={entry.deltaTone ?? 'grove'}
                  mono
                  shape="compact"
                >
                  {entry.deltaText}
                </SyntaxisTag>
              </div>
            )}
          </div>
        ))}
      </div>
    </BentoCard>
  );
}
