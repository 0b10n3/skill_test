'use client';
import { InputNumber, Segmented } from 'antd';
import { ArrowUpDown, Copy, Landmark, ShieldCheck } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import {
  calculateBrazilianRateEquivalence,
  formatBrlCurrency,
  formatPtBrNumber,
  type RateIndexerMode,
  type TaxConversionDirection,
} from '../finance/brazilianRates';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { SyntaxisButton } from './SyntaxisButton';
import { SyntaxisFinancialSlider } from './SyntaxisFinancialSlider';
import { SyntaxisToggletip } from './SyntaxisOverlayHints';
import { SyntaxisDivider, SyntaxisTag } from './SyntaxisTagsAndAvatars';

export interface SyntaxisRateConverterWidgetProps {
  defaultMode?: RateIndexerMode;
  defaultDirection?: TaxConversionDirection;
  defaultRatePct?: number;
  defaultBusinessDays?: number;
  defaultPrincipalBrl?: number;
  cdiAnnualPct?: number;
  ipcaAnnualPct?: number;
  onCopySummary?: (summaryText: string) => void;
}

const MODE_LABELS: Record<RateIndexerMode, { unitSuffix: string; shortLabel: string; defaultTaxable: number }> = {
  CDI_PCT: { unitSuffix: '% CDI', shortLabel: '% do CDI', defaultTaxable: 115 },
  PRE_AA: { unitSuffix: '% a.a.', shortLabel: 'Pré-fixado', defaultTaxable: 13.8 },
  IPCA_PLUS: { unitSuffix: '% a.a.', shortLabel: 'IPCA +', defaultTaxable: 6.8 },
};

const PRINCIPAL_PRESETS = [
  { label: 'R$ 50 mil', value: 50000 },
  { label: 'R$ 100 mil', value: 100000 },
  { label: 'R$ 500 mil', value: 500000 },
];

/**
 * Widget Conversor/Calculadora de Taxas & Equivalência Fiscal em base DU 252.
 *
 * Inspirado diretamente na arquitetura visual do widget "Exchange currency" de `ref04.webp`
 * (dois poços empilhados conectados por medalhão circular Lime `(⇅)` + CTA full-width),
 * traduzido para Renda Fixa e Mercado de Capitais Brasileiro (ANBIMA DU 252 + IR Regressivo).
 */
export function SyntaxisRateConverterWidget({
  defaultMode = 'CDI_PCT',
  defaultDirection = 'TAXABLE_TO_EXEMPT',
  defaultRatePct = 115,
  defaultBusinessDays = 378,
  defaultPrincipalBrl = 100000,
  cdiAnnualPct = 13.25,
  ipcaAnnualPct = 4.65,
  onCopySummary,
}: SyntaxisRateConverterWidgetProps) {
  const reactId = useId();
  const originInputId = `stx-conv-origin-${reactId}`;
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';

  const [mode, setMode] = useState<RateIndexerMode>(defaultMode);
  const [direction, setDirection] = useState<TaxConversionDirection>(defaultDirection);
  const [inputRate, setInputRate] = useState<number>(defaultRatePct);
  const [businessDays, setBusinessDays] = useState<number>(defaultBusinessDays);
  const [principalBrl, setPrincipalBrl] = useState<number>(defaultPrincipalBrl);

  const calc = useMemo(
    () =>
      calculateBrazilianRateEquivalence({
        mode,
        direction,
        inputRatePct: inputRate,
        businessDays,
        principalBrl,
        cdiAnnualPct,
        ipcaAnnualPct,
      }),
    [mode, direction, inputRate, businessDays, principalBrl, cdiAnnualPct, ipcaAnnualPct],
  );

  const handleModeChange = (nextMode: RateIndexerMode) => {
    setMode(nextMode);
    const baseTaxable = MODE_LABELS[nextMode].defaultTaxable;
    setInputRate(direction === 'TAXABLE_TO_EXEMPT' ? baseTaxable : Number((baseTaxable * 0.825).toFixed(2)));
  };

  const handleSwapDirection = () => {
    const nextDir: TaxConversionDirection =
      direction === 'TAXABLE_TO_EXEMPT' ? 'EXEMPT_TO_TAXABLE' : 'TAXABLE_TO_EXEMPT';
    setDirection(nextDir);
    setInputRate(Number(calc.equivalentRatePct.toFixed(2)));
  };

  const isOriginTaxable = direction === 'TAXABLE_TO_EXEMPT';
  const modeMeta = MODE_LABELS[mode];
  const prefixLabel = mode === 'IPCA_PLUS' ? 'IPCA +' : undefined;

  const wellBg = isDark ? SYNTAXIS_INK_SCALE[900] : SYNTAXIS_PALETTE.neutral.chalk;
  const wellBorder = isDark ? SYNTAXIS_INK_SCALE[700] : SYNTAXIS_PALETTE.neutral.mist;
  const cardBg = isDark ? SYNTAXIS_INK_SCALE[850] : SYNTAXIS_PALETTE.neutral.white;

  const buildSummaryText = () => {
    const prefix = mode === 'IPCA_PLUS' ? 'IPCA + ' : '';
    return [
      `[Syntaxis DU 252] Tributado: ${prefix}${formatPtBrNumber(calc.taxableRatePct)}% (${modeMeta.shortLabel})`,
      `↔ Equivalente Isento PF: ${prefix}${formatPtBrNumber(calc.exemptRatePct)}%`,
      `| Prazo: ${businessDays} DU (~${calc.calendarDays} DC · ${calc.irBracket.label})`,
      `| Líquido Efetivo: ${formatPtBrNumber(calc.effectiveAnnualNetPct)}% a.a.`,
      `| Vencimento Líquido (${formatBrlCurrency(principalBrl)}): ${formatBrlCurrency(calc.netMaturityBrl)}`,
    ].join(' ');
  };

  return (
    <div
      className="stx-bento-card"
      style={{
        backgroundColor: cardBg,
        border: `1px solid ${wellBorder}`,
        borderRadius: 'var(--stx-radius-2xl)',
        boxShadow: 'var(--stx-shadow-md)',
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.125rem',
      }}
    >
      {/* Header do Widget */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <div>
          <span
            style={{
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.72rem',
              fontWeight: 600,
              letterSpacing: '0.09em',
              textTransform: 'uppercase',
              color: 'var(--stx-eyebrow-color)',
            }}
          >
            Conversor de Taxas &amp; Gross-Up · ref04
          </span>
          <h3
            className="stx-heading"
            style={{ fontSize: '1.25rem', fontWeight: 600, marginBlockStart: '0.2rem' }}
          >
            Equivalência Fiscal em Base DU 252
          </h3>
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
          <SyntaxisTag tone="lime" mono>
            {calc.irBracket.label}
          </SyntaxisTag>
          <SyntaxisToggletip
            topicLabel="fórmula de capitalização DU 252 e equivalência fiscal"
            eyebrow="CONVENÇÃO ANBIMA / B3 · LEI 11.033/2004"
            title="Capitalização Composta DU 252"
            description="No mercado brasileiro, juros em dias úteis capitalizam por (1 + i_aa)^(DU / 252). O IR regressivo incide exclusivamente sobre o rendimento nominal bruto no resgate/vencimento."
            metrics={[
              { label: 'CDI Base Simulação', value: `${formatPtBrNumber(cdiAnnualPct)}% a.a.` },
              { label: 'IPCA Projetado 12m', value: `${formatPtBrNumber(ipcaAnnualPct)}% a.a.` },
              { label: 'Faixa Atual de IR', value: calc.irBracket.rangeDescription, highlight: true },
            ]}
          />
        </div>
      </div>

      {/* Seletor de Indexador */}
      <Segmented<RateIndexerMode>
        block
        aria-label="Indexador da taxa de juros"
        value={mode}
        onChange={handleModeChange}
        options={[
          { value: 'CDI_PCT', label: '% do CDI' },
          { value: 'PRE_AA', label: 'Pré-fixado (a.a.)' },
          { value: 'IPCA_PLUS', label: 'IPCA + Spread' },
        ]}
      />

      {/* Dois Poços Empilhados + Medalhão Circular Lime de Inversão (ref04.webp) */}
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {/* Poço Superior: Taxa de Origem Editável */}
        <div
          style={{
            backgroundColor: wellBg,
            border: `1px solid ${wellBorder}`,
            borderRadius: 'var(--stx-radius-lg)',
            padding: '1rem 1.125rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
            }}
          >
            <label
              htmlFor={originInputId}
              style={{
                fontSize: '0.78rem',
                fontWeight: 600,
                color: 'var(--stx-muted-fg)',
              }}
            >
              {isOriginTaxable
                ? 'Taxa Bruta Tributada (Origem)'
                : 'Taxa Isenta de IR PF (Origem)'}
            </label>
            <SyntaxisTag
              tone={isOriginTaxable ? 'neutral' : 'grove'}
              shape="compact"
              mono
              autoSemanticIcon={false}
              icon={<Landmark size={11} />}
            >
              {isOriginTaxable ? 'CDB · LC · Debênture' : 'LCI · LCA · CRI · CRA'}
            </SyntaxisTag>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
            <InputNumber<number>
              id={originInputId}
              name="converterOriginRate"
              className="stx-financial-input"
              size="large"
              min={0.1}
              max={400}
              step={mode === 'CDI_PCT' ? 1 : 0.1}
              precision={2}
              value={inputRate}
              formatter={(val) =>
                val === undefined || Number.isNaN(Number(val))
                  ? ''
                  : Number(val).toFixed(2).replace('.', ',')
              }
              parser={(displayVal) => {
                if (!displayVal) return 0.1;
                const parsed = Number(displayVal.replace(',', '.').replace(/[^\d.-]/g, ''));
                return Number.isNaN(parsed) ? 0.1 : parsed;
              }}
              onChange={(val) => setInputRate(typeof val === 'number' && val > 0 ? val : 0.1)}
              prefix={
                prefixLabel ? (
                  <span
                    style={{
                      fontFamily: 'var(--stx-font-data)',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: 'var(--stx-muted-fg)',
                    }}
                  >
                    {prefixLabel}
                  </span>
                ) : undefined
              }
              suffix={
                <span
                  style={{
                    fontFamily: 'var(--stx-font-data)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
                  }}
                >
                  {modeMeta.unitSuffix}
                </span>
              }
              style={{ width: '100%' }}
            />
          </div>
        </div>

        {/* Botão Circular Lime-500 de Inversão (⇅) centralizado sobre a junta dos poços */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginBlock: '-1.15rem',
            position: 'relative',
            zIndex: 2,
          }}
        >
          <button
            type="button"
            className="stx-btn"
            onClick={handleSwapDirection}
            aria-label="Inverter direção entre ativo tributado e ativo isento"
            style={{
              width: '40px',
              height: '40px',
              minWidth: '40px',
              minHeight: '40px',
              padding: 0,
              borderRadius: 'var(--stx-radius-pill)',
              backgroundColor: SYNTAXIS_PALETTE.lime[500],
              color: SYNTAXIS_PALETTE.neutral.ink,
              border: `3px solid ${cardBg}`,
              boxShadow: 'var(--stx-shadow-sm)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <ArrowUpDown size={16} aria-hidden="true" />
          </button>
        </div>

        {/* Poço Inferior: Taxa Equivalente Calculada */}
        <div
          style={{
            backgroundColor: wellBg,
            border: `1px solid ${wellBorder}`,
            borderRadius: 'var(--stx-radius-lg)',
            padding: '1.125rem 1.125rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.4rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
            }}
          >
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--stx-muted-fg)' }}>
              {isOriginTaxable
                ? 'Taxa Isenta Equivalente (Ponto de Indiferença)'
                : 'Taxa Bruta Tributada Necessária (Gross-Up)'}
            </span>
            <SyntaxisTag
              tone={!isOriginTaxable ? 'neutral' : 'grove'}
              shape="compact"
              mono
              autoSemanticIcon={false}
              icon={<ShieldCheck size={11} />}
            >
              {!isOriginTaxable ? 'CDB · LC · Debênture' : 'LCI · LCA · CRI · CRA'}
            </SyntaxisTag>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}
          >
            <output
              htmlFor={originInputId}
              className="stx-tabular"
              aria-live="polite"
              style={{
                fontFamily: 'var(--stx-font-display)',
                fontSize: 'clamp(1.625rem, 1.35rem + 0.9vw, 2.125rem)',
                fontWeight: 600,
                letterSpacing: '-0.03em',
                lineHeight: 1.1,
                color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
              }}
            >
              {prefixLabel ? `${prefixLabel} ` : ''}
              {formatPtBrNumber(calc.equivalentRatePct)}
              <span
                style={{
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  marginInlineStart: '0.3rem',
                }}
              >
                {modeMeta.unitSuffix}
              </span>
            </output>

            <span
              className="stx-tabular"
              style={{
                fontFamily: 'var(--stx-font-data)',
                fontSize: '0.75rem',
                color: 'var(--stx-muted-fg)',
              }}
            >
              Efetiva líquida: <strong>{formatPtBrNumber(calc.effectiveAnnualNetPct)}% a.a.</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Slider de Prazo DU 252 com Marcos de Mudança de Alíquota IR */}
      <SyntaxisFinancialSlider
        label="Prazo da Operação (Convenção DU 252)"
        min={21}
        max={756}
        step={21}
        value={businessDays}
        onChange={setBusinessDays}
        formatValue={(du) => `${du} DU (~${Math.round((du * 365) / 252)} DC · ${calc.irBracket.label})`}
        marks={[
          { value: 63, label: '63 DU (22,5%)' },
          { value: 189, label: '189 DU (20%)' },
          { value: 378, label: '378 DU (17,5%)' },
          { value: 525, label: '525 DU (15%)' },
          { value: 756, label: '756 DU (3a)' },
        ]}
      />

      <SyntaxisDivider />

      {/* Seletor Rápido de Principal + Projeção Financeira Líquida */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--stx-muted-fg)' }}>
            Projeção no Vencimento (Principal):
          </span>
          <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
            {PRINCIPAL_PRESETS.map((preset) => {
              const selected = principalBrl === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  className="stx-btn"
                  aria-pressed={selected}
                  onClick={() => setPrincipalBrl(preset.value)}
                  style={{
                    padding: '0.2rem 0.6rem',
                    minHeight: '26px',
                    borderRadius: 'var(--stx-radius-pill)',
                    fontFamily: 'var(--stx-font-data)',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: `1px solid ${
                      selected
                        ? isDark
                          ? SYNTAXIS_PALETTE.lime[300]
                          : SYNTAXIS_PALETTE.forest[500]
                        : wellBorder
                    }`,
                    backgroundColor: selected
                      ? isDark
                        ? withAlpha(SYNTAXIS_PALETTE.lime[500], 0.16)
                        : SYNTAXIS_PALETTE.neutral.mint
                      : 'transparent',
                    color: selected
                      ? isDark
                        ? SYNTAXIS_PALETTE.lime[300]
                        : SYNTAXIS_PALETTE.forest[700]
                      : 'var(--stx-muted-fg)',
                  }}
                >
                  <span className="stx-chip-label">{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="stx-tabular"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: '0.5rem',
            padding: '0.75rem',
            borderRadius: 'var(--stx-radius-md)',
            backgroundColor: wellBg,
            border: `1px solid ${wellBorder}`,
          }}
        >
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--stx-muted-fg)' }}>Montante Líquido</div>
            <div style={{ fontFamily: 'var(--stx-font-data)', fontSize: '0.84rem', fontWeight: 600 }}>
              {formatBrlCurrency(calc.netMaturityBrl)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--stx-muted-fg)' }}>IR Retido (CDB)</div>
            <div style={{ fontFamily: 'var(--stx-font-data)', fontSize: '0.84rem', fontWeight: 600 }}>
              {formatBrlCurrency(calc.irTaxPaidBrl)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--stx-muted-fg)' }}>Fator Diário Líq.</div>
            <div style={{ fontFamily: 'var(--stx-font-data)', fontSize: '0.84rem', fontWeight: 600 }}>
              {formatPtBrNumber(calc.dailyRatePct, 4)}%
            </div>
          </div>
        </div>
      </div>

      {/* CTA Full-Width estilo ref04.webp */}
      <SyntaxisButton
        variant="dark-pill"
        size="lg"
        fullWidth
        leadingIcon={<Copy size={15} />}
        onClick={() => onCopySummary?.(buildSummaryText())}
      >
        Copiar memória de cálculo DU 252
      </SyntaxisButton>
    </div>
  );
}
