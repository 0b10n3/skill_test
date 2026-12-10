'use client';
import type { EChartsCoreOption } from 'echarts/core';
import { Flame } from 'lucide-react';
import { useId, useMemo, type CSSProperties } from 'react';
import { formatPtBrNumber } from '../finance/brazilianRates';
import { formatSyntaxisEChartsTooltip } from '../theme/echartsTheme';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_TYPOGRAPHY,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { BentoCard, type BentoCardProps } from './BentoCard';
import { SyntaxisEChart } from './SyntaxisEChart';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';

/* ==========================================================================
   1. SYNTAXIS STUDY CONSISTENCY HEATMAP (ECharts Calendar + HeatmapChart)
   ========================================================================== */
export interface SyntaxisConsistencyDay {
  dateIso: string;
  activitiesCount: number;
  moduleLabel: string;
}

export interface SyntaxisStudyConsistencyHeatmapProps {
  eyebrow: string;
  title: string;
  caption: string;
  rangeStartIso: string;
  rangeEndIso: string;
  currentStreakDays: number;
  longestStreakDays: number;
  totalBlocks: number;
  days: readonly SyntaxisConsistencyDay[];
  colSpan?: BentoCardProps['colSpan'];
  headingLevel?: 2 | 3 | 4;
  style?: CSSProperties;
}

export function SyntaxisStudyConsistencyHeatmap({
  eyebrow,
  title,
  caption,
  rangeStartIso,
  rangeEndIso,
  currentStreakDays,
  longestStreakDays,
  totalBlocks,
  days,
  colSpan,
  headingLevel = 3,
  style,
}: SyntaxisStudyConsistencyHeatmapProps) {
  const { resolvedMode, echartsTheme } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const captionId = useId();

  const scaleColors = useMemo(
    () =>
      isDark
        ? [
            SYNTAXIS_INK_SCALE[750],
            SYNTAXIS_PALETTE.forest[900],
            SYNTAXIS_PALETTE.forest[500],
            SYNTAXIS_PALETTE.grove[500],
            SYNTAXIS_PALETTE.lime[500],
          ]
        : [
            SYNTAXIS_PALETTE.neutral.mist,
            SYNTAXIS_PALETTE.forest[100],
            SYNTAXIS_PALETTE.grove[300],
            SYNTAXIS_PALETTE.forest[500],
            SYNTAXIS_PALETTE.lime[500],
          ],
    [isDark],
  );

  const dayLookup = useMemo(() => {
    const map = new Map<string, SyntaxisConsistencyDay>();
    for (const d of days) map.set(d.dateIso, d);
    return map;
  }, [days]);

  const option = useMemo<EChartsCoreOption>(
    () => ({
      tooltip: {
        ...echartsTheme.tooltip,
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as { value?: [string, number] };
          const dateIso = String(p?.value?.[0] ?? '');
          const count = Number(p?.value?.[1] ?? 0);
          const info = dayLookup.get(dateIso);
          const formattedDate = dateIso.split('-').reverse().join('/');
          return formatSyntaxisEChartsTooltip({
            eyebrow: formattedDate,
            deltaText: count > 0 ? 'Dia ativo' : 'Pausa',
            deltaPositive: count > 0,
            headlineValue: `${count} bloco${count === 1 ? '' : 's'}`,
            secondaryText: `Streak ${currentStreakDays}d`,
            rows: [
              {
                label: 'Foco registrado',
                value: info?.moduleLabel ?? 'Sem registro',
                dotColor: scaleColors[Math.min(count, 4)],
              },
            ],
          });
        },
      },
      visualMap: {
        show: false,
        type: 'piecewise',
        pieces: [
          { value: 0, color: scaleColors[0] },
          { value: 1, color: scaleColors[1] },
          { value: 2, color: scaleColors[2] },
          { value: 3, color: scaleColors[3] },
          { min: 4, color: scaleColors[4] },
        ],
      },
      calendar: {
        top: 24,
        left: 34,
        right: 14,
        bottom: 10,
        cellSize: ['auto', 16],
        range: [rangeStartIso, rangeEndIso],
        splitLine: { show: false },
        itemStyle: {
          borderWidth: 3,
          borderColor: echartsTheme.surfaceBg,
          borderRadius: 4,
        },
        yearLabel: { show: false },
        monthLabel: {
          color: echartsTheme.axis.labelColor,
          fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.data,
          fontSize: 10,
          nameMap: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
        },
        dayLabel: {
          firstDay: 1,
          color: echartsTheme.axis.labelColor,
          fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.data,
          fontSize: 10,
          nameMap: ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'],
        },
      },
      series: [
        {
          type: 'heatmap',
          coordinateSystem: 'calendar',
          data: days.map((d) => [d.dateIso, d.activitiesCount]),
        },
      ],
    }),
    [currentStreakDays, dayLookup, days, echartsTheme, rangeEndIso, rangeStartIso, scaleColors],
  );

  const monthlyTotals = useMemo(() => {
    const acc = new Map<string, number>();
    for (const d of days) {
      const ym = d.dateIso.slice(0, 7);
      acc.set(ym, (acc.get(ym) ?? 0) + d.activitiesCount);
    }
    return Array.from(acc.entries());
  }, [days]);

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
        <SyntaxisTag tone="lime" mono icon={<Flame size={12} />}>
          Streak atual: {currentStreakDays} dias
        </SyntaxisTag>
      }
      className="stx-dashboard-region"
      style={style}
    >
      <figure
        aria-labelledby={captionId}
        style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.6rem',
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.73rem',
            color: 'var(--stx-muted-fg)',
          }}
        >
          <span>
            Recorde pessoal: <strong style={{ color: 'var(--stx-fg)' }}>{longestStreakDays} dias</strong> · Total no ciclo:{' '}
            <strong style={{ color: 'var(--stx-fg)' }}>{totalBlocks} blocos</strong>
          </span>

          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
            <span>Menos</span>
            {scaleColors.map((swatch, idx) => (
              <span
                key={idx}
                aria-hidden="true"
                style={{
                  width: '11px',
                  height: '11px',
                  borderRadius: '3px',
                  backgroundColor: swatch,
                  border: '1px solid var(--stx-border)',
                }}
              />
            ))}
            <span>Mais</span>
          </span>
        </div>

        <div
          style={{
            padding: '0.6rem 0.5rem 0.45rem',
            borderRadius: 'var(--stx-radius-lg)',
            backgroundColor: echartsTheme.surfaceBg,
            border: '1px solid var(--stx-border)',
          }}
        >
          <SyntaxisEChart
            option={option}
            heightPx={172}
            fallbackWidthPx={760}
            ariaLabel={`Calendário de consistência de estudos: ${currentStreakDays} dias de streak atual`}
          />
        </div>

        <figcaption
          id={captionId}
          style={{ fontSize: '0.78rem', color: 'var(--stx-muted-fg)', lineHeight: 1.45 }}
        >
          {caption}
        </figcaption>

        <table className="visually-hidden">
          <caption>Resumo mensal de blocos concluídos — {title}</caption>
          <thead>
            <tr>
              <th scope="col">Mês</th>
              <th scope="col">Blocos concluídos</th>
            </tr>
          </thead>
          <tbody>
            {monthlyTotals.map(([ym, total]) => (
              <tr key={ym}>
                <th scope="row">{ym}</th>
                <td>{total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    </BentoCard>
  );
}

/* ==========================================================================
   2. SYNTAXIS WEEKLY STUDY CHART (ECharts Bar + Meta Semanal)
   ========================================================================== */
export interface SyntaxisWeeklyStudyDatum {
  weekLabel: string;
  hoursStudied: number;
  casesCompleted: number;
}

export interface SyntaxisWeeklyStudyChartProps {
  eyebrow: string;
  title: string;
  caption: string;
  weeklyGoalHours?: number;
  items: readonly SyntaxisWeeklyStudyDatum[];
  colSpan?: BentoCardProps['colSpan'];
  headingLevel?: 2 | 3 | 4;
  style?: CSSProperties;
}

export function SyntaxisWeeklyStudyChart({
  eyebrow,
  title,
  caption,
  weeklyGoalHours = 4.0,
  items,
  colSpan,
  headingLevel = 3,
  style,
}: SyntaxisWeeklyStudyChartProps) {
  const { resolvedMode, echartsTheme } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const captionId = useId();

  const barHitColor = isDark ? SYNTAXIS_PALETTE.lime[500] : SYNTAXIS_PALETTE.forest[500];
  const barNormalColor = isDark ? SYNTAXIS_PALETTE.grove[300] : SYNTAXIS_PALETTE.grove[500];
  const goalColor = isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700];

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
          const diff = d.hoursStudied - weeklyGoalHours;
          const sign = diff >= 0 ? '+' : '−';
          return formatSyntaxisEChartsTooltip({
            eyebrow: d.weekLabel,
            deltaText: `${sign}${formatPtBrNumber(Math.abs(diff), 1)}h vs meta`,
            deltaPositive: diff >= 0,
            headlineValue: `${formatPtBrNumber(d.hoursStudied, 1)}h`,
            secondaryText: `${d.casesCompleted} case(s)`,
            rows: [
              { label: 'Meta semanal', value: `${formatPtBrNumber(weeklyGoalHours, 1)}h`, dotColor: goalColor },
            ],
          });
        },
      },
      legend: { show: false },
      grid: { left: 42, right: 16, top: 20, bottom: 28, containLabel: false },
      xAxis: {
        type: 'category',
        data: items.map((i) => i.weekLabel),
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
          formatter: (v: number) => `${formatPtBrNumber(v, 0)}h`,
        },
      },
      series: [
        {
          name: 'Horas estudadas',
          type: 'bar',
          barMaxWidth: 28,
          data: items.map((i) => ({
            value: i.hoursStudied,
            itemStyle: {
              color: i.hoursStudied >= weeklyGoalHours ? barHitColor : barNormalColor,
              borderRadius: [10, 10, 4, 4],
            },
          })),
          markLine: {
            silent: true,
            symbol: 'none',
            label: {
              show: true,
              position: 'insideStartTop',
              formatter: `Meta ${formatPtBrNumber(weeklyGoalHours, 1)}h`,
              fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.data,
              fontSize: 10,
              color: goalColor,
            },
            lineStyle: {
              color: goalColor,
              type: 'dashed',
              width: 1.5,
            },
            data: [{ yAxis: weeklyGoalHours }],
          },
        },
      ],
    }),
    [barHitColor, barNormalColor, echartsTheme, goalColor, items, weeklyGoalHours],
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
            <span aria-hidden="true" style={{ width: '10px', height: '10px', borderRadius: '3px', backgroundColor: barHitColor }} />
            <span style={{ color: 'var(--stx-fg)', fontWeight: 500 }}>Meta atingida</span>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.38rem' }}>
            <span aria-hidden="true" style={{ width: '10px', height: '10px', borderRadius: '3px', backgroundColor: barNormalColor }} />
            <span>Abaixo da meta</span>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.38rem' }}>
            <span aria-hidden="true" style={{ width: '12px', height: '0px', borderBlockStart: `2px dashed ${goalColor}` }} />
            <span>Meta ({formatPtBrNumber(weeklyGoalHours, 1)}h/sem)</span>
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
            heightPx={268}
            fallbackWidthPx={480}
            ariaLabel={`Horas de estudo semanais: ${title}`}
          />
        </div>

        <figcaption
          id={captionId}
          style={{ fontSize: '0.78rem', color: 'var(--stx-muted-fg)', lineHeight: 1.45 }}
        >
          {caption}
        </figcaption>

        <table className="visually-hidden">
          <caption>Horas estudadas por semana — {title}</caption>
          <thead>
            <tr>
              <th scope="col">Semana</th>
              <th scope="col">Horas</th>
              <th scope="col">Cases</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.weekLabel}>
                <th scope="row">{item.weekLabel}</th>
                <td>{formatPtBrNumber(item.hoursStudied, 1)}h</td>
                <td>{item.casesCompleted}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    </BentoCard>
  );
}
