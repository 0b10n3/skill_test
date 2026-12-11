'use client';
import type { CSSProperties } from 'react';
import { SYNTAXIS_PALETTE } from '../tokens/tokens';
import { SyntaxisSymbol } from './SyntaxisSymbol';

export type SyntaxisLogoTone =
  | 'adaptive'
  | 'forest'
  | 'onDarkSignal'
  | 'chalk'
  | 'ink';

export interface SyntaxisLogoProps {
  /**
   * Variante cromática do lockup:
   * - `adaptive`: Forest-500 no tema claro / Grove-500 + Chalk no escuro (via CSS vars)
   * - `forest`: Símbolo Forest-500 + Wordmark Ink (para superfícies Chalk/White)
   * - `onDarkSignal`: Símbolo Lime-500 ("O Sinal no Escuro") + Wordmark Chalk (para Deep Forest / Ink)
   * - `chalk`: Monocromático Chalk
   * - `ink`: Monocromático Ink (para superfícies Lime)
   */
  tone?: SyntaxisLogoTone;
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
  showWordmark?: boolean;
  className?: string;
  style?: CSSProperties;
}

const SIZE_MAP = {
  sm: { glyph: 18, fontSize: '1.0625rem', gap: '0.125rem', subSize: '0.6875rem' },
  md: { glyph: 22, fontSize: '1.25rem', gap: '0.2rem', subSize: '0.75rem' },
  lg: { glyph: 30, fontSize: '1.625rem', gap: '0.25rem', subSize: '0.8125rem' },
} as const;

export function SyntaxisLogo({
  tone = 'adaptive',
  size = 'md',
  subtitle,
  showWordmark = true,
  className,
  style,
}: SyntaxisLogoProps) {
  const metrics = SIZE_MAP[size];

  const toneColors: Record<SyntaxisLogoTone, { symbol: string; text: string; sub: string }> = {
    adaptive: {
      symbol: 'var(--stx-logo-symbol-color)',
      text: 'var(--stx-fg)',
      sub: 'var(--stx-muted-fg)',
    },
    forest: {
      symbol: SYNTAXIS_PALETTE.forest[500],
      text: SYNTAXIS_PALETTE.neutral.ink,
      sub: SYNTAXIS_PALETTE.neutral.slate,
    },
    onDarkSignal: {
      symbol: SYNTAXIS_PALETTE.lime[500],
      text: SYNTAXIS_PALETTE.neutral.chalk,
      sub: SYNTAXIS_PALETTE.grove[300],
    },
    chalk: {
      symbol: SYNTAXIS_PALETTE.neutral.chalk,
      text: SYNTAXIS_PALETTE.neutral.chalk,
      sub: SYNTAXIS_PALETTE.neutral.mist,
    },
    ink: {
      symbol: SYNTAXIS_PALETTE.neutral.ink,
      text: SYNTAXIS_PALETTE.neutral.ink,
      sub: SYNTAXIS_PALETTE.neutral.ink,
    },
  };

  const resolved = toneColors[tone];

  return (
    <span
      className={className}
      role="img"
      aria-label={subtitle ? `Syntaxis — ${subtitle}` : 'Syntaxis'}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: metrics.gap,
        userSelect: 'none',
        ...style,
      }}
    >
      <SyntaxisSymbol glyphSize={metrics.glyph} color={resolved.symbol} />
      {showWordmark && (
        <span style={{ display: 'inline-flex', flexDirection: 'column', lineHeight: 1.05 }}>
          <span
            style={{
              fontFamily: 'var(--stx-font-display)',
              fontSize: metrics.fontSize,
              fontWeight: 600,
              letterSpacing: '-0.028em',
              color: resolved.text,
            }}
          >
            Syntaxis
          </span>
          {subtitle && (
            <span
              style={{
                fontFamily: 'var(--stx-font-data)',
                fontSize: metrics.subSize,
                fontWeight: 500,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: resolved.sub,
                marginTop: '0.15rem',
              }}
            >
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
