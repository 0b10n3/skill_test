'use client';
import { Segmented } from 'antd';
import { Download, Filter, ShieldCheck } from 'lucide-react';
import type { CSSProperties } from 'react';
import { SYNTAXIS_INK_SCALE, SYNTAXIS_PALETTE } from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { BentoCard } from './BentoCard';
import { SyntaxisButton } from './SyntaxisButton';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';

export type DashboardTimeframeKey = '1M' | '6M' | 'YTD' | '12M' | 'MAX';
export type DashboardBenchmarkKey = 'CDI' | 'IPCA6' | 'IMAB5';
export type DashboardTaxRegimeKey = 'NET' | 'GROSS';

export interface SyntaxisDashboardToolbarProps {
  timeframe: DashboardTimeframeKey;
  onTimeframeChange: (next: DashboardTimeframeKey) => void;
  benchmark: DashboardBenchmarkKey;
  onBenchmarkChange: (next: DashboardBenchmarkKey) => void;
  taxRegime: DashboardTaxRegimeKey;
  onTaxRegimeChange: (next: DashboardTaxRegimeKey) => void;
  lastUpdatedLabel?: string;
  onExportCsv?: () => void;
  onExportJson?: () => void;
  style?: CSSProperties;
}

/**
 * Barra de controles analíticos globais para Dashboards Quantitativos Syntaxis:
 * janela temporal, benchmark ANBIMA, regime tributário (Líquido IR vs Bruto) e exportação.
 */
export function SyntaxisDashboardToolbar({
  timeframe,
  onTimeframeChange,
  benchmark,
  onBenchmarkChange,
  taxRegime,
  onTaxRegimeChange,
  lastUpdatedLabel = 'Fechamento ANBIMA DU 252 · D-0',
  onExportCsv,
  onExportJson,
  style,
}: SyntaxisDashboardToolbarProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';

  return (
    <BentoCard
      surface="white"
      radius="2xl"
      padding="sm"
      aria-label="Filtros globais do Dashboard Analítico"
      style={style}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.85rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.72rem',
              fontWeight: 600,
              letterSpacing: '0.07em',
              textTransform: 'uppercase',
              color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
            }}
          >
            <Filter size={13} aria-hidden="true" />
            <span>Parâmetros Quant</span>
          </span>

          <Segmented<DashboardTimeframeKey>
            aria-label="Janela temporal do portfólio"
            size="small"
            value={timeframe}
            onChange={onTimeframeChange}
            options={[
              { value: '1M', label: '1M' },
              { value: '6M', label: '6M' },
              { value: 'YTD', label: 'YTD' },
              { value: '12M', label: '12M' },
              { value: 'MAX', label: 'Máx' },
            ]}
          />

          <Segmented<DashboardBenchmarkKey>
            aria-label="Benchmark de comparação"
            size="small"
            value={benchmark}
            onChange={onBenchmarkChange}
            options={[
              { value: 'CDI', label: 'CDI' },
              { value: 'IPCA6', label: 'IPCA+6%' },
              { value: 'IMAB5', label: 'IMA-B 5' },
            ]}
          />

          <Segmented<DashboardTaxRegimeKey>
            aria-label="Regime tributário das rentabilidades"
            size="small"
            value={taxRegime}
            onChange={onTaxRegimeChange}
            options={[
              { value: 'NET', label: 'Líquido IR' },
              { value: 'GROSS', label: 'Bruto' },
            ]}
          />
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <SyntaxisTag
            tone={isDark ? 'neutral' : 'mint'}
            mono
            shape="compact"
            icon={<ShieldCheck size={12} />}
            style={{
              backgroundColor: isDark ? SYNTAXIS_INK_SCALE[750] : undefined,
            }}
          >
            {lastUpdatedLabel}
          </SyntaxisTag>

          {onExportCsv && (
            <SyntaxisButton
              variant="subtle"
              size="sm"
              leadingIcon={<Download size={14} />}
              onClick={onExportCsv}
            >
              Exportar CSV
            </SyntaxisButton>
          )}

          {onExportJson && (
            <SyntaxisButton
              variant="outline"
              size="sm"
              leadingIcon={<Download size={14} />}
              onClick={onExportJson}
            >
              Exportar JSON
            </SyntaxisButton>
          )}
        </div>
      </div>
    </BentoCard>
  );
}
