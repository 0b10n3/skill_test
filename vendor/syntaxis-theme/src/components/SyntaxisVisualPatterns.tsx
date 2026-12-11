'use client';
import { Pause, Play } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_SEMANTIC_TINTS,
  withAlpha,
} from '../tokens/tokens';
import { buildArrangement, buildDotChart, buildSignalField } from './patternGeometry';

/* ==========================================================================
   PATTERNS DA MARCA — decisão do founder, 10/12/2026 (rodada Patterns v2):
   #04 Arranjo lidera a newsletter e o conteúdo; #02 Do sinal ao sistema lidera o
   Skill Check e os produtos de dados. Regras: um pattern por bloco, nunca atrás de
   texto, nunca em Lime, nunca por cima de imagem (DESIGN §5.1 e §6).
   Acento por superfície: Forest no claro, Grove no escuro; o resto em neutro.
   ========================================================================== */
export type SyntaxisPatternSurfaceTone = 'ink' | 'deepForest' | 'chalk';

export const SYNTAXIS_PATTERN_TONES: Record<
  SyntaxisPatternSurfaceTone,
  { bg: string; border: string; accent: string; muted: string }
> = {
  chalk: {
    bg: SYNTAXIS_PALETTE.neutral.chalk,
    border: SYNTAXIS_PALETTE.neutral.mist,
    accent: SYNTAXIS_PALETTE.forest[500],
    muted: SYNTAXIS_INK_SCALE[300],
  },
  deepForest: {
    bg: SYNTAXIS_PALETTE.neutral.deepForest,
    border: `color-mix(in oklab, ${SYNTAXIS_PALETTE.grove[100]} 18%, transparent)`,
    accent: SYNTAXIS_PALETTE.grove[300],
    muted: SYNTAXIS_PALETTE.grove[700],
  },
  ink: {
    bg: SYNTAXIS_PALETTE.neutral.ink,
    border: SYNTAXIS_INK_SCALE[700],
    accent: SYNTAXIS_PALETTE.grove[300],
    muted: SYNTAXIS_INK_SCALE[400],
  },
};

/** Cor de cada marca: só os dois tokens do tom (neutro e acento) — a passagem do solto ao
 *  organizado fica na opacidade. Cor interpolada sairia da paleta (`check-palette`). */
function tone(muted: string, accent: string, heat: number) {
  return heat < 0.5 ? muted : accent;
}

/* ==========================================================================
   CAMADAS SVG — o desenho de cada pattern num quadro width × height. Usadas
   pelos componentes abaixo e, dentro do próprio SVG, pelas peças sociais.
   ========================================================================== */
export interface SyntaxisPatternLayerProps {
  width: number;
  height: number;
  accent: string;
  muted: string;
  seed?: number;
  /** Lado organizado à esquerda. */
  flip?: boolean;
}

/** #04 Arranjo: barras soltas e giradas que se assentam em linhas justificadas. */
export function SyntaxisArranjoLayer({
  width,
  height,
  accent,
  muted,
  seed,
  flip,
  from,
  to,
  floor,
}: SyntaxisPatternLayerProps & { from?: number; to?: number; floor?: number }) {
  const bars = useMemo(
    () => buildArrangement(width, height, { seed, flip, from, to, floor }),
    [width, height, seed, flip, from, to, floor],
  );
  return (
    <g data-layer="arranjo">
      {bars.map((w, k) => (
        <rect
          key={k}
          x={w.x}
          y={w.y}
          width={w.len}
          height={8}
          rx={4}
          fill={tone(muted, accent, w.heat)}
          fillOpacity={0.3 + 0.7 * w.heat}
          transform={w.angle ? `rotate(${w.angle} ${w.x + w.len / 2} ${w.y + 4})` : undefined}
        />
      ))}
    </g>
  );
}

/**
 * #02 Do sinal ao sistema: pontos esparsos e soltos que viram grade. Com `bands` (uma nota
 * 0–1 por faixa) ou `series` (forma de um gráfico, 0–1) vira imagem de dado.
 */
export function SyntaxisSinalLayer({
  width,
  height,
  accent,
  muted,
  seed,
  flip,
  cell,
  bands,
  series,
}: SyntaxisPatternLayerProps & { cell?: number; bands?: number[]; series?: number[] }) {
  const dots = useMemo(
    () =>
      series
        ? buildDotChart(width, height, series, { cell, seed })
        : buildSignalField(width, height, { cell, seed, flip, bands }),
    [width, height, cell, seed, flip, bands, series],
  );
  return (
    <g data-layer="sinal">
      {dots.map((d, k) => (
        <circle
          key={k}
          cx={d.x}
          cy={d.y}
          r={d.r}
          fill={tone(muted, accent, d.heat)}
          fillOpacity={0.35 + 0.65 * d.heat}
        />
      ))}
    </g>
  );
}

/* ==========================================================================
   COMPONENTES — o quadro mede o próprio contêiner (ResizeObserver) e desenha no
   tamanho real: densidade igual do card ao hero, nada esticado.
   ========================================================================== */
const FALLBACK_BOX = { w: 520, h: 210 };

function useBoxSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState(FALLBACK_BOX);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      const h = Math.round(entry.contentRect.height);
      if (w > 0 && h > 0) setBox((b) => (b.w === w && b.h === h ? b : { w, h }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, box] as const;
}

export interface SyntaxisPatternProps {
  /**
   * `showcase`: bloco próprio, com fundo e moldura da superfície.
   * `edge`: faixa na borda do bloco que o contém. O bloco leva a classe `stx-pattern-host`
   * (global.css): o conteúdo fica limitado a 58% da largura e a faixa ocupa os 42% da borda;
   * abaixo de 560 px de largura a faixa some. O conteúdo nunca fica sobre o pattern.
   */
  mode?: 'showcase' | 'edge';
  /** Em `edge`: a borda ocupada — `end` (direita, 42% da largura) ou `bottom` (base, 38% da altura). */
  edge?: 'end' | 'bottom';
  surfaceTone?: SyntaxisPatternSurfaceTone;
  /** Altura do bloco em `showcase`. */
  heightPx?: number;
  seed?: number;
  /** Imagem de dado: texto alternativo com os números. Sem ele, o pattern é decorativo. */
  label?: string;
  style?: CSSProperties;
}

function PatternBox({
  name,
  mode = 'showcase',
  edge = 'end',
  surfaceTone = 'ink',
  heightPx = 184,
  label,
  style,
  draw,
}: Omit<SyntaxisPatternProps, 'seed'> & {
  name: 'arranjo' | 'sinal';
  draw: (w: number, h: number, accent: string, muted: string) => ReactNode;
}) {
  const [ref, { w, h }] = useBoxSize();
  const tone = SYNTAXIS_PATTERN_TONES[surfaceTone];
  const frame: CSSProperties =
    mode === 'edge'
      ? {
          position: 'absolute',
          pointerEvents: 'none',
          overflow: 'clip',
          ...(edge === 'end'
            ? { insetBlock: 0, insetInlineEnd: 0, inlineSize: '42%' }
            : { insetInline: 0, insetBlockEnd: 0, blockSize: '38%' }),
        }
      : {
          position: 'relative',
          borderRadius: 'var(--stx-radius-xl)',
          overflow: 'clip',
          backgroundColor: tone.bg,
          border: `1px solid ${tone.border}`,
          blockSize: `${heightPx}px`,
        };
  return (
    <div
      ref={ref}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={mode === 'edge' ? 'stx-pattern-edge' : undefined}
      data-pattern={name}
      data-pattern-mode={mode}
      data-pattern-edge={mode === 'edge' ? edge : undefined}
      style={{ ...frame, ...style }}
    >
      <svg
        viewBox={`0 0 ${w} ${h}`}
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
        style={{ display: 'block', pointerEvents: 'none', opacity: mode === 'edge' ? 0.75 : 1 }}
      >
        {draw(w, h, tone.accent, tone.muted)}
      </svg>
    </div>
  );
}

/* ==========================================================================
   #04 — SYNTAXIS PATTERN ARRANJO · lidera newsletter, conteúdo, cursos, peças sociais.
   ========================================================================== */
export function SyntaxisPatternArranjo({
  seed,
  ...props
}: SyntaxisPatternProps) {
  return (
    <PatternBox
      name="arranjo"
      {...props}
      draw={(w, h, accent, muted) => (
        <SyntaxisArranjoLayer width={w} height={h} accent={accent} muted={muted} seed={seed} />
      )}
    />
  );
}

/* ==========================================================================
   #02 — SYNTAXIS PATTERN SINAL (Do sinal ao sistema) · lidera Skill Check, dashboards,
   área de membros, admin. `bands` e `series` fazem dele imagem de dado (resultado, capa).
   ========================================================================== */
export function SyntaxisPatternSinal({
  seed,
  bands,
  series,
  cell,
  ...props
}: SyntaxisPatternProps & { bands?: number[]; series?: number[]; cell?: number }) {
  return (
    <PatternBox
      name="sinal"
      {...props}
      draw={(w, h, accent, muted) => (
        <SyntaxisSinalLayer
          width={w}
          height={h}
          accent={accent}
          muted={muted}
          seed={seed}
          cell={cell}
          bands={bands}
          series={series}
        />
      )}
    />
  );
}

export type SyntaxisBrandPatternKind = 'arranjo' | 'sinal';

/** SVG autônomo de referência (brand/PATTERNS/): o pattern sobre a superfície, no tamanho dado. */
export function SyntaxisPatternSvg({
  kind,
  surfaceTone = 'ink',
  width,
  height,
}: {
  kind: SyntaxisBrandPatternKind;
  surfaceTone?: SyntaxisPatternSurfaceTone;
  width: number;
  height: number;
}) {
  const tone = SYNTAXIS_PATTERN_TONES[surfaceTone];
  const Layer = kind === 'arranjo' ? SyntaxisArranjoLayer : SyntaxisSinalLayer;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      role="img"
      aria-label={`Pattern ${kind} sobre ${surfaceTone}`}
    >
      <rect width={width} height={height} fill={tone.bg} />
      <Layer width={width} height={height} accent={tone.accent} muted={tone.muted} />
    </svg>
  );
}

/* ==========================================================================
   6. SYNTAXIS TICKER MARQUEE (ref04 & ref05 — Pausa WCAG 2.2.2 + Motion Guide)
   - Nota (Modern Web Guidance: motion): quando o rótulo do botão alterna entre
     "Pausar..." e "Retomar...", NÃO adicionamos aria-pressed para evitar que
     leitores de tela anunciem um botão "Retomar pressionado".
   ========================================================================== */
export interface SyntaxisTickerItem {
  id: string;
  symbol: string;
  value: string;
  delta?: string;
  positive?: boolean;
}

export interface SyntaxisTickerMarqueeProps {
  items: readonly SyntaxisTickerItem[];
  tone?: 'ink' | 'lime' | 'deepForest';
  durationSeconds?: number;
  ariaLabel?: string;
  style?: CSSProperties;
}

export function SyntaxisTickerMarquee({
  items,
  tone = 'ink',
  durationSeconds = 32,
  ariaLabel = 'Faixa de indicadores financeiros de referência',
  style,
}: SyntaxisTickerMarqueeProps) {
  const [paused, setPaused] = useState<boolean>(false);

  const colors = (() => {
    if (tone === 'lime') {
      return {
        bg: SYNTAXIS_PALETTE.lime[500],
        fg: SYNTAXIS_PALETTE.neutral.ink,
        muted: SYNTAXIS_PALETTE.forest[900],
        deltaPos: SYNTAXIS_PALETTE.forest[900],
        deltaNeg: SYNTAXIS_PALETTE.semantic.errorText,
        border: withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.16),
        btnBg: withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.1),
      };
    }
    if (tone === 'deepForest') {
      return {
        bg: SYNTAXIS_PALETTE.neutral.deepForest,
        fg: SYNTAXIS_PALETTE.neutral.chalk,
        muted: SYNTAXIS_PALETTE.grove[100],
        deltaPos: SYNTAXIS_PALETTE.lime[300],
        deltaNeg: SYNTAXIS_SEMANTIC_TINTS.error.darkFg,
        border: withAlpha(SYNTAXIS_PALETTE.grove[100], 0.2),
        btnBg: withAlpha(SYNTAXIS_PALETTE.neutral.white, 0.1),
      };
    }
    return {
      bg: SYNTAXIS_PALETTE.neutral.ink,
      fg: SYNTAXIS_PALETTE.neutral.chalk,
      muted: SYNTAXIS_INK_SCALE[300],
      deltaPos: SYNTAXIS_PALETTE.lime[300],
      deltaNeg: SYNTAXIS_SEMANTIC_TINTS.error.darkFg,
      border: SYNTAXIS_INK_SCALE[700],
      btnBg: SYNTAXIS_INK_SCALE[800],
    };
  })();

  const renderSequence = (isDuplicate: boolean) => (
    <ul
      aria-hidden={isDuplicate ? 'true' : undefined}
      className={isDuplicate ? 'stx-marquee-duplicate' : undefined}
      style={{
        listStyle: 'none',
        margin: 0,
        padding: 0,
        display: 'flex',
        alignItems: 'center',
        gap: '1.5rem',
        paddingInlineEnd: '1.5rem',
      }}
    >
      {items.map((item) => (
        <li
          key={`${isDuplicate ? 'dup' : 'src'}-${item.id}`}
          className="stx-tabular"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            whiteSpace: 'nowrap',
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.77rem',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: '5px',
              height: '5px',
              borderRadius: '1px',
              transform: 'rotate(45deg)',
              backgroundColor: colors.deltaPos,
              flexShrink: 0,
            }}
          />
          <strong style={{ fontWeight: 700, color: colors.fg }}>{item.symbol}</strong>
          <span style={{ color: colors.muted, fontWeight: 500 }}>{item.value}</span>
          {item.delta && (
            <span
              style={{
                fontWeight: 600,
                color: item.positive === false ? colors.deltaNeg : colors.deltaPos,
              }}
            >
              {item.delta}
            </span>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <section
      aria-label={ariaLabel}
      data-pattern="ticker-marquee"
      data-paused={paused ? 'true' : 'false'}
      className={`stx-marquee${tone !== 'lime' ? ' stx-surface-dark' : ''}`}
      style={
        {
          '--stx-marquee-duration': `${durationSeconds}s`,
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.55rem 0.75rem 0.55rem 1rem',
          borderRadius: 'var(--stx-radius-pill)',
          backgroundColor: colors.bg,
          color: colors.fg,
          border: `1px solid ${colors.border}`,
          ...style,
        } as CSSProperties
      }
    >
      <div className="stx-marquee-viewport">
        <div className="stx-marquee-track">
          {renderSequence(false)}
          {renderSequence(true)}
        </div>
      </div>

      {/* Botão explícito de Pausa / Retomada sem aria-pressed (Modern Web Guidance: motion) */}
      <button
        type="button"
        aria-label={paused ? 'Retomar faixa de indicadores' : 'Pausar faixa de indicadores'}
        onClick={() => setPaused((p) => !p)}
        style={{
          width: '32px',
          height: '32px',
          borderRadius: 'var(--stx-radius-pill)',
          border: `1px solid ${colors.border}`,
          backgroundColor: colors.btnBg,
          color: colors.fg,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          flexShrink: 0,
        }}
      >
        {paused ? (
          <Play size={14} aria-hidden="true" style={{ display: 'block' }} />
        ) : (
          <Pause size={14} aria-hidden="true" style={{ display: 'block' }} />
        )}
      </button>
    </section>
  );
}
