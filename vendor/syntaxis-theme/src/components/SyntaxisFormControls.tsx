'use client';
import { Input, InputNumber } from 'antd';
import { AlertCircle, Check } from 'lucide-react';
import { useId, type ChangeEvent, type CSSProperties, type ReactNode } from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';

/* ==========================================================================
   1. SYNTAXIS FIELD (Wrapper Acessível + Validação Pós-Interação)
   (Modern Web Guidance: forms, validate-input-after-interaction, accessible-error-announcement)
   ========================================================================== */
export interface SyntaxisFieldRenderArgs {
  id: string;
  ariaInvalid: 'true' | 'false';
  ariaDescribedBy?: string;
}

export interface SyntaxisFieldProps {
  id?: string;
  label: ReactNode;
  required?: boolean;
  /** Dica de formato posicionada ACIMA do input para não ser coberta por autocomplete/teclado */
  hint?: ReactNode;
  /** Mensagem de erro exibida somente após interação (blur ou tentativa de submit) */
  error?: string;
  labelExtra?: ReactNode;
  children: (args: SyntaxisFieldRenderArgs) => ReactNode;
  style?: CSSProperties;
}

export function SyntaxisField({
  id: explicitId,
  label,
  required = false,
  hint,
  error,
  labelExtra,
  children,
  style,
}: SyntaxisFieldProps) {
  const reactId = useId();
  const controlId = explicitId ?? `stx-ctrl-${reactId}`;
  const hintId = `${controlId}-hint`;
  const errorId = `${controlId}-error`;
  const hasError = Boolean(error);

  // Importante (accessible-error-announcement): só referenciar errorId em aria-describedby ENQUANTO o erro estiver visível!
  const describedByIds = [hint ? hintId : null, hasError ? errorId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="stx-field" style={style}>
      <div className="stx-field-label-row">
        <label htmlFor={controlId} className="stx-field-label">
          <span>{label}</span>
          {required && (
            <span
              aria-hidden="true"
              style={{
                color: 'var(--stx-error-text)',
                marginInlineStart: '0.25rem',
              }}
            >
              *
            </span>
          )}
        </label>
        {labelExtra}
      </div>

      {hint && (
        <span id={hintId} className="stx-field-hint">
          {hint}
        </span>
      )}

      {children({
        id: controlId,
        ariaInvalid: hasError ? 'true' : 'false',
        ariaDescribedBy: describedByIds || undefined,
      })}

      {hasError && (
        <div id={errorId} className="stx-field-error">
          <span className="stx-inline-icon" role="img" aria-label="Erro">
            <AlertCircle size={14} />
          </span>
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   2. SYNTAXIS FINANCIAL INPUT (BRL, % a.a., % CDI, bps, DU 252)
   ========================================================================== */
export type FinancialUnitKind = 'BRL' | 'PCT_AA' | 'PCT_CDI' | 'BPS' | 'DU';

export interface FinancialPresetOption {
  label: string;
  value: number;
}

export interface SyntaxisFinancialInputProps {
  id: string;
  name: string;
  unit: FinancialUnitKind;
  value: number | null;
  onChange: (next: number | null) => void;
  onBlur?: () => void;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  placeholder?: string;
  disabled?: boolean;
  ariaInvalid?: 'true' | 'false';
  ariaDescribedBy?: string;
  presets?: FinancialPresetOption[];
}

const UNIT_CONFIG: Record<
  FinancialUnitKind,
  { prefix?: string; suffix?: string; decimals: number; defaultStep: number }
> = {
  BRL: { prefix: 'R$', decimals: 2, defaultStep: 1000 },
  PCT_AA: { suffix: '% a.a.', decimals: 2, defaultStep: 0.25 },
  PCT_CDI: { suffix: '% CDI', decimals: 1, defaultStep: 1 },
  BPS: { suffix: 'bps', decimals: 0, defaultStep: 5 },
  DU: { suffix: 'DU', decimals: 0, defaultStep: 21 },
};

export function SyntaxisFinancialInput({
  id,
  name,
  unit,
  value,
  onChange,
  onBlur,
  min,
  max,
  step,
  precision,
  placeholder,
  disabled = false,
  ariaInvalid = 'false',
  ariaDescribedBy,
  presets,
}: SyntaxisFinancialInputProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const cfg = UNIT_CONFIG[unit];
  const resolvedPrecision = precision ?? cfg.decimals;

  const badgeStyle: CSSProperties = {
    fontFamily: 'var(--stx-font-data)',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
  };

  const formatValue = (val: number | string | undefined): string => {
    if (val === undefined || val === '') return '';
    const num = typeof val === 'number' ? val : Number(val);
    if (Number.isNaN(num)) return '';
    if (unit === 'BRL') {
      const [intPart, decPart] = num.toFixed(resolvedPrecision).split('.');
      const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      return decPart !== undefined ? `${formattedInt},${decPart}` : formattedInt;
    }
    return resolvedPrecision > 0
      ? num.toFixed(resolvedPrecision).replace('.', ',')
      : String(Math.round(num));
  };

  const parseValue = (displayVal: string | undefined): number => {
    if (!displayVal) return 0;
    const normalized =
      unit === 'BRL'
        ? displayVal.replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, '')
        : displayVal.replace(',', '.').replace(/[^\d.-]/g, '');
    const parsed = Number(normalized);
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
      <InputNumber<number>
        id={id}
        name={name}
        className="stx-financial-input"
        style={{ width: '100%' }}
        size="large"
        value={value}
        min={min}
        max={max}
        step={step ?? cfg.defaultStep}
        precision={resolvedPrecision}
        placeholder={placeholder}
        disabled={disabled}
        status={ariaInvalid === 'true' ? 'error' : undefined}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        prefix={cfg.prefix ? <span style={badgeStyle}>{cfg.prefix}</span> : undefined}
        suffix={cfg.suffix ? <span style={badgeStyle}>{cfg.suffix}</span> : undefined}
        formatter={formatValue}
        parser={parseValue}
        onChange={(val) => onChange(typeof val === 'number' ? val : null)}
        onBlur={onBlur}
      />

      {presets && presets.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
          {presets.map((preset) => {
            const isSelected = value === preset.value;
            return (
              <button
                key={preset.label}
                type="button"
                className="stx-btn"
                onClick={() => onChange(preset.value)}
                aria-pressed={isSelected}
                style={{
                  padding: '0.2rem 0.6rem',
                  minHeight: '26px',
                  borderRadius: 'var(--stx-radius-pill)',
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: `1px solid ${
                    isSelected
                      ? isDark
                        ? SYNTAXIS_PALETTE.lime[300]
                        : SYNTAXIS_PALETTE.forest[500]
                      : isDark
                        ? SYNTAXIS_INK_SCALE[700]
                        : SYNTAXIS_PALETTE.neutral.mist
                  }`,
                  backgroundColor: isSelected
                    ? isDark
                      ? withAlpha(SYNTAXIS_PALETTE.lime[500], 0.16)
                      : SYNTAXIS_PALETTE.neutral.mint
                    : 'transparent',
                  color: isSelected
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
      )}
    </div>
  );
}

/* ==========================================================================
   3. SYNTAXIS TEXT INPUT (Tickers B3, Códigos ISIN, E-mail Institucional)
   ========================================================================== */
export interface SyntaxisTextInputProps {
  id: string;
  name: string;
  value: string;
  onChange: (next: string) => void;
  onBlur?: () => void;
  type?: 'text' | 'email' | 'search';
  placeholder?: string;
  autoComplete?: string;
  enterKeyHint?: 'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';
  /** Desativa autocorreção/capitalização para códigos, tickers e e-mails (forms guide) */
  identifier?: boolean;
  required?: boolean;
  ariaInvalid?: 'true' | 'false';
  ariaDescribedBy?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
}

export function SyntaxisTextInput({
  id,
  name,
  value,
  onChange,
  onBlur,
  type = 'text',
  placeholder,
  autoComplete,
  enterKeyHint,
  identifier = false,
  required = false,
  ariaInvalid = 'false',
  ariaDescribedBy,
  prefix,
  suffix,
}: SyntaxisTextInputProps) {
  return (
    <Input
      id={id}
      name={name}
      type={type}
      size="large"
      value={value}
      placeholder={placeholder}
      autoComplete={autoComplete}
      enterKeyHint={enterKeyHint}
      autoCorrect={identifier ? 'off' : undefined}
      autoCapitalize={identifier ? 'none' : undefined}
      spellCheck={identifier ? false : undefined}
      required={required}
      status={ariaInvalid === 'true' ? 'error' : undefined}
      aria-invalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
      prefix={prefix}
      suffix={suffix}
      style={
        identifier
          ? { fontFamily: 'var(--stx-font-data)', fontWeight: 500 }
          : undefined
      }
      onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
      onBlur={onBlur}
    />
  );
}

/* ==========================================================================
   4. SYNTAXIS CHOICE GROUP & CHOICE CARDS (Skill Check Quiz & Multi-Select)
   (Modern Web Guidance: card Choice cards + forms Selection Matrix)
   ========================================================================== */
export interface SyntaxisChoiceOption {
  value: string;
  code?: string;
  title: string;
  description?: string;
  badge?: string;
}

export interface SyntaxisChoiceGroupProps {
  name: string;
  legend: ReactNode;
  hint?: ReactNode;
  type?: 'radio' | 'checkbox';
  options: SyntaxisChoiceOption[];
  value: string | string[];
  onChange: (next: string | string[]) => void;
  columns?: 1 | 2;
}

export function SyntaxisChoiceGroup({
  name,
  legend,
  hint,
  type = 'radio',
  options,
  value,
  onChange,
  columns = 1,
}: SyntaxisChoiceGroupProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';

  const isOptionSelected = (optValue: string): boolean => {
    return Array.isArray(value) ? value.includes(optValue) : value === optValue;
  };

  const handleToggle = (optValue: string) => {
    if (type === 'radio') {
      onChange(optValue);
      return;
    }
    const current = Array.isArray(value) ? value : [];
    if (current.includes(optValue)) {
      onChange(current.filter((item) => item !== optValue));
    } else {
      onChange([...current, optValue]);
    }
  };

  return (
    <fieldset className="stx-choice-fieldset">
      <legend
        className="stx-field-label"
        style={{ padding: 0, marginBlockEnd: hint ? '0.25rem' : '0.65rem' }}
      >
        {legend}
      </legend>

      {hint && (
        <div className="stx-field-hint" style={{ marginBlockEnd: '0.75rem' }}>
          {hint}
        </div>
      )}

      <div
        className={columns === 2 ? 'stx-choice-grid-2' : undefined}
        style={
          columns === 2
            ? undefined
            : {
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr)',
                gap: '0.75rem',
              }
        }
      >
        {options.map((opt) => {
          const checked = isOptionSelected(opt.value);
          return (
            <label key={opt.value} className="stx-choice-card">
              <input
                type={type}
                name={name}
                value={opt.value}
                checked={checked}
                onChange={() => handleToggle(opt.value)}
                className="stx-choice-input"
              />

              {/* Indicador visual não-dependente apenas de cor (check / bullet geométrico) */}
              <span
                aria-hidden="true"
                style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: type === 'radio' ? 'var(--stx-radius-pill)' : '6px',
                  border: `1.5px solid ${
                    checked
                      ? isDark
                        ? SYNTAXIS_PALETTE.lime[500]
                        : SYNTAXIS_PALETTE.forest[500]
                      : isDark
                        ? SYNTAXIS_INK_SCALE[400]
                        : SYNTAXIS_PALETTE.neutral.slate
                  }`,
                  backgroundColor: checked
                    ? isDark
                      ? SYNTAXIS_PALETTE.lime[500]
                      : SYNTAXIS_PALETTE.forest[500]
                    : 'transparent',
                  color: checked
                    ? isDark
                      ? SYNTAXIS_PALETTE.neutral.ink
                      : SYNTAXIS_PALETTE.neutral.chalk
                    : 'transparent',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginBlockStart: '0.1rem',
                  transition: 'background-color 140ms ease, border-color 140ms ease',
                }}
              >
                {checked && <Check size={13} strokeWidth={2.8} />}
              </span>

              <span
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.25rem',
                  flex: 1,
                  minInlineSize: 0,
                }}
              >
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: '0.45rem' }}>
                    {opt.code && (
                      <span
                        className="stx-tabular"
                        style={{
                          fontFamily: 'var(--stx-font-data)',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          color: checked
                            ? isDark
                              ? SYNTAXIS_PALETTE.lime[300]
                              : SYNTAXIS_PALETTE.forest[700]
                            : 'var(--stx-muted-fg)',
                        }}
                      >
                        [{opt.code}]
                      </span>
                    )}
                    <span
                      style={{
                        fontFamily: 'var(--stx-font-display)',
                        fontSize: '0.9375rem',
                        fontWeight: 600,
                        lineHeight: 1.3,
                      }}
                    >
                      {opt.title}
                    </span>
                  </span>

                  {opt.badge && (
                    <SyntaxisTag tone={checked ? 'lime' : 'neutral'} shape="compact" mono>
                      {opt.badge}
                    </SyntaxisTag>
                  )}
                </span>

                {opt.description && (
                  <span
                    style={{
                      fontSize: '0.8125rem',
                      lineHeight: 1.5,
                      color: 'var(--stx-muted-fg)',
                    }}
                  >
                    {opt.description}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
