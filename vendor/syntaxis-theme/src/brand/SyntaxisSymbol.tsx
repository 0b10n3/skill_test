'use client';
import type { CSSProperties } from 'react';

/**
 * Símbolo / Ícone Canônico da Syntaxis — 100% INVARIANTE.
 * Geometria copiada literalmente de `brand/LOGO/symbol-master.svg`:
 * - Dois paths em simetria rotacional de 180°
 * - Módulo M ≈ 40,24u, diagonal a ±45,00°, quarto de arco raio 0,97M
 * - O glifo real (3M × 3M) ocupa 57,43% da caixa do viewBox (3,405..12,594 em 16u),
 *   sendo a margem restante a área oficial de proteção (clearspace >= 1M).
 */
export const SYNTAXIS_SYMBOL_GEOMETRY = {
  viewBox: '0 0 16 15.798396',
  outerTransform: 'matrix(0.05011035,0,0,0.05011035,0.39952,0.3814727)',
  innerTransform: 'matrix(1.5057838,0,0,1.5057838,-84.846384,407.39333)',
  upperPath:
    'm 136.36523,-230.55273 -40.171871,40.17187 40.171871,40.16992 v -41.41992 h 40.44532 a 38.921356,38.921356 0 0 0 38.92187,-38.92187 z',
  lowerPath:
    'm 177.78515,-111.28908 40.17188,-40.17186 -40.17188,-40.16992 v 41.41992 h -40.44532 a 38.921356,38.921356 0 0 0 -38.921877,38.92186 z',
  /** Fração do viewBox ocupada pelo glifo 3M × 3M (DESIGN.md §6.1) */
  glyphToBoxRatio: 0.5743,
  /** Piso mínimo digital do glifo em pixels na tela */
  minDigitalGlyphPx: 18,
} as const;

export interface SyntaxisSymbolProps {
  /**
   * Tamanho medido pelo GLIFO real (3M), conforme regra canônica do símbolo.
   * Ex.: `glyphSize={24}` renderiza uma caixa SVG de ~41.8px onde o glifo mede exatos 24px
   * já com sua área de proteção nativa preservada.
   */
  glyphSize?: number;
  /**
   * Cor do símbolo. Por padrão herda `currentColor`.
   */
  color?: string;
  /**
   * Se verdadeiro, expõe `role="img"` e `aria-label` para tecnologias assistivas.
   * Se falso (padrão quando acompanhado do wordmark), aplica `aria-hidden="true"`.
   */
  ariaLabel?: string;
  /**
   * Modo didático para o Inspetor de Marca: exibe as guias de construção 3M × 3M e clearspace.
   */
  showConstructionGuides?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function SyntaxisSymbol({
  glyphSize = 24,
  color = 'currentColor',
  ariaLabel,
  showConstructionGuides = false,
  className,
  style,
}: SyntaxisSymbolProps) {
  const boxWidth = Math.round((glyphSize / SYNTAXIS_SYMBOL_GEOMETRY.glyphToBoxRatio) * 100) / 100;
  const boxHeight = Math.round(boxWidth * (15.798396 / 16) * 100) / 100;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={SYNTAXIS_SYMBOL_GEOMETRY.viewBox}
      width={boxWidth}
      height={boxHeight}
      fill={color}
      className={className}
      style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle', ...style }}
      {...(ariaLabel
        ? { role: 'img', 'aria-label': ariaLabel }
        : { 'aria-hidden': true })}
    >
      {showConstructionGuides && (
        <g fill="none" stroke="currentColor" strokeOpacity={0.32} strokeWidth={0.12}>
          {/* Limite externo da área de proteção (clearspace ~1.12M por lado) */}
          <rect x={0.08} y={0.08} width={15.84} height={15.638} strokeDasharray="0.4 0.3" />
          {/* Caixa exata 3M × 3M do glifo dentro do viewBox */}
          <rect x={3.405} y={3.4} width={9.189} height={9.0} strokeOpacity={0.65} />
          {/* Grade modular interna 1M × 1M */}
          <line x1={6.468} y1={3.4} x2={6.468} y2={12.4} strokeDasharray="0.25 0.25" />
          <line x1={9.531} y1={3.4} x2={9.531} y2={12.4} strokeDasharray="0.25 0.25" />
          <line x1={3.405} y1={6.4} x2={12.594} y2={6.4} strokeDasharray="0.25 0.25" />
          <line x1={3.405} y1={9.4} x2={12.594} y2={9.4} strokeDasharray="0.25 0.25" />
        </g>
      )}
      <g transform={SYNTAXIS_SYMBOL_GEOMETRY.outerTransform}>
        <g transform={SYNTAXIS_SYMBOL_GEOMETRY.innerTransform}>
          <path d={SYNTAXIS_SYMBOL_GEOMETRY.upperPath} />
          <path d={SYNTAXIS_SYMBOL_GEOMETRY.lowerPath} />
        </g>
      </g>
    </svg>
  );
}
