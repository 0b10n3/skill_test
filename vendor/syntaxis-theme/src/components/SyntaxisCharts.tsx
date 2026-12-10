'use client';
import { Segmented } from 'antd';
import type { EChartsCoreOption } from 'echarts/core';
import { TrendingDown, TrendingUp } from 'lucide-react';
import {
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_SEMANTIC_TINTS,
  SYNTAXIS_TYPOGRAPHY,
  withAlpha,
} from '../tokens/tokens';
import { formatSyntaxisEChartsTooltip } from '../theme/echartsTheme';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { BentoCard, type BentoCardProps } from './BentoCard';
import { SyntaxisEChart } from './SyntaxisEChart';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';

interface PlotCoord {
  x: number;
  y: number;
}

function formatPtNumber(val: number, decimals = 2): string {
  return val.toFixed(decimals).replace('.', ',');
}

/* ==========================================================================
   1. SYNTAXIS AREA CHART COM TOOLTIP ESCURO FLUTUANTE (Apache ECharts SVG)
   - <figure> + <figcaption> + tabela resumo .visually-hidden (WCAG 1.1.1)
   - Seletor de janela temporal (1M, 6M, 1A, 2A, Máx)
   - Vértices HTML <button> >= 26x26px (WCAG 2.5.8) com teclado ← / → / Home / End
   - Tooltip flutuante escuro em Ink (#141414 / #0C0C0B) com valor Chalk e delta Lime-300
   ========================================================================== */
export interface SyntaxisAreaDataPoint {
  label: string;
  fullDateLabel: string;
  primaryValue: number;
  benchmarkValue?: number;
  deltaBps: number;
}

export interface SyntaxisAreaTimeframeSeries {
  key: string;
  label: string;
  headlineReturnText: string;
  headlineDeltaText: string;
  points: readonly SyntaxisAreaDataPoint[];
}

export interface SyntaxisAreaChartProps {
  eyebrow: string;
  title: string;
  caption: string;
  primarySeriesName: string;
  benchmarkSeriesName?: string;
  valueSuffix?: string;
  timeframes: readonly SyntaxisAreaTimeframeSeries[];
  defaultTimeframeKey?: string;
  colSpan?: BentoCardProps['colSpan'];
  headingLevel?: 2 | 3 | 4;
  style?: CSSProperties;
}

export function SyntaxisAreaChart({
  eyebrow,
  title,
  caption,
  primarySeriesName,
  benchmarkSeriesName = 'Benchmark CDI',
  valueSuffix = '%',
  timeframes,
  defaultTimeframeKey,
  colSpan,
  headingLevel = 3,
  style,
}: SyntaxisAreaChartProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const captionId = useId();

  const [activeRangeKey, setActiveRangeKey] = useState<string>(
    () => defaultTimeframeKey ?? timeframes[0]?.key ?? '1A',
  );

  const currentSeries =
    timeframes.find((tf) => tf.key === activeRangeKey) ?? timeframes[0];
  const points = currentSeries?.points ?? [];

  const [selectedIdx, setSelectedIdx] = useState<number>(() =>
    Math.max(0, points.length - 2),
  );
  const vertexBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const safeIdx = Math.min(Math.max(0, selectedIdx), Math.max(0, points.length - 1));
  const activePoint = points[safeIdx];

  const handleRangeChange = (nextKey: string) => {
    setActiveRangeKey(nextKey);
    const nextSeries = timeframes.find((tf) => tf.key === nextKey);
    if (nextSeries && nextSeries.points.length > 0) {
      setSelectedIdx(Math.max(0, nextSeries.points.length - 2));
    }
  };

  const W = 600;
  const H = 224;
  const PAD_X = 22;
  const PAD_Y = 24;

  const allValues = points.flatMap((p) =>
    p.benchmarkValue !== undefined ? [p.primaryValue, p.benchmarkValue] : [p.primaryValue],
  );
  const rawMin = allValues.length > 0 ? Math.min(...allValues) : 0;
  const rawMax = allValues.length > 0 ? Math.max(...allValues) : 100;
  const span = rawMax - rawMin || 1;
  const minVal = rawMin - span * 0.12;
  const maxVal = rawMax + span * 0.16;
  const valueRange = maxVal - minVal || 1;

  const toPlotX = (idx: number) =>
    points.length <= 1
      ? W / 2
      : PAD_X + (idx / (points.length - 1)) * (W - PAD_X * 2);

  const toPlotY = (val: number) =>
    PAD_Y + (1 - (val - minVal) / valueRange) * (H - PAD_Y * 2);

  const primaryCoords: PlotCoord[] = points.map((p, idx) => ({
    x: toPlotX(idx),
    y: toPlotY(p.primaryValue),
  }));

  const yTicks = [0, 0.33, 0.66, 1].map((t) => ({
    val: maxVal - t * valueRange,
  }));

  const strokePrimary = isDark ? SYNTAXIS_PALETTE.lime[500] : SYNTAXIS_PALETTE.forest[500];
  const strokeBenchmark = isDark ? SYNTAXIS_INK_SCALE[400] : SYNTAXIS_PALETTE.neutral.slate;

  const activeCoord = primaryCoords[safeIdx] ?? { x: W / 2, y: H / 2 };
  const activeXPct = (activeCoord.x / W) * 100;
  const activeYPct = (activeCoord.y / H) * 100;
  const placeTooltipBelow = activeYPct < 38;

  const areaOption = useMemo<EChartsCoreOption>(() => {
    const hasBenchmark = points.some((p) => p.benchmarkValue !== undefined);
    const guideColor = isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[500];
    const gridColor = isDark ? SYNTAXIS_INK_SCALE[750] : SYNTAXIS_PALETTE.neutral.mist;

    return {
      grid: {
        left: `${((PAD_X / W) * 100).toFixed(2)}%`,
        right: `${((PAD_X / W) * 100).toFixed(2)}%`,
        top: PAD_Y,
        bottom: PAD_Y,
        containLabel: false,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        show: false,
        data: points.map((p) => p.label),
      },
      yAxis: {
        type: 'value',
        min: minVal,
        max: maxVal,
        interval: valueRange / 3,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { show: false },
        splitLine: {
          show: true,
          lineStyle: {
            color: gridColor,
            type: 'dashed',
            width: 1,
          },
        },
      },
      series: [
        {
          name: primarySeriesName,
          type: 'line',
          smooth: 0.35,
          showSymbol: false,
          data: points.map((p) => p.primaryValue),
          lineStyle: {
            color: strokePrimary,
            width: 2.6,
          },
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
          markLine: activePoint
            ? {
                silent: true,
                symbol: 'none',
                label: { show: false },
                lineStyle: {
                  color: guideColor,
                  type: 'dashed',
                  width: 1.3,
                  opacity: 0.7,
                },
                data: [{ xAxis: activePoint.label }],
              }
            : undefined,
        },
        ...(hasBenchmark
          ? [
              {
                name: benchmarkSeriesName,
                type: 'line',
                smooth: 0.35,
                showSymbol: false,
                data: points.map((p) => p.benchmarkValue ?? null),
                lineStyle: {
                  color: strokeBenchmark,
                  width: 1.75,
                  type: 'dashed',
                },
              },
            ]
          : []),
      ],
    };
  }, [
    activePoint,
    benchmarkSeriesName,
    isDark,
    maxVal,
    minVal,
    points,
    primarySeriesName,
    strokeBenchmark,
    strokePrimary,
    valueRange,
  ]);

  const handleVertexKeyDown = (idx: number, event: KeyboardEvent<HTMLButtonElement>) => {
    if (points.length === 0) return;
    let nextIdx: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIdx = Math.min(points.length - 1, idx + 1);
    } else if (event.key === 'ArrowLeft') {
      nextIdx = Math.max(0, idx - 1);
    } else if (event.key === 'Home') {
      nextIdx = 0;
    } else if (event.key === 'End') {
      nextIdx = points.length - 1;
    }

    if (nextIdx !== null && nextIdx !== idx) {
      event.preventDefault();
      setSelectedIdx(nextIdx);
      vertexBtnRefs.current[nextIdx]?.focus();
    }
  };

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
        <Segmented<string>
          size="small"
          aria-label="Janela temporal do gráfico"
          value={currentSeries?.key}
          onChange={handleRangeChange}
          options={timeframes.map((tf) => ({
            value: tf.key,
            label: tf.label,
          }))}
        />
      }
      style={style}
    >
      {/* Sumário superior de performance acumulada + legenda */}
      {currentSeries && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexWrap: 'wrap' }}>
            <span
              className="stx-tabular"
              style={{
                fontFamily: 'var(--stx-font-display)',
                fontSize: '1.5rem',
                fontWeight: 600,
                letterSpacing: '-0.025em',
              }}
            >
              {currentSeries.headlineReturnText}
            </span>
            <SyntaxisTag tone="grove" mono>
              {currentSeries.headlineDeltaText}
            </SyntaxisTag>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '1rem',
              fontSize: '0.76rem',
              color: 'var(--stx-muted-fg)',
              fontFamily: 'var(--stx-font-data)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
              <span
                aria-hidden="true"
                style={{
                  width: '12px',
                  height: '3px',
                  borderRadius: '9999px',
                  backgroundColor: strokePrimary,
                }}
              />
              <span>{primarySeriesName}</span>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
              <span
                aria-hidden="true"
                style={{
                  width: '12px',
                  height: '0px',
                  borderBlockStart: `2px dashed ${strokeBenchmark}`,
                }}
              />
              <span>{benchmarkSeriesName}</span>
            </span>
          </div>
        </div>
      )}

      <figure
        aria-labelledby={captionId}
        style={{
          margin: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: '0.65rem',
        }}
      >
        {/* Área de Plotagem: Escala Y + Canvas ECharts SVG + Pontos Focáveis + Tooltip Escuro ref04 */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '52px minmax(0, 1fr)',
            gap: '0.5rem',
            alignItems: 'stretch',
          }}
        >
          {/* Rótulos tabulares do eixo Y */}
          <div
            aria-hidden="true"
            className="stx-tabular"
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              paddingBlock: '14px',
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.7rem',
              color: 'var(--stx-muted-fg)',
              textAlign: 'end',
            }}
          >
            {yTicks.map((tick, idx) => (
              <span key={idx}>
                {formatPtNumber(tick.val, 1)}
                {valueSuffix}
              </span>
            ))}
          </div>

          {/* Box relativo 1:1 com ECharts SVG */}
          <div
            style={{
              position: 'relative',
              inlineSize: '100%',
              blockSize: `${H}px`,
              borderRadius: 'var(--stx-radius-lg)',
              backgroundColor: isDark ? SYNTAXIS_INK_SCALE[900] : SYNTAXIS_PALETTE.neutral.chalk,
              border: '1px solid var(--stx-border)',
              overflow: 'hidden',
            }}
          >
            <SyntaxisEChart
              option={areaOption}
              heightPx={H}
              fallbackWidthPx={W}
              ariaLabel={`${title} (${currentSeries?.label ?? ''})`}
              decorative
            />

            {/* Botões de vértice HTML (>= 26x26px WCAG 2.5.8, teclado ←/→ e hover) */}
            {points.map((pt, idx) => {
              const coord = primaryCoords[idx];
              const leftPct = (coord.x / W) * 100;
              const topPct = (coord.y / H) * 100;
              const isSelected = idx === safeIdx;
              const sign = pt.deltaBps >= 0 ? '+' : '−';
              const ariaDesc = `${pt.fullDateLabel}: ${primarySeriesName} ${formatPtNumber(pt.primaryValue)}${valueSuffix}${
                pt.benchmarkValue !== undefined
                  ? `, ${benchmarkSeriesName} ${formatPtNumber(pt.benchmarkValue)}${valueSuffix}`
                  : ''
              } (${sign}${formatPtNumber(Math.abs(pt.deltaBps), 0)} bps)`;

              return (
                <button
                  key={`${currentSeries?.key}-${pt.label}`}
                  ref={(el) => {
                    vertexBtnRefs.current[idx] = el;
                  }}
                  type="button"
                  className="stx-chart-vertex-btn"
                  data-active={isSelected ? 'true' : 'false'}
                  aria-label={ariaDesc}
                  aria-pressed={isSelected}
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onFocus={() => setSelectedIdx(idx)}
                  onClick={() => setSelectedIdx(idx)}
                  onKeyDown={(e) => handleVertexKeyDown(idx, e)}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                  }}
                >
                  <span className="stx-chart-vertex-dot" aria-hidden="true" />
                </button>
              );
            })}

            {/* Tooltip Flutuante Escuro Assinatura (ref04.webp Ink #141414) */}
            {activePoint && (
              <div
                data-testid="stx-area-dark-tooltip"
                style={{
                  position: 'absolute',
                  left: `clamp(19%, ${activeXPct}%, 81%)`,
                  top: placeTooltipBelow
                    ? `calc(${activeYPct}% + 18px)`
                    : `calc(${activeYPct}% - 16px)`,
                  transform: placeTooltipBelow
                    ? 'translate(-50%, 0)'
                    : 'translate(-50%, -100%)',
                  zIndex: 3,
                  pointerEvents: 'none',
                  minInlineSize: '188px',
                  padding: '0.625rem 0.8rem',
                  borderRadius: 'var(--stx-radius-md)',
                  backgroundColor: isDark ? SYNTAXIS_INK_SCALE[950] : SYNTAXIS_PALETTE.neutral.ink,
                  color: SYNTAXIS_PALETTE.neutral.chalk,
                  border: `1px solid ${SYNTAXIS_INK_SCALE[700]}`,
                  boxShadow: 'var(--stx-shadow-floating)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.28rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    fontFamily: 'var(--stx-font-data)',
                    fontSize: '0.68rem',
                    color: SYNTAXIS_INK_SCALE[300],
                  }}
                >
                  <span>{activePoint.fullDateLabel}</span>
                  <span
                    className="stx-tabular"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.2rem',
                      color:
                        activePoint.deltaBps >= 0
                          ? SYNTAXIS_PALETTE.lime[300]
                          : SYNTAXIS_SEMANTIC_TINTS.error.darkFg,
                      fontWeight: 600,
                    }}
                  >
                    {activePoint.deltaBps >= 0 ? (
                      <TrendingUp size={11} aria-hidden="true" />
                    ) : (
                      <TrendingDown size={11} aria-hidden="true" />
                    )}
                    {activePoint.deltaBps >= 0 ? '+' : '−'}
                    {formatPtNumber(Math.abs(activePoint.deltaBps), 0)} bps
                  </span>
                </div>

                <div
                  className="stx-tabular"
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                  }}
                >
                  <strong
                    style={{
                      fontFamily: 'var(--stx-font-display)',
                      fontSize: '1.08rem',
                      fontWeight: 600,
                      color: SYNTAXIS_PALETTE.neutral.chalk,
                    }}
                  >
                    {formatPtNumber(activePoint.primaryValue)}
                    {valueSuffix}
                  </strong>
                  {activePoint.benchmarkValue !== undefined && (
                    <span
                      style={{
                        fontFamily: 'var(--stx-font-data)',
                        fontSize: '0.7rem',
                        color: SYNTAXIS_INK_SCALE[300],
                      }}
                    >
                      CDI {formatPtNumber(activePoint.benchmarkValue)}
                      {valueSuffix}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Eixo X tabular */}
        <div
          aria-hidden="true"
          className="stx-tabular"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            paddingInlineStart: '60px',
            paddingInlineEnd: '8px',
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.71rem',
            color: 'var(--stx-muted-fg)',
          }}
        >
          {points.map((pt) => (
            <span key={pt.label}>{pt.label}</span>
          ))}
        </div>

        <figcaption
          id={captionId}
          style={{
            fontSize: '0.78rem',
            color: 'var(--stx-muted-fg)',
            lineHeight: 1.45,
          }}
        >
          {caption} Use <kbd style={{ fontFamily: 'var(--stx-font-data)' }}>Tab</kbd> e as setas{' '}
          <kbd style={{ fontFamily: 'var(--stx-font-data)' }}>←</kbd>/
          <kbd style={{ fontFamily: 'var(--stx-font-data)' }}>→</kbd> nos vértices para inspecionar.
        </figcaption>

        {/* Tabela resumo acessível para leitores de tela (WCAG 1.1.1) */}
        <table className="visually-hidden">
          <caption>
            Dados tabulares de {title} ({currentSeries?.label})
          </caption>
          <thead>
            <tr>
              <th scope="col">Período</th>
              <th scope="col">{primarySeriesName}</th>
              <th scope="col">{benchmarkSeriesName}</th>
              <th scope="col">Spread Alpha (bps)</th>
            </tr>
          </thead>
          <tbody>
            {points.map((pt) => (
              <tr key={pt.label}>
                <th scope="row">{pt.fullDateLabel}</th>
                <td>
                  {formatPtNumber(pt.primaryValue)}
                  {valueSuffix}
                </td>
                <td>
                  {pt.benchmarkValue !== undefined
                    ? `${formatPtNumber(pt.benchmarkValue)}${valueSuffix}`
                    : '—'}
                </td>
                <td>
                  {pt.deltaBps >= 0 ? '+' : '−'}
                  {formatPtNumber(Math.abs(pt.deltaBps), 0)} bps
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    </BentoCard>
  );
}

/* ==========================================================================
   2. SYNTAXIS BAR CHART COMPARATIVO (Apache ECharts SVG + Destaque Lime)
   ========================================================================== */
export interface SyntaxisBarDatum {
  id: string;
  shortLabel: string;
  fullName: string;
  netRatePct: number;
  grossInfo: string;
  taxRegime: string;
  highlight?: boolean;
}

export interface SyntaxisBarChartProps {
  eyebrow: string;
  title: string;
  caption: string;
  unitSuffix?: string;
  items: readonly SyntaxisBarDatum[];
  colSpan?: BentoCardProps['colSpan'];
  headingLevel?: 2 | 3 | 4;
  style?: CSSProperties;
}

export function SyntaxisBarChart({
  eyebrow,
  title,
  caption,
  unitSuffix = '% a.a.',
  items,
  colSpan,
  headingLevel = 3,
  style,
}: SyntaxisBarChartProps) {
  const { resolvedMode, echartsTheme } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const captionId = useId();

  const defaultSelected =
    items.findIndex((item) => item.highlight) >= 0
      ? items.findIndex((item) => item.highlight)
      : Math.max(0, items.length - 1);
  const [selectedIdx, setSelectedIdx] = useState<number>(defaultSelected);
  const activeBar = items[selectedIdx] ?? items[0];

  const maxRate = Math.max(...items.map((i) => i.netRatePct), 1);

  const barOption = useMemo<EChartsCoreOption>(() => {
    const labelColor = isDark ? SYNTAXIS_INK_SCALE[300] : SYNTAXIS_PALETTE.neutral.slate;
    const fgColor = isDark ? SYNTAXIS_PALETTE.neutral.chalk : SYNTAXIS_PALETTE.neutral.ink;

    return {
      tooltip: {
        ...echartsTheme.tooltip,
        trigger: 'axis',
        axisPointer: { type: 'none' },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const first = arr[0] as { dataIndex?: number } | undefined;
          const item = items[first?.dataIndex ?? 0];
          if (!item) return '';
          return formatSyntaxisEChartsTooltip({
            eyebrow: item.shortLabel,
            deltaText: item.taxRegime,
            deltaPositive: true,
            headlineValue: `${formatPtNumber(item.netRatePct)}${unitSuffix}`,
            secondaryText: item.grossInfo,
            rows: [{ label: item.fullName, value: 'Líquido' }],
          });
        },
      },
      grid: { left: 16, right: 16, top: 34, bottom: 32, containLabel: false },
      xAxis: {
        type: 'category',
        data: items.map((i) => i.shortLabel),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: labelColor,
          fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.body,
          fontSize: 11,
        },
      },
      yAxis: {
        type: 'value',
        show: false,
        max: maxRate * 1.18,
      },
      series: [
        {
          type: 'bar',
          barMaxWidth: 52,
          data: items.map((item, idx) => {
            const isSelected = idx === selectedIdx;
            const isWinner = Boolean(item.highlight);
            const barBg = isWinner
              ? SYNTAXIS_PALETTE.lime[500]
              : isSelected
                ? SYNTAXIS_PALETTE.grove[500]
                : isDark
                  ? SYNTAXIS_INK_SCALE[750]
                  : SYNTAXIS_PALETTE.grove[100];
            const barBorder = isSelected
              ? isDark
                ? SYNTAXIS_PALETTE.lime[300]
                : SYNTAXIS_PALETTE.forest[700]
              : isWinner
                ? SYNTAXIS_PALETTE.forest[500]
                : echartsTheme.surfaceBorder;

            return {
              value: item.netRatePct,
              itemStyle: {
                color: barBg,
                borderColor: barBorder,
                borderWidth: 1.5,
                borderRadius: [14, 14, 8, 8],
              },
              label: {
                show: true,
                position: 'top',
                formatter: `${formatPtNumber(item.netRatePct)}%`,
                fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.data,
                fontSize: 11,
                fontWeight: isSelected || isWinner ? 700 : 500,
                color: isWinner ? SYNTAXIS_PALETTE.neutral.ink : fgColor,
                backgroundColor: isWinner ? SYNTAXIS_PALETTE.lime[500] : 'transparent',
                borderRadius: isWinner ? 999 : 0,
                padding: isWinner ? [3, 7] : [0, 0],
              },
            };
          }),
        },
      ],
    };
  }, [echartsTheme, isDark, items, maxRate, selectedIdx, unitSuffix]);

  const barEvents = useMemo(
    () => ({
      click: (params: unknown) => {
        const p = params as { dataIndex?: number };
        if (typeof p?.dataIndex === 'number') {
          setSelectedIdx(p.dataIndex);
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
      style={style}
    >
      <figure
        aria-labelledby={captionId}
        style={{
          margin: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: '0.8rem',
          flex: 1,
        }}
      >
        <div
          style={{
            padding: '0.5rem 0.5rem 0.25rem',
            borderRadius: 'var(--stx-radius-lg)',
            backgroundColor: isDark ? SYNTAXIS_INK_SCALE[900] : SYNTAXIS_PALETTE.neutral.chalk,
            border: '1px solid var(--stx-border)',
          }}
        >
          <SyntaxisEChart
            option={barOption}
            heightPx={204}
            fallbackWidthPx={480}
            ariaLabel={`Comparativo de barras: ${title}`}
            onEvents={barEvents}
          />
        </div>

        {/* Seletor acessível por teclado sincronizado com as barras ECharts */}
        <div
          role="group"
          aria-label={`Comparativo de barras: ${title}`}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.45rem',
          }}
        >
          {items.map((item, idx) => {
            const isSelected = idx === selectedIdx;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedIdx(idx)}
                style={{
                  border: `1px solid ${
                    isSelected ? 'var(--stx-choice-selected-border)' : 'var(--stx-border)'
                  }`,
                  backgroundColor: isSelected
                    ? 'var(--stx-choice-selected-bg)'
                    : 'var(--stx-card)',
                  color: 'var(--stx-fg)',
                  borderRadius: 'var(--stx-radius-pill)',
                  padding: '0.32rem 0.72rem',
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: '0.73rem',
                  fontWeight: isSelected ? 600 : 500,
                  cursor: 'pointer',
                }}
              >
                {item.shortLabel} · {formatPtNumber(item.netRatePct)}%
              </button>
            );
          })}
        </div>

        {/* Painel de detalhe do instrumento selecionado */}
        {activeBar && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
              padding: '0.7rem 0.9rem',
              borderRadius: 'var(--stx-radius-md)',
              backgroundColor: isDark ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.mint,
              border: '1px solid var(--stx-border)',
              color: isDark ? SYNTAXIS_PALETTE.neutral.chalk : SYNTAXIS_PALETTE.neutral.ink,
              fontSize: '0.8125rem',
            }}
          >
            <div>
              <strong>{activeBar.fullName}</strong>{' '}
              <span style={{ opacity: 0.82 }}>· {activeBar.grossInfo}</span>
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <span
                className="stx-tabular"
                style={{ fontFamily: 'var(--stx-font-data)', fontWeight: 600 }}
              >
                Líquido: {formatPtNumber(activeBar.netRatePct)}
                {unitSuffix}
              </span>
              <SyntaxisTag
                tone={activeBar.highlight ? 'lime' : 'neutral'}
                mono
                shape="compact"
              >
                {activeBar.taxRegime}
              </SyntaxisTag>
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
          <caption>Dados comparativos de {title}</caption>
          <thead>
            <tr>
              <th scope="col">Instrumento</th>
              <th scope="col">Taxa Bruta</th>
              <th scope="col">Regime Fiscal</th>
              <th scope="col">Taxa Líquida Equivalente</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <th scope="row">{item.fullName}</th>
                <td>{item.grossInfo}</td>
                <td>{item.taxRegime}</td>
                <td>
                  {formatPtNumber(item.netRatePct)}
                  {unitSuffix}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    </BentoCard>
  );
}

/* ==========================================================================
   3. SYNTAXIS SKILL RADAR CHART (Radar Poligonal ECharts — Skill Check)
   - <figure> + <figcaption> + tabela acessível .visually-hidden (WCAG 1.1.1)
   - Seleção interativa por eixo com score do candidato vs. benchmark buy-side
   ========================================================================== */
export interface SyntaxisSkillRadarAxis {
  id: string;
  shortLabel: string;
  fullCompetency: string;
  candidateScore: number;
  benchmarkScore: number;
  recommendation: string;
}

export interface SyntaxisSkillRadarChartProps {
  eyebrow: string;
  title: string;
  caption: string;
  candidateLabel?: string;
  benchmarkLabel?: string;
  axes: readonly SyntaxisSkillRadarAxis[];
  colSpan?: BentoCardProps['colSpan'];
  headingLevel?: 2 | 3 | 4;
  style?: CSSProperties;
}

export function SyntaxisSkillRadarChart({
  eyebrow,
  title,
  caption,
  candidateLabel = 'Candidato Syntaxis',
  benchmarkLabel = 'Benchmark Buy-Side',
  axes,
  colSpan,
  headingLevel = 3,
  style,
}: SyntaxisSkillRadarChartProps) {
  const { resolvedMode, echartsTheme } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const captionId = useId();
  const [selectedAxisIdx, setSelectedAxisIdx] = useState<number>(0);

  const avgCandidate =
    axes.length > 0
      ? Math.round(axes.reduce((acc, a) => acc + a.candidateScore, 0) / axes.length)
      : 0;

  const activeAxis = axes[selectedAxisIdx] ?? axes[0];

  const primaryStroke = isDark ? SYNTAXIS_PALETTE.lime[500] : SYNTAXIS_PALETTE.forest[500];
  const primaryFill = isDark
    ? withAlpha(SYNTAXIS_PALETTE.lime[500], 0.22)
    : withAlpha(SYNTAXIS_PALETTE.grove[500], 0.22);
  const benchStroke = isDark ? SYNTAXIS_INK_SCALE[300] : SYNTAXIS_PALETTE.neutral.slate;

  const radarOption = useMemo<EChartsCoreOption>(() => {
    const ringColor = isDark ? SYNTAXIS_INK_SCALE[700] : SYNTAXIS_PALETTE.neutral.mist;
    const defaultLabelColor = isDark
      ? SYNTAXIS_PALETTE.neutral.chalk
      : SYNTAXIS_PALETTE.neutral.ink;

    return {
      tooltip: {
        ...echartsTheme.tooltip,
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as { name?: string; value?: number[] };
          const vals = Array.isArray(p?.value) ? p.value : [];
          const avg =
            vals.length > 0
              ? Math.round(vals.reduce((sum, v) => sum + Number(v || 0), 0) / vals.length)
              : avgCandidate;
          return formatSyntaxisEChartsTooltip({
            eyebrow: p?.name || candidateLabel,
            deltaText: `${avg}/100 média`,
            deltaPositive: true,
            headlineValue: `${avg} pts`,
            secondaryText: `${axes.length} eixos`,
            rows: axes.map((ax, idx) => ({
              label: ax.shortLabel,
              value: `${vals[idx] ?? ax.candidateScore}/100`,
              dotColor: primaryStroke,
            })),
          });
        },
      },
      radar: {
        shape: 'polygon',
        splitNumber: 4,
        radius: '62%',
        center: ['50%', '52%'],
        indicator: axes.map((ax) => ({
          name: ax.shortLabel,
          max: 100,
        })),
        axisName: {
          fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.data,
          fontSize: 11,
          color: defaultLabelColor,
        },
        splitLine: {
          lineStyle: { color: ringColor, width: 1 },
        },
        splitArea: { show: false },
        axisLine: {
          lineStyle: { color: ringColor, width: 1 },
        },
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: axes.map((ax) => ax.benchmarkScore),
              name: benchmarkLabel,
              symbol: 'none',
              lineStyle: {
                color: benchStroke,
                width: 1.6,
                type: 'dashed',
              },
              areaStyle: {
                color: isDark ? withAlpha(SYNTAXIS_INK_SCALE[300], 0.08) : withAlpha(SYNTAXIS_PALETTE.neutral.slate, 0.08),
              },
            },
            {
              value: axes.map((ax) => ax.candidateScore),
              name: candidateLabel,
              symbol: 'circle',
              symbolSize: 7,
              itemStyle: {
                color: primaryStroke,
              },
              lineStyle: {
                color: primaryStroke,
                width: 2.4,
              },
              areaStyle: {
                color: primaryFill,
              },
            },
          ],
        },
      ],
    };
  }, [
    axes,
    benchStroke,
    benchmarkLabel,
    candidateLabel,
    echartsTheme.tooltip,
    isDark,
    primaryFill,
    primaryStroke,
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
        <SyntaxisTag tone="lime" mono>
          Score Geral {avgCandidate}/100
        </SyntaxisTag>
      }
      style={style}
    >
      <figure
        aria-labelledby={captionId}
        style={{
          margin: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1rem',
            alignItems: 'center',
          }}
        >
          {/* Polígono Radar ECharts SVGRenderer */}
          <div
            style={{
              borderRadius: 'var(--stx-radius-lg)',
              backgroundColor: isDark ? SYNTAXIS_INK_SCALE[900] : SYNTAXIS_PALETTE.neutral.chalk,
              border: '1px solid var(--stx-border)',
              padding: '0.5rem',
            }}
          >
            <SyntaxisEChart
              option={radarOption}
              heightPx={268}
              fallbackWidthPx={420}
              ariaLabel={`Radar de competências: ${title}`}
            />
          </div>

          {/* Lista interativa de eixos por teclado/clique + diagnóstico da competência */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                fontSize: '0.74rem',
                fontFamily: 'var(--stx-font-data)',
                color: 'var(--stx-muted-fg)',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '3px',
                    backgroundColor: primaryStroke,
                  }}
                />
                <span>{candidateLabel}</span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: '12px',
                    height: '0px',
                    borderBlockStart: `2px dashed ${benchStroke}`,
                  }}
                />
                <span>{benchmarkLabel}</span>
              </span>
            </div>

            <div
              role="group"
              aria-label="Competências avaliadas no radar"
              style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}
            >
              {axes.map((ax, idx) => {
                const isSelected = idx === selectedAxisIdx;
                const diff = ax.candidateScore - ax.benchmarkScore;
                const diffText = `${diff >= 0 ? '+' : '−'}${Math.abs(diff)} pts`;
                return (
                  <button
                    key={ax.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedAxisIdx(idx)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      padding: '0.48rem 0.72rem',
                      borderRadius: 'var(--stx-radius-md)',
                      border: `1px solid ${
                        isSelected ? 'var(--stx-choice-selected-border)' : 'var(--stx-border)'
                      }`,
                      backgroundColor: isSelected
                        ? 'var(--stx-choice-selected-bg)'
                        : 'var(--stx-card)',
                      color: 'var(--stx-fg)',
                      cursor: 'pointer',
                      textAlign: 'start',
                      fontSize: '0.8125rem',
                    }}
                  >
                    <span style={{ fontWeight: isSelected ? 600 : 500 }}>
                      {ax.fullCompetency}
                    </span>
                    <span
                      className="stx-tabular"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        fontFamily: 'var(--stx-font-data)',
                        fontSize: '0.75rem',
                        flexShrink: 0,
                      }}
                    >
                      <strong>{ax.candidateScore}</strong>
                      <span style={{ color: 'var(--stx-muted-fg)' }}>
                        / {ax.benchmarkScore} ({diffText})
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {activeAxis && (
              <div
                style={{
                  padding: '0.65rem 0.85rem',
                  borderRadius: 'var(--stx-radius-md)',
                  backgroundColor: isDark ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.mint,
                  border: '1px solid var(--stx-border)',
                  fontSize: '0.8rem',
                  lineHeight: 1.48,
                  color: isDark ? SYNTAXIS_PALETTE.neutral.chalk : SYNTAXIS_PALETTE.neutral.ink,
                }}
              >
                <strong>{activeAxis.fullCompetency}:</strong> {activeAxis.recommendation}
              </div>
            )}
          </div>
        </div>

        <figcaption
          id={captionId}
          style={{ fontSize: '0.78rem', color: 'var(--stx-muted-fg)', lineHeight: 1.45 }}
        >
          {caption}
        </figcaption>

        <table className="visually-hidden">
          <caption>Matriz de Competências — {title}</caption>
          <thead>
            <tr>
              <th scope="col">Competência</th>
              <th scope="col">{candidateLabel}</th>
              <th scope="col">{benchmarkLabel}</th>
              <th scope="col">Recomendação</th>
            </tr>
          </thead>
          <tbody>
            {axes.map((ax) => (
              <tr key={ax.id}>
                <th scope="row">{ax.fullCompetency}</th>
                <td>{ax.candidateScore} / 100</td>
                <td>{ax.benchmarkScore} / 100</td>
                <td>{ax.recommendation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    </BentoCard>
  );
}
