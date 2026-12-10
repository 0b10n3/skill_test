'use client';
import type { EChartsCoreOption } from 'echarts/core';
import { useId, useMemo, useState, type CSSProperties } from 'react';
import { formatBrlCurrency, formatPtBrNumber } from '../finance/brazilianRates';
import { formatSyntaxisEChartsTooltip } from '../theme/echartsTheme';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_SEMANTIC_TINTS,
  SYNTAXIS_TYPOGRAPHY,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { BentoCard, type BentoCardProps } from './BentoCard';
import { SyntaxisEChart } from './SyntaxisEChart';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';

function formatCompactBrl(value: number): string {
  if (Math.abs(value) >= 1_000_000) {
    return `R$ ${formatPtBrNumber(value / 1_000_000, 3)} mi`;
  }
  if (Math.abs(value) >= 100_000) {
    return `R$ ${formatPtBrNumber(value / 1_000, 1)} mil`;
  }
  return formatBrlCurrency(value);
}

/* ==========================================================================
   1. SYNTAXIS PORTFOLIO PERFORMANCE CHART (ECharts Line + DataZoom + MarkLine)
   ========================================================================== */
export interface SyntaxisPortfolioSeriesPoint {
  periodLabel: string;
  portfolioPct: number;
  benchmarkPct: number;
  inflationTargetPct?: number;
}

export interface SyntaxisPortfolioPerformanceChartProps {
  eyebrow: string;
  title: string;
  caption: string;
  portfolioLabel?: string;
  benchmarkLabel: string;
  inflationLabel?: string;
  headlineReturnText: string;
  headlineAlphaText: string;
  annualTargetPct?: number;
  points: readonly SyntaxisPortfolioSeriesPoint[];
  colSpan?: BentoCardProps['colSpan'];
  headingLevel?: 2 | 3 | 4;
  style?: CSSProperties;
}

export function SyntaxisPortfolioPerformanceChart({
  eyebrow,
  title,
  caption,
  portfolioLabel = 'Carteira Syntaxis Quant',
  benchmarkLabel,
  inflationLabel = 'IPCA + 6% Meta',
  headlineReturnText,
  headlineAlphaText,
  annualTargetPct,
  points,
  colSpan,
  headingLevel = 3,
  style,
}: SyntaxisPortfolioPerformanceChartProps) {
  const { resolvedMode, echartsTheme } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const captionId = useId();

  const primaryColor = isDark ? SYNTAXIS_PALETTE.lime[500] : SYNTAXIS_PALETTE.forest[500];
  const benchmarkColor = isDark ? SYNTAXIS_INK_SCALE[300] : SYNTAXIS_PALETTE.neutral.slate;
  const inflationColor = isDark ? SYNTAXIS_PALETTE.grove[300] : SYNTAXIS_PALETTE.grove[700];
  const hasInflation = points.some((p) => p.inflationTargetPct !== undefined);
  const lastPoint = points[points.length - 1];

  const option = useMemo<EChartsCoreOption>(() => {
    return {
      tooltip: {
        ...echartsTheme.tooltip,
        trigger: 'axis',
        axisPointer: echartsTheme.tooltip.axisPointer,
        formatter: (params: unknown) => {
          const list = Array.isArray(params) ? params : [params];
          const first = list[0] as { dataIndex?: number } | undefined;
          const pt = points[first?.dataIndex ?? 0];
          if (!pt) return '';
          const spreadBps = Math.round((pt.portfolioPct - pt.benchmarkPct) * 100);
          const sign = spreadBps >= 0 ? '+' : '−';
          return formatSyntaxisEChartsTooltip({
            eyebrow: pt.periodLabel,
            deltaText: `${sign}${Math.abs(spreadBps)} bps`,
            deltaPositive: spreadBps >= 0,
            headlineValue: `${formatPtBrNumber(pt.portfolioPct, 2)}%`,
            secondaryText: `${benchmarkLabel} ${formatPtBrNumber(pt.benchmarkPct, 2)}%`,
            rows: [
              {
                label: portfolioLabel,
                value: `${formatPtBrNumber(pt.portfolioPct, 2)}%`,
                dotColor: primaryColor,
              },
              ...(pt.inflationTargetPct !== undefined
                ? [
                    {
                      label: inflationLabel,
                      value: `${formatPtBrNumber(pt.inflationTargetPct, 2)}%`,
                      dotColor: inflationColor,
                    },
                  ]
                : []),
            ],
          });
        },
      },
      legend: { show: false },
      grid: {
        left: 56,
        right: 20,
        top: 20,
        bottom: 60,
        containLabel: false,
      },
      dataZoom: [
        { type: 'inside', start: 0, end: 100 },
        {
          type: 'slider',
          height: 20,
          bottom: 8,
          borderColor: echartsTheme.dataZoom.borderColor,
          fillerColor: echartsTheme.dataZoom.fillerColor,
          handleStyle: { color: echartsTheme.dataZoom.handleColor },
          textStyle: {
            color: echartsTheme.dataZoom.textColor,
            fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.data,
            fontSize: 10,
          },
          dataBackground: {
            lineStyle: { color: echartsTheme.dataZoom.dataLineColor },
            areaStyle: { color: echartsTheme.dataZoom.dataAreaColor },
          },
        },
      ],
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: points.map((p) => p.periodLabel),
        axisLine: { lineStyle: { color: echartsTheme.axis.lineColor } },
        axisLabel: {
          color: echartsTheme.axis.labelColor,
          fontFamily: echartsTheme.axis.fontFamily,
          fontSize: 11,
        },
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: {
          lineStyle: {
            color: echartsTheme.axis.splitLineColor,
            type: 'dashed',
          },
        },
        axisLabel: {
          color: echartsTheme.axis.labelColor,
          fontFamily: echartsTheme.axis.fontFamily,
          fontSize: 11,
          formatter: (val: number) => `${formatPtBrNumber(val, 1)}%`,
        },
      },
      series: [
        {
          name: portfolioLabel,
          type: 'line',
          smooth: 0.35,
          symbol: 'circle',
          symbolSize: 6,
          data: points.map((p) => p.portfolioPct),
          itemStyle: { color: primaryColor },
          lineStyle: { color: primaryColor, width: 2.6 },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                {
                  offset: 0,
                  color: isDark ? withAlpha(SYNTAXIS_PALETTE.lime[500], 0.28) : withAlpha(SYNTAXIS_PALETTE.grove[500], 0.24),
                },
                {
                  offset: 1,
                  color: isDark ? withAlpha(SYNTAXIS_PALETTE.lime[500], 0) : withAlpha(SYNTAXIS_PALETTE.grove[500], 0),
                },
              ],
            },
          },
          markLine:
            annualTargetPct !== undefined
              ? {
                  silent: true,
                  symbol: 'none',
                  label: {
                    show: true,
                    position: 'insideEndTop',
                    formatter: `Meta ${formatPtBrNumber(annualTargetPct, 1)}%`,
                    fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.data,
                    fontSize: 10,
                    color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
                  },
                  lineStyle: {
                    color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
                    type: 'dotted',
                    width: 1.4,
                  },
                  data: [{ yAxis: annualTargetPct }],
                }
              : undefined,
        },
        {
          name: benchmarkLabel,
          type: 'line',
          smooth: 0.35,
          showSymbol: false,
          data: points.map((p) => p.benchmarkPct),
          itemStyle: { color: benchmarkColor },
          lineStyle: { color: benchmarkColor, width: 1.8, type: 'dashed' },
        },
        ...(hasInflation
          ? [
              {
                name: inflationLabel,
                type: 'line',
                smooth: 0.35,
                showSymbol: false,
                data: points.map((p) => p.inflationTargetPct ?? null),
                itemStyle: { color: inflationColor },
                lineStyle: { color: inflationColor, width: 1.5, type: 'dotted' },
              },
            ]
          : []),
      ],
    };
  }, [
    annualTargetPct,
    benchmarkColor,
    benchmarkLabel,
    echartsTheme,
    hasInflation,
    inflationColor,
    inflationLabel,
    isDark,
    points,
    portfolioLabel,
    primaryColor,
  ]);

  return (
    <BentoCard
      surface="white"
      colSpan={colSpan}
      radius="2xl"
      padding="md"
      eyebrow={eyebrow}
      title={title}
      headingLevel={headingLevel}
      headerExtra={
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span
            className="stx-tabular"
            style={{
              fontFamily: 'var(--stx-font-display)',
              fontSize: '1.2rem',
              fontWeight: 700,
              color: 'var(--stx-fg)',
            }}
          >
            {headlineReturnText}
          </span>
          <SyntaxisTag tone="lime" mono>
            {headlineAlphaText}
          </SyntaxisTag>
        </div>
      }
      className="stx-dashboard-region"
      style={style}
    >
      <figure
        aria-labelledby={captionId}
        style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
      >
        {/* Legenda HTML limpa fora do canvas SVG para nunca sobrepor o eixo Y */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.5rem 1.1rem',
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.75rem',
            color: 'var(--stx-muted-fg)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <span
              aria-hidden="true"
              style={{
                width: '14px',
                height: '3px',
                borderRadius: '9999px',
                backgroundColor: primaryColor,
              }}
            />
            <span style={{ color: 'var(--stx-fg)', fontWeight: 500 }}>{portfolioLabel}</span>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <span
              aria-hidden="true"
              style={{
                width: '14px',
                height: '0px',
                borderBlockStart: `2px dashed ${benchmarkColor}`,
              }}
            />
            <span>{benchmarkLabel}</span>
          </span>
          {hasInflation && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <span
                aria-hidden="true"
                style={{
                  width: '14px',
                  height: '0px',
                  borderBlockStart: `2px dotted ${inflationColor}`,
                }}
              />
              <span>{inflationLabel}</span>
            </span>
          )}
        </div>

        <div
          style={{
            padding: '0.65rem 0.5rem 0.35rem',
            borderRadius: 'var(--stx-radius-lg)',
            backgroundColor: echartsTheme.surfaceBg,
            border: '1px solid var(--stx-border)',
          }}
        >
          <SyntaxisEChart
            option={option}
            heightPx={300}
            fallbackWidthPx={680}
            ariaLabel={`${title}: ${headlineReturnText} (${headlineAlphaText})`}
          />
        </div>

        {/* Faixa de micro-métricas de resumo para equilibrar densidade com o card lateral */}
        {lastPoint && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '0.6rem',
            }}
          >
            <div
              style={{
                padding: '0.55rem 0.75rem',
                borderRadius: 'var(--stx-radius-md)',
                backgroundColor: echartsTheme.surfaceBg,
                border: '1px solid var(--stx-border)',
              }}
            >
              <span
                style={{
                  display: 'block',
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: '0.68rem',
                  color: 'var(--stx-muted-fg)',
                  textTransform: 'uppercase',
                }}
              >
                Retorno Carteira
              </span>
              <strong
                className="stx-tabular"
                style={{ fontFamily: 'var(--stx-font-data)', fontSize: '0.92rem' }}
              >
                {headlineReturnText}
              </strong>
            </div>
            <div
              style={{
                padding: '0.55rem 0.75rem',
                borderRadius: 'var(--stx-radius-md)',
                backgroundColor: echartsTheme.surfaceBg,
                border: '1px solid var(--stx-border)',
              }}
            >
              <span
                style={{
                  display: 'block',
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: '0.68rem',
                  color: 'var(--stx-muted-fg)',
                  textTransform: 'uppercase',
                }}
              >
                {benchmarkLabel}
              </span>
              <strong
                className="stx-tabular"
                style={{ fontFamily: 'var(--stx-font-data)', fontSize: '0.92rem' }}
              >
                +{formatPtBrNumber(lastPoint.benchmarkPct, 2)}%
              </strong>
            </div>
            <div
              style={{
                padding: '0.55rem 0.75rem',
                borderRadius: 'var(--stx-radius-md)',
                backgroundColor: echartsTheme.surfaceBg,
                border: '1px solid var(--stx-border)',
              }}
            >
              <span
                style={{
                  display: 'block',
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: '0.68rem',
                  color: 'var(--stx-muted-fg)',
                  textTransform: 'uppercase',
                }}
              >
                Spread Alpha
              </span>
              <strong
                className="stx-tabular"
                style={{
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: '0.92rem',
                  color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
                }}
              >
                {headlineAlphaText}
              </strong>
            </div>
          </div>
        )}

        <figcaption
          id={captionId}
          style={{ fontSize: '0.78rem', color: 'var(--stx-muted-fg)', lineHeight: 1.45 }}
        >
          {caption}
        </figcaption>

        <table className="visually-hidden">
          <caption>Série de performance acumulada — {title}</caption>
          <thead>
            <tr>
              <th scope="col">Período</th>
              <th scope="col">{portfolioLabel}</th>
              <th scope="col">{benchmarkLabel}</th>
              <th scope="col">Spread Alpha (bps)</th>
            </tr>
          </thead>
          <tbody>
            {points.map((pt) => {
              const bps = Math.round((pt.portfolioPct - pt.benchmarkPct) * 100);
              return (
                <tr key={pt.periodLabel}>
                  <th scope="row">{pt.periodLabel}</th>
                  <td>{formatPtBrNumber(pt.portfolioPct, 2)}%</td>
                  <td>{formatPtBrNumber(pt.benchmarkPct, 2)}%</td>
                  <td>
                    {bps >= 0 ? '+' : '−'}
                    {Math.abs(bps)} bps
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </figure>
    </BentoCard>
  );
}

/* ==========================================================================
   2. SYNTAXIS ALLOCATION DONUT CHART (ECharts Pie Anelar + Total Tabular)
   ========================================================================== */
export interface SyntaxisAllocationSlice {
  id: string;
  label: string;
  amountBrl: number;
  sharePct: number;
  durationYears: number;
}

export interface SyntaxisAllocationDonutChartProps {
  eyebrow: string;
  title: string;
  caption: string;
  totalLabel?: string;
  slices: readonly SyntaxisAllocationSlice[];
  colSpan?: BentoCardProps['colSpan'];
  headingLevel?: 2 | 3 | 4;
  style?: CSSProperties;
}

export function SyntaxisAllocationDonutChart({
  eyebrow,
  title,
  caption,
  totalLabel = 'Patrimônio',
  slices,
  colSpan,
  headingLevel = 3,
  style,
}: SyntaxisAllocationDonutChartProps) {
  const { resolvedMode, echartsTheme } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const captionId = useId();
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const totalBrl = useMemo(
    () => slices.reduce((acc, s) => acc + s.amountBrl, 0),
    [slices],
  );
  const activeSlice = selectedIdx !== null ? slices[selectedIdx] : undefined;

  const palette = useMemo(
    () =>
      isDark
        ? [
            SYNTAXIS_PALETTE.lime[500],
            SYNTAXIS_PALETTE.grove[300],
            SYNTAXIS_PALETTE.forest[300],
            SYNTAXIS_INK_SCALE[300],
            SYNTAXIS_PALETTE.semantic.info,
          ]
        : [
            SYNTAXIS_PALETTE.forest[500],
            SYNTAXIS_PALETTE.grove[500],
            SYNTAXIS_PALETTE.lime[500],
            SYNTAXIS_PALETTE.neutral.slate,
            SYNTAXIS_PALETTE.forest[700],
          ],
    [isDark],
  );

  const option = useMemo<EChartsCoreOption>(
    () => ({
      tooltip: {
        ...echartsTheme.tooltip,
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as { dataIndex?: number };
          const idx = p?.dataIndex ?? 0;
          const s = slices[idx];
          if (!s) return '';
          return formatSyntaxisEChartsTooltip({
            eyebrow: s.label,
            deltaText: `${formatPtBrNumber(s.sharePct, 1)}% do portfólio`,
            deltaPositive: true,
            headlineValue: formatBrlCurrency(s.amountBrl),
            secondaryText: `Dur. ${formatPtBrNumber(s.durationYears, 1)}a`,
            rows: [
              {
                label: 'Peso alvo',
                value: `${formatPtBrNumber(s.sharePct, 1)}%`,
                dotColor: palette[idx % palette.length],
              },
            ],
          });
        },
      },
      series: [
        {
          name: title,
          type: 'pie',
          radius: ['68%', '88%'],
          center: ['50%', '50%'],
          padAngle: 2,
          avoidLabelOverlap: true,
          label: { show: false },
          labelLine: { show: false },
          itemStyle: {
            borderRadius: 8,
            borderColor: isDark ? SYNTAXIS_INK_SCALE[900] : SYNTAXIS_PALETTE.neutral.chalk,
            borderWidth: 2,
          },
          data: slices.map((s, idx) => ({
            name: s.label,
            value: s.amountBrl,
            itemStyle: {
              color: palette[idx % palette.length],
              opacity: selectedIdx === null || selectedIdx === idx ? 1 : 0.45,
            },
          })),
        },
      ],
    }),
    [echartsTheme.tooltip, isDark, palette, selectedIdx, slices, title],
  );

  const pieEvents = useMemo(
    () => ({
      click: (params: unknown) => {
        const p = params as { dataIndex?: number };
        if (typeof p?.dataIndex === 'number') {
          setSelectedIdx((prev) => (prev === p.dataIndex ? null : (p.dataIndex ?? null)));
        }
      },
    }),
    [],
  );

  return (
    <BentoCard
      surface="white"
      colSpan={colSpan}
      radius="2xl"
      padding="md"
      eyebrow={eyebrow}
      title={title}
      headingLevel={headingLevel}
      className="stx-dashboard-region"
      style={style}
    >
      <figure
        aria-labelledby={captionId}
        style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: '0.8rem' }}
      >
        <div
          style={{
            position: 'relative',
            borderRadius: 'var(--stx-radius-lg)',
            backgroundColor: echartsTheme.surfaceBg,
            border: '1px solid var(--stx-border)',
            padding: '0.4rem',
          }}
        >
          <SyntaxisEChart
            option={option}
            heightPx={232}
            fallbackWidthPx={340}
            ariaLabel={`${title}: total ${formatBrlCurrency(totalBrl)}`}
            onEvents={pieEvents}
          />

          {/* Rótulo central tabular compacto que cabe com folga dentro do buraco 68% */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              textAlign: 'center',
              paddingInline: '2.4rem',
              gap: '0.12rem',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--stx-font-data)',
                fontSize: '0.64rem',
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                color: 'var(--stx-muted-fg)',
                maxInlineSize: '126px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {activeSlice ? activeSlice.label : totalLabel}
            </span>
            <strong
              className="stx-tabular"
              style={{
                fontFamily: 'var(--stx-font-display)',
                fontSize: '0.98rem',
                fontWeight: 700,
                color: 'var(--stx-fg)',
                lineHeight: 1.2,
              }}
            >
              {formatCompactBrl(activeSlice ? activeSlice.amountBrl : totalBrl)}
            </strong>
            <span
              className="stx-tabular"
              style={{
                fontFamily: 'var(--stx-font-data)',
                fontSize: '0.68rem',
                color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
                fontWeight: 600,
              }}
            >
              {activeSlice ? `${formatPtBrNumber(activeSlice.sharePct, 1)}%` : '100,0%'}
            </span>
          </div>
        </div>

        {/* Breakdown clicável por teclado */}
        <div
          role="group"
          aria-label={`Classes de ativo de ${title}`}
          style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}
        >
          {slices.map((slice, idx) => {
            const isSelected = selectedIdx === idx;
            const swatch = palette[idx % palette.length];
            return (
              <button
                key={slice.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedIdx((prev) => (prev === idx ? null : idx))}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.35rem 0.6rem',
                  padding: '0.45rem 0.7rem',
                  borderRadius: 'var(--stx-radius-md)',
                  border: `1px solid ${
                    isSelected ? 'var(--stx-choice-selected-border)' : 'var(--stx-border)'
                  }`,
                  backgroundColor: isSelected
                    ? 'var(--stx-choice-selected-bg)'
                    : 'var(--stx-card)',
                  color: 'var(--stx-fg)',
                  cursor: 'pointer',
                  fontSize: '0.78rem',
                  textAlign: 'start',
                  minInlineSize: 0,
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    minInlineSize: 0,
                    flex: '1 1 130px',
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '9999px',
                      backgroundColor: swatch,
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      fontWeight: isSelected ? 600 : 500,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {slice.label}
                  </span>
                </span>
                <span
                  className="stx-tabular"
                  style={{
                    fontFamily: 'var(--stx-font-data)',
                    fontSize: '0.73rem',
                    color: 'var(--stx-muted-fg)',
                    flexShrink: 0,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <strong style={{ color: 'var(--stx-fg)' }}>
                    {formatPtBrNumber(slice.sharePct, 1)}%
                  </strong>{' '}
                  · {formatPtBrNumber(slice.durationYears, 1)}a
                </span>
              </button>
            );
          })}
        </div>

        <figcaption
          id={captionId}
          style={{ fontSize: '0.78rem', color: 'var(--stx-muted-fg)', lineHeight: 1.45 }}
        >
          {caption}
        </figcaption>

        <table className="visually-hidden">
          <caption>Composição de alocação — {title}</caption>
          <thead>
            <tr>
              <th scope="col">Classe</th>
              <th scope="col">Valor (BRL)</th>
              <th scope="col">Participação</th>
              <th scope="col">Duration</th>
            </tr>
          </thead>
          <tbody>
            {slices.map((s) => (
              <tr key={s.id}>
                <th scope="row">{s.label}</th>
                <td>{formatBrlCurrency(s.amountBrl)}</td>
                <td>{formatPtBrNumber(s.sharePct, 1)}%</td>
                <td>{formatPtBrNumber(s.durationYears, 1)} anos</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    </BentoCard>
  );
}

/* ==========================================================================
   3. SYNTAXIS MONTHLY ATTRIBUTION CHART (ECharts Bar Divergente + Alpha bps)
   ========================================================================== */
export interface SyntaxisMonthlyAttributionDatum {
  monthLabel: string;
  excessReturnPct: number;
  cumulativeAlphaBps: number;
}

export interface SyntaxisMonthlyAttributionChartProps {
  eyebrow: string;
  title: string;
  caption: string;
  items: readonly SyntaxisMonthlyAttributionDatum[];
  colSpan?: BentoCardProps['colSpan'];
  headingLevel?: 2 | 3 | 4;
  style?: CSSProperties;
}

export function SyntaxisMonthlyAttributionChart({
  eyebrow,
  title,
  caption,
  items,
  colSpan,
  headingLevel = 3,
  style,
}: SyntaxisMonthlyAttributionChartProps) {
  const { resolvedMode, echartsTheme } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const captionId = useId();

  const option = useMemo<EChartsCoreOption>(() => {
    const posBarColor = isDark ? SYNTAXIS_PALETTE.lime[500] : SYNTAXIS_PALETTE.grove[500];
    const negBarColor = isDark
      ? SYNTAXIS_SEMANTIC_TINTS.error.darkFg
      : SYNTAXIS_PALETTE.semantic.errorText;
    const lineColor = isDark ? SYNTAXIS_PALETTE.grove[300] : SYNTAXIS_PALETTE.forest[700];

    return {
      tooltip: {
        ...echartsTheme.tooltip,
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const first = arr[0] as { dataIndex?: number } | undefined;
          const d = items[first?.dataIndex ?? 0];
          if (!d) return '';
          const retSign = d.excessReturnPct >= 0 ? '+' : '−';
          const alphaSign = d.cumulativeAlphaBps >= 0 ? '+' : '−';
          return formatSyntaxisEChartsTooltip({
            eyebrow: d.monthLabel,
            deltaText: `${alphaSign}${Math.abs(d.cumulativeAlphaBps)} bps acum.`,
            deltaPositive: d.cumulativeAlphaBps >= 0,
            headlineValue: `${retSign}${formatPtBrNumber(Math.abs(d.excessReturnPct), 2)}%`,
            secondaryText: 'Excesso mensal',
            rows: [
              {
                label: 'Alpha acumulado',
                value: `${alphaSign}${Math.abs(d.cumulativeAlphaBps)} bps`,
                dotColor: lineColor,
              },
            ],
          });
        },
      },
      legend: {
        top: 2,
        left: 0,
        textStyle: echartsTheme.legend.textStyle,
      },
      grid: { left: 48, right: 54, top: 38, bottom: 28, containLabel: false },
      xAxis: {
        type: 'category',
        data: items.map((i) => i.monthLabel),
        axisLine: { lineStyle: { color: echartsTheme.axis.lineColor } },
        axisLabel: {
          color: echartsTheme.axis.labelColor,
          fontFamily: echartsTheme.axis.fontFamily,
          fontSize: 11,
        },
      },
      yAxis: [
        {
          type: 'value',
          name: 'Excesso %',
          nameTextStyle: {
            color: echartsTheme.axis.labelColor,
            fontFamily: echartsTheme.axis.fontFamily,
            fontSize: 10,
          },
          splitLine: {
            lineStyle: { color: echartsTheme.axis.splitLineColor, type: 'dashed' },
          },
          axisLabel: {
            color: echartsTheme.axis.labelColor,
            fontFamily: echartsTheme.axis.fontFamily,
            fontSize: 10,
            formatter: (v: number) => `${formatPtBrNumber(v, 1)}%`,
          },
        },
        {
          type: 'value',
          name: 'Alpha bps',
          nameTextStyle: {
            color: echartsTheme.axis.labelColor,
            fontFamily: echartsTheme.axis.fontFamily,
            fontSize: 10,
          },
          splitLine: { show: false },
          axisLabel: {
            color: echartsTheme.axis.labelColor,
            fontFamily: echartsTheme.axis.fontFamily,
            fontSize: 10,
            formatter: (v: number) => `${Math.round(v)}`,
          },
        },
      ],
      series: [
        {
          name: 'Excesso Mensal (%)',
          type: 'bar',
          barMaxWidth: 26,
          data: items.map((i) => ({
            value: i.excessReturnPct,
            itemStyle: {
              color: i.excessReturnPct >= 0 ? posBarColor : negBarColor,
              borderRadius: i.excessReturnPct >= 0 ? [8, 8, 2, 2] : [2, 2, 8, 8],
            },
          })),
        },
        {
          name: 'Alpha Acumulado (bps)',
          type: 'line',
          yAxisIndex: 1,
          smooth: 0.3,
          symbol: 'circle',
          symbolSize: 6,
          data: items.map((i) => i.cumulativeAlphaBps),
          itemStyle: { color: lineColor },
          lineStyle: { color: lineColor, width: 2.2 },
        },
      ],
    };
  }, [echartsTheme, isDark, items]);

  return (
    <BentoCard
      surface="white"
      colSpan={colSpan}
      radius="2xl"
      padding="md"
      eyebrow={eyebrow}
      title={title}
      headingLevel={headingLevel}
      className="stx-dashboard-region"
      style={style}
    >
      <figure
        aria-labelledby={captionId}
        style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}
      >
        <div
          style={{
            padding: '0.65rem 0.5rem 0.35rem',
            borderRadius: 'var(--stx-radius-lg)',
            backgroundColor: echartsTheme.surfaceBg,
            border: '1px solid var(--stx-border)',
          }}
        >
          <SyntaxisEChart
            option={option}
            heightPx={252}
            fallbackWidthPx={620}
            ariaLabel={`Atribuição mensal de alpha: ${title}`}
          />
        </div>

        <figcaption
          id={captionId}
          style={{ fontSize: '0.78rem', color: 'var(--stx-muted-fg)', lineHeight: 1.45 }}
        >
          {caption}
        </figcaption>

        <table className="visually-hidden">
          <caption>Atribuição mensal e alpha acumulado — {title}</caption>
          <thead>
            <tr>
              <th scope="col">Mês</th>
              <th scope="col">Excesso Mensal</th>
              <th scope="col">Alpha Acumulado</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.monthLabel}>
                <th scope="row">{item.monthLabel}</th>
                <td>
                  {item.excessReturnPct >= 0 ? '+' : '−'}
                  {formatPtBrNumber(Math.abs(item.excessReturnPct), 2)}%
                </td>
                <td>
                  {item.cumulativeAlphaBps >= 0 ? '+' : '−'}
                  {Math.abs(item.cumulativeAlphaBps)} bps
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    </BentoCard>
  );
}
