'use client';
import { Plus } from 'lucide-react';
import { useId, type ChangeEvent, type CSSProperties } from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';

export interface SyntaxisSliderMark {
  value: number;
  label: string;
}

export interface SyntaxisFinancialSliderProps {
  id?: string;
  name?: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (next: number) => void;
  formatValue?: (val: number) => string;
  /**
   * - `inline`: Slider horizontal limpo para formulários e calculadoras
   * - `drum-card`: Card escuro assinatura de `ref02.webp` com tambor vertical de 3 níveis ($800 / $3900 / $28000)
   */
  variant?: 'inline' | 'drum-card';
  drumSurface?: 'ink' | 'deepForest';
  drumFooterLabel?: string;
  /** Quando renderizado sobre superfície clara fixa (ex.: BentoCard Mint ou Lime) mesmo no Dark Mode */
  onLightSurface?: boolean;
  marks?: SyntaxisSliderMark[];
}

export function SyntaxisFinancialSlider({
  id: explicitId,
  name,
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  formatValue = (v) => String(v),
  variant = 'inline',
  drumSurface = 'ink',
  drumFooterLabel,
  onLightSurface = false,
  marks,
}: SyntaxisFinancialSliderProps) {
  const reactId = useId();
  const sliderId = explicitId ?? `stx-slider-${reactId}`;
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = !onLightSurface && resolvedMode === 'dark';

  const clampedValue = Math.min(max, Math.max(min, value));
  const formattedCurrent = formatValue(clampedValue);

  const sliderCustomVars = {
    '--attr-min': min,
    '--attr-max': max,
    '--control-value': clampedValue,
  } as CSSProperties;

  const handleRangeChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(Number(event.target.value));
  };

  if (variant === 'drum-card') {
    const prevTier = Math.max(min, clampedValue - step * 3);
    const nextTier = Math.min(max, clampedValue + step * 5);
    const showPrev = prevTier < clampedValue ? prevTier : min;
    const showNext = nextTier > clampedValue ? nextTier : max;

    const cardBg =
      drumSurface === 'deepForest'
        ? SYNTAXIS_PALETTE.neutral.deepForest
        : isDark
          ? SYNTAXIS_INK_SCALE[950]
          : SYNTAXIS_PALETTE.neutral.ink;

    const borderColor =
      drumSurface === 'deepForest' ? withAlpha(SYNTAXIS_PALETTE.grove[100], 0.18) : SYNTAXIS_INK_SCALE[700];

    return (
      <div
        className="stx-bento-card stx-surface-dark"
        style={{
          backgroundColor: cardBg,
          color: SYNTAXIS_PALETTE.neutral.chalk,
          border: `1px solid ${borderColor}`,
          borderRadius: 'var(--stx-radius-xl)',
          padding: '1.375rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '1rem',
          boxShadow: 'var(--stx-shadow-md)',
        }}
      >
        <label
          htmlFor={sliderId}
          style={{
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.72rem',
            fontWeight: 600,
            letterSpacing: '0.09em',
            textTransform: 'uppercase',
            color: SYNTAXIS_PALETTE.lime[300],
          }}
        >
          {label}
        </label>

        {/* Tambor vertical de 3 níveis inspirado em ref02.webp ($800 / $3900 / $28000) */}
        <div
          aria-hidden="true"
          className="stx-tabular"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.2rem',
            paddingBlock: '0.35rem',
            fontFamily: 'var(--stx-font-display)',
            textAlign: 'center',
          }}
        >
          <span
            style={{
              fontSize: '1.25rem',
              fontWeight: 500,
              color: withAlpha(SYNTAXIS_PALETTE.neutral.chalk, 0.34),
              lineHeight: 1.15,
            }}
          >
            {formatValue(showPrev)}
          </span>
          <span
            style={{
              fontSize: 'clamp(1.75rem, 1.4rem + 1vw, 2.25rem)',
              fontWeight: 600,
              letterSpacing: '-0.03em',
              color: SYNTAXIS_PALETTE.neutral.chalk,
              lineHeight: 1.1,
            }}
          >
            {formattedCurrent}
          </span>
          <span
            style={{
              fontSize: '1.25rem',
              fontWeight: 500,
              color: withAlpha(SYNTAXIS_PALETTE.neutral.chalk, 0.34),
              lineHeight: 1.15,
            }}
          >
            {formatValue(showNext)}
          </span>
        </div>

        <input
          id={sliderId}
          name={name}
          type="range"
          className="stx-range-slider"
          min={min}
          max={max}
          step={step}
          value={clampedValue}
          aria-valuetext={formattedCurrent}
          style={sliderCustomVars}
          onChange={handleRangeChange}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <span
            style={{
              fontSize: '0.875rem',
              fontWeight: 600,
              color: SYNTAXIS_PALETTE.neutral.chalk,
            }}
          >
            {drumFooterLabel ?? 'Simulador Tátil · ref02'}
          </span>

          <button
            type="button"
            className="stx-btn"
            aria-label={`Incrementar ${label}`}
            disabled={clampedValue >= max}
            onClick={() => onChange(Math.min(max, clampedValue + step))}
            style={{
              width: '32px',
              height: '32px',
              minWidth: '32px',
              minHeight: '32px',
              padding: 0,
              borderRadius: 'var(--stx-radius-pill)',
              border: `1px solid ${borderColor}`,
              backgroundColor: withAlpha(SYNTAXIS_PALETTE.neutral.chalk, 0.08),
              color: SYNTAXIS_PALETTE.lime[300],
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: clampedValue >= max ? 'not-allowed' : 'pointer',
              opacity: clampedValue >= max ? 0.45 : 1,
            }}
          >
            <Plus size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <label htmlFor={sliderId} className="stx-field-label">
          {label}
        </label>
        <output
          htmlFor={sliderId}
          className="stx-tabular"
          style={{
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.84rem',
            fontWeight: 600,
            color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
          }}
        >
          {formattedCurrent}
        </output>
      </div>

      <input
        id={sliderId}
        name={name}
        type="range"
        className="stx-range-slider"
        min={min}
        max={max}
        step={step}
        value={clampedValue}
        aria-valuetext={formattedCurrent}
        style={sliderCustomVars}
        onChange={handleRangeChange}
      />

      {marks && marks.length > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.35rem',
          }}
        >
          {marks.map((mark) => {
            const active = clampedValue === mark.value;
            return (
              <button
                key={mark.value}
                type="button"
                onClick={() => onChange(mark.value)}
                style={{
                  background: 'transparent',
                  border: 0,
                  padding: '0.15rem 0.25rem',
                  cursor: 'pointer',
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: '0.7rem',
                  fontWeight: active ? 700 : 500,
                  color: active
                    ? isDark
                      ? SYNTAXIS_PALETTE.lime[300]
                      : SYNTAXIS_PALETTE.forest[700]
                    : 'var(--stx-muted-fg)',
                }}
              >
                {mark.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
