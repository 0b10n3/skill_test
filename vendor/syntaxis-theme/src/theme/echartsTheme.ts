import {
  resolveSemanticTokens,
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_SEMANTIC_TINTS,
  SYNTAXIS_TYPOGRAPHY,
  withAlpha,
  type ResolvedThemeMode,
} from '../tokens/tokens';

/**
 * Paleta oficial de séries Apache ECharts por modo de aparência.
 * Todos os valores provêm estritamente de SYNTAXIS_PALETTE / SYNTAXIS_INK_SCALE / SYNTAXIS_SEMANTIC_TINTS.
 */
export const SYNTAXIS_ECHARTS_SERIES_PALETTE: Record<ResolvedThemeMode, readonly string[]> = {
  light: [
    SYNTAXIS_PALETTE.forest[500],
    SYNTAXIS_PALETTE.grove[500],
    SYNTAXIS_PALETTE.lime[700],
    SYNTAXIS_PALETTE.neutral.slate,
    SYNTAXIS_PALETTE.forest[700],
    SYNTAXIS_PALETTE.semantic.info,
  ],
  dark: [
    SYNTAXIS_PALETTE.lime[500],
    SYNTAXIS_PALETTE.grove[300],
    SYNTAXIS_PALETTE.forest[300],
    SYNTAXIS_INK_SCALE[300],
    SYNTAXIS_PALETTE.semantic.info,
    SYNTAXIS_SEMANTIC_TINTS.warning.darkFg,
  ],
};

export interface SyntaxisEChartsThemeConfig {
  mode: ResolvedThemeMode;
  backgroundColor: 'transparent';
  color: readonly string[];
  surfaceBg: string;
  surfaceBorder: string;
  textStyle: {
    fontFamily: string;
    color: string;
    fontSize: number;
  };
  title: {
    textStyle: {
      fontFamily: string;
      color: string;
      fontWeight: number;
    };
    subtextStyle: {
      fontFamily: string;
      color: string;
    };
  };
  legend: {
    textStyle: {
      fontFamily: string;
      color: string;
      fontSize: number;
    };
  };
    tooltip: {
      backgroundColor: string;
      borderColor: string;
      borderWidth: number;
      padding: number;
      extraCssText: string;
      textStyle: {
        fontFamily: string;
        color: string;
        fontSize: number;
      };
      axisPointer: {
        lineStyle: {
          color: string;
          width: number;
          type: 'dashed';
        };
        crossStyle: {
          color: string;
          width: number;
        };
      };
    };
  axis: {
    lineColor: string;
    labelColor: string;
    splitLineColor: string;
    fontFamily: string;
  };
  dataZoom: {
    borderColor: string;
    fillerColor: string;
    handleColor: string;
    textColor: string;
    dataLineColor: string;
    dataAreaColor: string;
  };
}

/**
 * Gera a configuração canônica do tema Apache ECharts (SVGRenderer) para o modo
 * Claro (Chalk #F7F7F5) ou Escuro oficial (Ink #141414).
 */
export function createSyntaxisEChartsTheme(mode: ResolvedThemeMode): SyntaxisEChartsThemeConfig {
  const isDark = mode === 'dark';
  const semantic = resolveSemanticTokens(mode);
  const axisLabelColor = isDark ? SYNTAXIS_INK_SCALE[300] : SYNTAXIS_PALETTE.neutral.slate;
  const splitLineColor = isDark ? SYNTAXIS_INK_SCALE[750] : SYNTAXIS_PALETTE.neutral.mist;
  const axisLineColor = isDark ? SYNTAXIS_INK_SCALE[700] : SYNTAXIS_PALETTE.neutral.mist;
  const primarySeries = isDark ? SYNTAXIS_PALETTE.lime[500] : SYNTAXIS_PALETTE.forest[500];

  return {
    mode,
    backgroundColor: 'transparent',
    color: SYNTAXIS_ECHARTS_SERIES_PALETTE[mode],
    surfaceBg: isDark ? SYNTAXIS_INK_SCALE[900] : SYNTAXIS_PALETTE.neutral.chalk,
    surfaceBorder: semantic.border,
    textStyle: {
      fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.data,
      color: semantic.foreground,
      fontSize: 12,
    },
    title: {
      textStyle: {
        fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.display,
        color: semantic.foreground,
        fontWeight: 600,
      },
      subtextStyle: {
        fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.body,
        color: semantic.mutedForeground,
      },
    },
    legend: {
      textStyle: {
        fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.data,
        color: semantic.mutedForeground,
        fontSize: 11,
      },
    },
    tooltip: {
      backgroundColor: isDark ? SYNTAXIS_INK_SCALE[950] : SYNTAXIS_PALETTE.neutral.ink,
      borderColor: SYNTAXIS_INK_SCALE[700],
      borderWidth: 1,
      padding: 0,
      extraCssText: 'border-radius: 12px; box-shadow: var(--stx-shadow-floating);',
      textStyle: {
        fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.data,
        color: SYNTAXIS_PALETTE.neutral.chalk,
        fontSize: 12,
      },
      axisPointer: {
        lineStyle: {
          color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[500],
          width: 1.2,
          type: 'dashed',
        },
        crossStyle: {
          color: axisLabelColor,
          width: 1,
        },
      },
    },
    axis: {
      lineColor: axisLineColor,
      labelColor: axisLabelColor,
      splitLineColor,
      fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.data,
    },
    dataZoom: {
      borderColor: axisLineColor,
      fillerColor: isDark ? withAlpha(SYNTAXIS_PALETTE.lime[500], 0.14) : withAlpha(SYNTAXIS_PALETTE.forest[500], 0.12),
      handleColor: primarySeries,
      textColor: axisLabelColor,
      dataLineColor: isDark ? SYNTAXIS_PALETTE.grove[300] : SYNTAXIS_PALETTE.grove[500],
      dataAreaColor: isDark ? withAlpha(SYNTAXIS_PALETTE.grove[300], 0.18) : withAlpha(SYNTAXIS_PALETTE.grove[500], 0.16),
    },
  };
}

export interface SyntaxisTooltipRow {
  label: string;
  value: string;
  dotColor?: string;
}

export interface SyntaxisTooltipSpec {
  eyebrow: string;
  deltaText?: string;
  deltaPositive?: boolean;
  headlineValue: string;
  secondaryText?: string;
  rows?: readonly SyntaxisTooltipRow[];
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Formata o tooltip flutuante escuro assinatura Syntaxis (estilo ref04.webp do Épico 05)
 * para qualquer gráfico Apache ECharts (Area, Line, Bar, Donut, Attribution, Radar).
 */
export function formatSyntaxisEChartsTooltip(spec: SyntaxisTooltipSpec): string {
  const isPositive = spec.deltaPositive !== false;
  const deltaColor = isPositive
    ? SYNTAXIS_PALETTE.lime[300]
    : SYNTAXIS_SEMANTIC_TINTS.error.darkFg;
  const deltaArrow = isPositive ? '↗' : '↘';

  const rowsHtml =
    spec.rows && spec.rows.length > 0
      ? `<div style="border-top:1px solid ${SYNTAXIS_INK_SCALE[700]};padding-top:6px;margin-top:2px;display:flex;flex-direction:column;gap:3px;">${spec.rows
          .map((row) => {
            const dotHtml = row.dotColor
              ? `<span style="display:inline-block;width:7px;height:7px;border-radius:9999px;background:${row.dotColor};flex-shrink:0;"></span>`
              : '';
            return `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;font-family:${SYNTAXIS_TYPOGRAPHY.fontFamily.data};font-size:11px;line-height:1.35;">
              <span style="display:inline-flex;align-items:center;gap:6px;color:${SYNTAXIS_INK_SCALE[300]};">${dotHtml}<span>${escapeHtml(row.label)}</span></span>
              <strong style="color:${SYNTAXIS_PALETTE.neutral.chalk};font-weight:600;font-variant-numeric:tabular-nums;">${escapeHtml(row.value)}</strong>
            </div>`;
          })
          .join('')}</div>`
      : '';

  return `<div style="min-width:196px;padding:10px 12px;display:flex;flex-direction:column;gap:5px;">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-family:${SYNTAXIS_TYPOGRAPHY.fontFamily.data};font-size:11px;line-height:1.3;color:${SYNTAXIS_INK_SCALE[300]};">
      <span>${escapeHtml(spec.eyebrow)}</span>
      ${
        spec.deltaText
          ? `<span style="color:${deltaColor};font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;">${deltaArrow} ${escapeHtml(spec.deltaText)}</span>`
          : ''
      }
    </div>
    <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px;font-variant-numeric:tabular-nums;">
      <strong style="font-family:${SYNTAXIS_TYPOGRAPHY.fontFamily.display};font-size:17px;font-weight:600;line-height:1.2;color:${SYNTAXIS_PALETTE.neutral.chalk};">${escapeHtml(spec.headlineValue)}</strong>
      ${
        spec.secondaryText
          ? `<span style="font-family:${SYNTAXIS_TYPOGRAPHY.fontFamily.data};font-size:11px;color:${SYNTAXIS_INK_SCALE[300]};white-space:nowrap;">${escapeHtml(spec.secondaryText)}</span>`
          : ''
      }
    </div>
    ${rowsHtml}
  </div>`;
}
