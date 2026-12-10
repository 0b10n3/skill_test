'use client';
import {
  BarChart,
  FunnelChart,
  HeatmapChart,
  LineChart,
  PieChart,
  RadarChart,
} from 'echarts/charts';
import {
  AriaComponent,
  CalendarComponent,
  DataZoomComponent,
  GridComponent,
  LegendComponent,
  MarkLineComponent,
  MarkPointComponent,
  RadarComponent,
  TitleComponent,
  TooltipComponent,
  VisualMapComponent,
} from 'echarts/components';
import * as echarts from 'echarts/core';
import type { EChartsCoreOption, EChartsType } from 'echarts/core';
import { SVGRenderer } from 'echarts/renderers';
import { useEffect, useRef, type CSSProperties } from 'react';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';

echarts.use([
  LineChart,
  BarChart,
  RadarChart,
  PieChart,
  HeatmapChart,
  FunnelChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  DataZoomComponent,
  VisualMapComponent,
  CalendarComponent,
  MarkPointComponent,
  MarkLineComponent,
  RadarComponent,
  TitleComponent,
  AriaComponent,
  SVGRenderer,
]);

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface SyntaxisEChartProps {
  option: EChartsCoreOption;
  heightPx?: number;
  fallbackWidthPx?: number;
  ariaLabel: string;
  decorative?: boolean;
  onChartReady?: (instance: EChartsType) => void;
  onEvents?: Record<string, (params: unknown) => void>;
  className?: string;
  style?: CSSProperties;
}

/**
 * Wrapper modular do Apache ECharts (SVGRenderer) sincronizado com o SyntaxisThemeProvider.
 * Garante renderização determinística em jsdom, suporte a ResizeObserver e respeito a prefers-reduced-motion.
 */
export function SyntaxisEChart({
  option,
  heightPx = 260,
  fallbackWidthPx = 640,
  ariaLabel,
  decorative = false,
  onChartReady,
  onEvents,
  className,
  style,
}: SyntaxisEChartProps) {
  const { echartsTheme } = useSyntaxisTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<EChartsType | null>(null);
  const onEventsRef = useRef(onEvents);
  onEventsRef.current = onEvents;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const width = el.clientWidth > 0 ? el.clientWidth : fallbackWidthPx;
    const height = el.clientHeight > 0 ? el.clientHeight : heightPx;

    const chart = echarts.init(el, undefined, {
      renderer: 'svg',
      width,
      height,
    });
    instanceRef.current = chart;
    onChartReady?.(chart);

    const boundHandlers: Array<[string, (params: unknown) => void]> = [];
    if (onEventsRef.current) {
      for (const eventName of Object.keys(onEventsRef.current)) {
        const handler = (params: unknown) => {
          onEventsRef.current?.[eventName]?.(params);
        };
        chart.on(eventName, handler);
        boundHandlers.push([eventName, handler]);
      }
    }

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        if (!el || el.clientWidth <= 0 || el.clientHeight <= 0) return;
        chart.resize({
          width: el.clientWidth,
          height: el.clientHeight,
        });
      });
      resizeObserver.observe(el);
    }

    return () => {
      resizeObserver?.disconnect();
      for (const [eventName, handler] of boundHandlers) {
        chart.off(eventName, handler);
      }
      chart.dispose();
      instanceRef.current = null;
    };
  }, [fallbackWidthPx, heightPx, onChartReady]);

  useEffect(() => {
    const chart = instanceRef.current;
    const el = containerRef.current;
    if (!chart || !el) return;

    const isZeroBoxEnvironment = el.clientWidth === 0;
    const disableAnim = prefersReducedMotion() || isZeroBoxEnvironment;

    const themedOption: EChartsCoreOption = {
      backgroundColor: echartsTheme.backgroundColor,
      color: [...echartsTheme.color],
      textStyle: echartsTheme.textStyle,
      aria: { enabled: false },
      ...option,
      ...(disableAnim ? { animation: false } : {}),
    };

    chart.setOption(themedOption, { notMerge: true });
  }, [echartsTheme, option]);

  return (
    <div
      ref={containerRef}
      data-stx-chart-engine="echarts-svg"
      className={className}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : ariaLabel}
      aria-hidden={decorative ? true : undefined}
      style={{
        inlineSize: '100%',
        blockSize: `${heightPx}px`,
        position: 'relative',
        ...style,
      }}
    />
  );
}
