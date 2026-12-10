'use client';
import type { EChartsCoreOption } from 'echarts/core';
import { useId, useMemo, type CSSProperties } from 'react';
import { formatBrlCurrency, formatPtBrNumber } from '../finance/brazilianRates';
import { formatSyntaxisEChartsTooltip } from '../theme/echartsTheme';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_SEMANTIC_TINTS,
  SYNTAXIS_TYPOGRAPHY,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { BentoCard, type BentoCardProps } from './BentoCard';
import { SyntaxisEChart } from './SyntaxisEChart';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';

/* ==========================================================================
   1. SYNTAXIS REVENUE & CHURN CHART (Combo ECharts Bar + Line)
   ========================================================================== */
export interface SyntaxisRevenueChurnDatum {
  monthLabel: string;
  netRevenueBrl: number;
  churnPct: number;
  ordersCount: number;
}

export interface SyntaxisRevenueChurnChartProps {
  eyebrow: string;
  title: string;
  caption: string;
  items: readonly SyntaxisRevenueChurnDatum[];
  colSpan?: BentoCardProps['colSpan'];
  headingLevel?: 2 | 3 | 4;
  style?: CSSProperties;
}

export function SyntaxisRevenueChurnChart({
  eyebrow,
  title,
  caption,
  items,
  colSpan,
  headingLevel = 3,
  style,
}: SyntaxisRevenueChurnChartProps) {
  const { resolvedMode, echartsTheme } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const captionId = useId();

  const barColor = isDark ? SYNTAXIS_PALETTE.lime[500] : SYNTAXIS_PALETTE.forest[500];
  const churnColor = isDark
    ? SYNTAXIS_SEMANTIC_TINTS.warning.darkFg
    : SYNTAXIS_PALETTE.semantic.errorText;

  const totalRevenue = useMemo(
    () => items.reduce((acc, item) => acc + item.netRevenueBrl, 0),
    [items],
  );

  const option = useMemo<EChartsCoreOption>(
    () => ({
      tooltip: {
        ...echartsTheme.tooltip,
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const first = arr[0] as { dataIndex?: number } | undefined;
          const d = items[first?.dataIndex ?? 0];
          if (!d) return '';
          return formatSyntaxisEChartsTooltip({
            eyebrow: d.monthLabel,
            deltaText: `Churn ${formatPtBrNumber(d.churnPct, 1)}%`,
            deltaPositive: d.churnPct <= 2.5,
            headlineValue: formatBrlCurrency(d.netRevenueBrl),
            secondaryText: `${d.ordersCount} pedidos`,
            rows: [
              { label: 'Receita líquida', value: formatBrlCurrency(d.netRevenueBrl), dotColor: barColor },
              { label: 'Reembolso / Churn', value: `${formatPtBrNumber(d.churnPct, 1)}%`, dotColor: churnColor },
            ],
          });
        },
      },
      legend: { show: false },
      grid: { left: 56, right: 48, top: 18, bottom: 28, containLabel: false },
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
          splitLine: {
            lineStyle: { color: echartsTheme.axis.splitLineColor, type: 'dashed' },
          },
          axisLabel: {
            color: echartsTheme.axis.labelColor,
            fontFamily: echartsTheme.axis.fontFamily,
            fontSize: 10,
            formatter: (v: number) => `R$ ${Math.round(v / 1000)}k`,
          },
        },
        {
          type: 'value',
          min: 0,
          max: 5,
          splitLine: { show: false },
          axisLabel: {
            color: echartsTheme.axis.labelColor,
            fontFamily: echartsTheme.axis.fontFamily,
            fontSize: 10,
            formatter: (v: number) => `${formatPtBrNumber(v, 1)}%`,
          },
        },
      ],
      series: [
        {
          name: 'Receita Líquida (R$)',
          type: 'bar',
          barMaxWidth: 32,
          data: items.map((i) => i.netRevenueBrl),
          itemStyle: {
            color: barColor,
            borderRadius: [10, 10, 4, 4],
          },
        },
        {
          name: 'Taxa de Reembolso / Churn (%)',
          type: 'line',
          yAxisIndex: 1,
          smooth: 0.3,
          symbol: 'circle',
          symbolSize: 7,
          data: items.map((i) => i.churnPct),
          itemStyle: { color: churnColor },
          lineStyle: { color: churnColor, width: 2.2 },
        },
      ],
    }),
    [barColor, churnColor, echartsTheme, items],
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
      headerExtra={
        <SyntaxisTag tone="lime" mono>
          {formatBrlCurrency(totalRevenue)}
        </SyntaxisTag>
      }
      className="stx-dashboard-region"
      style={style}
    >
      <figure
        aria-labelledby={captionId}
        style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: '0.7rem' }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.45rem 1rem',
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.74rem',
            color: 'var(--stx-muted-fg)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <span
              aria-hidden="true"
              style={{ width: '10px', height: '10px', borderRadius: '3px', backgroundColor: barColor }}
            />
            <span style={{ color: 'var(--stx-fg)', fontWeight: 500 }}>Receita Líquida (R$)</span>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <span
              aria-hidden="true"
              style={{ width: '14px', height: '2.5px', borderRadius: '9999px', backgroundColor: churnColor }}
            />
            <span>Reembolso / Churn (%)</span>
          </span>
        </div>

        <div
          style={{
            padding: '0.6rem 0.5rem 0.3rem',
            borderRadius: 'var(--stx-radius-lg)',
            backgroundColor: echartsTheme.surfaceBg,
            border: '1px solid var(--stx-border)',
          }}
        >
          <SyntaxisEChart
            option={option}
            heightPx={252}
            fallbackWidthPx={560}
            ariaLabel={`Receita líquida e churn: ${title}`}
          />
        </div>

        <figcaption
          id={captionId}
          style={{ fontSize: '0.78rem', color: 'var(--stx-muted-fg)', lineHeight: 1.45 }}
        >
          {caption}
        </figcaption>

        <table className="visually-hidden">
          <caption>Receita líquida e taxa de reembolso — {title}</caption>
          <thead>
            <tr>
              <th scope="col">Mês</th>
              <th scope="col">Receita Líquida</th>
              <th scope="col">Pedidos</th>
              <th scope="col">Reembolso / Churn</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.monthLabel}>
                <th scope="row">{item.monthLabel}</th>
                <td>{formatBrlCurrency(item.netRevenueBrl)}</td>
                <td>{item.ordersCount}</td>
                <td>{formatPtBrNumber(item.churnPct, 1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    </BentoCard>
  );
}

/* ==========================================================================
   2. SYNTAXIS CONVERSION FUNNEL CHART (ECharts FunnelChart)
   ========================================================================== */
export interface SyntaxisFunnelStage {
  id: string;
  label: string;
  count: number;
  conversionLabel: string;
}

export interface SyntaxisConversionFunnelChartProps {
  eyebrow: string;
  title: string;
  caption: string;
  stages: readonly SyntaxisFunnelStage[];
  colSpan?: BentoCardProps['colSpan'];
  headingLevel?: 2 | 3 | 4;
  style?: CSSProperties;
}

export function SyntaxisConversionFunnelChart({
  eyebrow,
  title,
  caption,
  stages,
  colSpan,
  headingLevel = 3,
  style,
}: SyntaxisConversionFunnelChartProps) {
  const { resolvedMode, echartsTheme } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const captionId = useId();

  const stagePalette = useMemo(
    () =>
      isDark
        ? [
            SYNTAXIS_INK_SCALE[700],
            SYNTAXIS_PALETTE.forest[500],
            SYNTAXIS_PALETTE.grove[500],
            SYNTAXIS_PALETTE.grove[300],
            SYNTAXIS_PALETTE.lime[500],
          ]
        : [
            SYNTAXIS_PALETTE.forest[900],
            SYNTAXIS_PALETTE.forest[500],
            SYNTAXIS_PALETTE.grove[500],
            SYNTAXIS_PALETTE.grove[300],
            SYNTAXIS_PALETTE.lime[500],
          ],
    [isDark],
  );

  const topCount = stages[0]?.count || 1;

  const option = useMemo<EChartsCoreOption>(
    () => ({
      tooltip: {
        ...echartsTheme.tooltip,
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as { dataIndex?: number };
          const idx = p?.dataIndex ?? 0;
          const st = stages[idx];
          if (!st) return '';
          const totalPct = (st.count / topCount) * 100;
          return formatSyntaxisEChartsTooltip({
            eyebrow: `Etapa 0${idx + 1}`,
            deltaText: st.conversionLabel,
            deltaPositive: true,
            headlineValue: st.count.toLocaleString('pt-BR'),
            secondaryText: `${formatPtBrNumber(totalPct, 1)}% do topo`,
            rows: [{ label: st.label, value: `${formatPtBrNumber(totalPct, 1)}%`, dotColor: stagePalette[idx % stagePalette.length] }],
          });
        },
      },
      series: [
        {
          name: title,
          type: 'funnel',
          left: '6%',
          right: '6%',
          top: 12,
          bottom: 12,
          width: '88%',
          minSize: '42%',
          maxSize: '100%',
          sort: 'descending',
          gap: 4,
          label: {
            show: true,
            position: 'inside',
            fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.data,
            fontSize: 11,
            fontWeight: 600,
            formatter: (params: unknown) => {
              const p = params as { value?: number };
              const val = Number(p?.value ?? 0);
              const pct = topCount > 0 ? (val / topCount) * 100 : 0;
              return `${formatPtBrNumber(pct, 1)}% · ${val.toLocaleString('pt-BR')}`;
            },
          },
          itemStyle: {
            borderColor: isDark ? SYNTAXIS_INK_SCALE[900] : SYNTAXIS_PALETTE.neutral.chalk,
            borderWidth: 1.5,
            borderRadius: 6,
          },
          data: stages.map((st, idx) => {
            const fill = stagePalette[idx % stagePalette.length];
            const usesInkLabel =
              fill === SYNTAXIS_PALETTE.lime[500] || fill === SYNTAXIS_PALETTE.grove[300];
            return {
              name: st.label,
              value: st.count,
              itemStyle: { color: fill },
              label: {
                color: usesInkLabel
                  ? SYNTAXIS_PALETTE.neutral.ink
                  : SYNTAXIS_PALETTE.neutral.chalk,
              },
            };
          }),
        },
      ],
    }),
    [echartsTheme.tooltip, isDark, stagePalette, stages, title, topCount],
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
        style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: '0.7rem' }}
      >
        <div
          style={{
            padding: '0.5rem',
            borderRadius: 'var(--stx-radius-lg)',
            backgroundColor: echartsTheme.surfaceBg,
            border: '1px solid var(--stx-border)',
          }}
        >
          <SyntaxisEChart
            option={option}
            heightPx={220}
            fallbackWidthPx={400}
            ariaLabel={`Funil de conversão: ${title}`}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.32rem' }}>
          {stages.map((st, idx) => (
            <div
              key={st.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                padding: '0.36rem 0.65rem',
                borderRadius: 'var(--stx-radius-md)',
                backgroundColor: echartsTheme.surfaceBg,
                border: '1px solid var(--stx-border)',
                fontSize: '0.76rem',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: '9px',
                    height: '9px',
                    borderRadius: '9999px',
                    backgroundColor: stagePalette[idx % stagePalette.length],
                    flexShrink: 0,
                  }}
                />
                <span style={{ fontWeight: 500 }}>{st.label}</span>
              </span>
              <span
                className="stx-tabular"
                style={{ fontFamily: 'var(--stx-font-data)', fontSize: '0.73rem', color: 'var(--stx-muted-fg)' }}
              >
                <strong style={{ color: 'var(--stx-fg)' }}>{st.count.toLocaleString('pt-BR')}</strong> · {st.conversionLabel}
              </span>
            </div>
          ))}
        </div>

        <figcaption
          id={captionId}
          style={{ fontSize: '0.78rem', color: 'var(--stx-muted-fg)', lineHeight: 1.45 }}
        >
          {caption}
        </figcaption>

        <table className="visually-hidden">
          <caption>Etapas do funil — {title}</caption>
          <thead>
            <tr>
              <th scope="col">Etapa</th>
              <th scope="col">Volume</th>
              <th scope="col">Conversão</th>
            </tr>
          </thead>
          <tbody>
            {stages.map((st) => (
              <tr key={st.id}>
                <th scope="row">{st.label}</th>
                <td>{st.count}</td>
                <td>{st.conversionLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    </BentoCard>
  );
}

/* ==========================================================================
   3. SYNTAXIS SYSTEM HEALTH CHART (ECharts Multi-Line SLA Latência P95)
   ========================================================================== */
export interface SyntaxisSystemHealthPoint {
  timeLabel: string;
  aiTutorMs: number;
  colabKernelMs: number;
  webhooksMs: number;
}

export interface SyntaxisSystemHealthChartProps {
  eyebrow: string;
  title: string;
  caption: string;
  slaTargetMs?: number;
  points: readonly SyntaxisSystemHealthPoint[];
  colSpan?: BentoCardProps['colSpan'];
  headingLevel?: 2 | 3 | 4;
  style?: CSSProperties;
}

export function SyntaxisSystemHealthChart({
  eyebrow,
  title,
  caption,
  slaTargetMs = 350,
  points,
  colSpan,
  headingLevel = 3,
  style,
}: SyntaxisSystemHealthChartProps) {
  const { resolvedMode, echartsTheme } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const captionId = useId();

  const aiColor = isDark ? SYNTAXIS_PALETTE.lime[500] : SYNTAXIS_PALETTE.forest[500];
  const colabColor = isDark ? SYNTAXIS_PALETTE.grove[300] : SYNTAXIS_PALETTE.grove[500];
  const webhookColor = SYNTAXIS_PALETTE.semantic.info;

  const option = useMemo<EChartsCoreOption>(
    () => ({
      tooltip: {
        ...echartsTheme.tooltip,
        trigger: 'axis',
        axisPointer: echartsTheme.tooltip.axisPointer,
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const first = arr[0] as { dataIndex?: number } | undefined;
          const pt = points[first?.dataIndex ?? 0];
          if (!pt) return '';
          const withinSla = Math.max(pt.aiTutorMs, pt.colabKernelMs, pt.webhooksMs) <= slaTargetMs;
          return formatSyntaxisEChartsTooltip({
            eyebrow: `Janela ${pt.timeLabel}`,
            deltaText: withinSla ? 'SLA OK' : 'Alerta SLA',
            deltaPositive: withinSla,
            headlineValue: `${pt.aiTutorMs} ms`,
            secondaryText: `SLA ≤ ${slaTargetMs} ms`,
            rows: [
              { label: 'Assistente IA', value: `${pt.aiTutorMs} ms`, dotColor: aiColor },
              { label: 'Notebooks Colab', value: `${pt.colabKernelMs} ms`, dotColor: colabColor },
              { label: 'Webhooks Pagamento', value: `${pt.webhooksMs} ms`, dotColor: webhookColor },
            ],
          });
        },
      },
      legend: { show: false },
      grid: { left: 48, right: 18, top: 18, bottom: 26, containLabel: false },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: points.map((p) => p.timeLabel),
        axisLine: { lineStyle: { color: echartsTheme.axis.lineColor } },
        axisLabel: {
          color: echartsTheme.axis.labelColor,
          fontFamily: echartsTheme.axis.fontFamily,
          fontSize: 11,
        },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: echartsTheme.axis.splitLineColor, type: 'dashed' } },
        axisLabel: {
          color: echartsTheme.axis.labelColor,
          fontFamily: echartsTheme.axis.fontFamily,
          fontSize: 10,
          formatter: (v: number) => `${Math.round(v)} ms`,
        },
      },
      series: [
        {
          name: 'Assistente IA',
          type: 'line',
          smooth: 0.3,
          symbol: 'circle',
          symbolSize: 5,
          data: points.map((p) => p.aiTutorMs),
          itemStyle: { color: aiColor },
          lineStyle: { color: aiColor, width: 2.3 },
          markLine: {
            silent: true,
            symbol: 'none',
            label: {
              show: true,
              position: 'insideEndTop',
              formatter: `SLA ${slaTargetMs} ms`,
              fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.data,
              fontSize: 10,
              color: isDark ? SYNTAXIS_SEMANTIC_TINTS.warning.darkFg : SYNTAXIS_SEMANTIC_TINTS.warning.lightFg,
            },
            lineStyle: {
              color: isDark ? SYNTAXIS_SEMANTIC_TINTS.warning.darkFg : SYNTAXIS_SEMANTIC_TINTS.warning.lightFg,
              type: 'dashed',
              width: 1.4,
            },
            data: [{ yAxis: slaTargetMs }],
          },
        },
        {
          name: 'Notebooks Colab',
          type: 'line',
          smooth: 0.3,
          showSymbol: false,
          data: points.map((p) => p.colabKernelMs),
          itemStyle: { color: colabColor },
          lineStyle: { color: colabColor, width: 2 },
        },
        {
          name: 'Webhooks Pagamento',
          type: 'line',
          smooth: 0.3,
          showSymbol: false,
          data: points.map((p) => p.webhooksMs),
          itemStyle: { color: webhookColor },
          lineStyle: { color: webhookColor, width: 1.8, type: 'dashed' },
        },
      ],
    }),
    [aiColor, colabColor, echartsTheme, isDark, points, slaTargetMs, webhookColor],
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
      headerExtra={
        <SyntaxisTag tone="success" mono>
          99,94% uptime
        </SyntaxisTag>
      }
      className="stx-dashboard-region"
      style={style}
    >
      <figure
        aria-labelledby={captionId}
        style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.45rem 1rem',
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.74rem',
            color: 'var(--stx-muted-fg)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.38rem' }}>
            <span aria-hidden="true" style={{ width: '12px', height: '3px', backgroundColor: aiColor, borderRadius: '9999px' }} />
            <span style={{ color: 'var(--stx-fg)', fontWeight: 500 }}>Assistente IA</span>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.38rem' }}>
            <span aria-hidden="true" style={{ width: '12px', height: '3px', backgroundColor: colabColor, borderRadius: '9999px' }} />
            <span>Notebooks Colab</span>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.38rem' }}>
            <span aria-hidden="true" style={{ width: '12px', height: '0px', borderBlockStart: `2px dashed ${webhookColor}` }} />
            <span>Webhooks Pagamento</span>
          </span>
        </div>

        <div
          style={{
            padding: '0.6rem 0.5rem 0.3rem',
            borderRadius: 'var(--stx-radius-lg)',
            backgroundColor: echartsTheme.surfaceBg,
            border: '1px solid var(--stx-border)',
          }}
        >
          <SyntaxisEChart
            option={option}
            heightPx={220}
            fallbackWidthPx={760}
            ariaLabel={`Saúde e latência P95: ${title}`}
          />
        </div>

        <figcaption
          id={captionId}
          style={{ fontSize: '0.78rem', color: 'var(--stx-muted-fg)', lineHeight: 1.45 }}
        >
          {caption}
        </figcaption>

        <table className="visually-hidden">
          <caption>Latência P95 dos serviços — {title}</caption>
          <thead>
            <tr>
              <th scope="col">Horário</th>
              <th scope="col">Assistente IA</th>
              <th scope="col">Notebooks Colab</th>
              <th scope="col">Webhooks Pagamento</th>
            </tr>
          </thead>
          <tbody>
            {points.map((pt) => (
              <tr key={pt.timeLabel}>
                <th scope="row">{pt.timeLabel}</th>
                <td>{pt.aiTutorMs} ms</td>
                <td>{pt.colabKernelMs} ms</td>
                <td>{pt.webhooksMs} ms</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    </BentoCard>
  );
}
