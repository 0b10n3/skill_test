'use client';
import { Pause, Play } from 'lucide-react';
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_SEMANTIC_TINTS,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import {
  ECHO_GAP_M,
  PATTERN_LOOP_S,
  buildConstellation,
  buildFrontier,
  constellationDrift,
  placeGlyph,
  polygonD,
  type FrontierOptions,
} from './patternGeometry';

const round2 = (n: number) => Math.round(n * 100) / 100;

/* ==========================================================================
   Superfícies dos patterns #01–#03 — um matiz por superfície, sem Lime.
   Lime é o acento de ação da peça (o CTA); num padrão de fundo ele vira cor
   ambiente e disputa com o CTA no mesmo bloco (DESIGN.md v4.1 §4.1).
   ========================================================================== */
export type SyntaxisPatternSurfaceTone = 'ink' | 'deepForest' | 'chalk';

export const SYNTAXIS_PATTERN_TONES: Record<
  SyntaxisPatternSurfaceTone,
  { bg: string; border: string; line: string }
> = {
  chalk: {
    bg: SYNTAXIS_PALETTE.neutral.chalk,
    border: SYNTAXIS_PALETTE.neutral.mist,
    line: SYNTAXIS_PALETTE.forest[500],
  },
  deepForest: {
    bg: SYNTAXIS_PALETTE.neutral.deepForest,
    border: `color-mix(in oklab, ${SYNTAXIS_PALETTE.grove[100]} 18%, transparent)`,
    line: SYNTAXIS_PALETTE.grove[300],
  },
  ink: {
    bg: SYNTAXIS_PALETTE.neutral.ink,
    border: SYNTAXIS_INK_SCALE[700],
    line: SYNTAXIS_PALETTE.neutral.chalk,
  },
};

const svgId = (raw: string) => raw.replace(/[^a-zA-Z0-9_-]/g, '');

/* ==========================================================================
   CAMADAS SVG — o desenho de cada pattern num quadro width × height.
   Usadas pelos componentes abaixo e, dentro do próprio SVG, pelas peças
   sociais (SyntaxisSocialTemplates): um só desenho para tela e exportação.
   Movimento: CSS em `global.css` (§7.6), desligado por prefers-reduced-motion.
   ========================================================================== */
export interface SyntaxisPatternLayerProps {
  width: number;
  height: number;
  color: string;
  animated?: boolean;
  seed?: number;
}

/** #01 Fronteira de dados. As colunas que descem são recortes (máscara), então funciona sobre qualquer fundo. */
export function SyntaxisFrontierLayer({
  width,
  height,
  color,
  animated = false,
  seed,
  baseline,
  reach,
  depth,
}: SyntaxisPatternLayerProps & Pick<FrontierOptions, 'baseline' | 'reach' | 'depth'>) {
  const id = svgId(useId());
  const f = useMemo(
    () => buildFrontier({ width, height, seed, baseline, reach, depth }),
    [width, height, seed, baseline, reach, depth],
  );
  const col = (c: (typeof f.columns)[number], stroke: string) => (
    <line
      key={c.x}
      className={animated ? 'stx-frontier-col' : undefined}
      x1={c.x}
      x2={c.x}
      y1={c.up ? c.y1 + 1 : c.y1}
      y2={c.y2}
      stroke={stroke}
      style={
        animated
          ? {
              transformOrigin: `${c.x}px ${c.y1}px`,
              animationDelay: `${-c.phase * PATTERN_LOOP_S}s`,
            }
          : undefined
      }
    />
  );
  return (
    <g data-stx-pattern="fronteira" strokeWidth={f.stroke}>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={height}>
          <rect width={width} height={height} fill="white" />
          {f.columns.filter((c) => !c.up).map((c) => col(c, 'black'))}
        </mask>
      </defs>
      <rect
        y={f.baseline}
        width={width}
        height={height - f.baseline}
        fill={color}
        mask={`url(#${id})`}
      />
      {f.columns.filter((c) => c.up).map((c) => col(c, color))}
    </g>
  );
}

/** #02 Constelação viva. Cada camada deriva inteira; as ligações aparecem e somem. */
export function SyntaxisConstellationLayer({
  width,
  height,
  color,
  animated = false,
  seed,
}: SyntaxisPatternLayerProps) {
  const { nodes, edges, scale } = useMemo(
    () => buildConstellation({ width, height, seed }),
    [width, height, seed],
  );
  return (
    <g data-stx-pattern="constelacao">
      {([0, 1] as const).map((layer) => {
        const [dx, dy] = constellationDrift(PATTERN_LOOP_S / 2, layer, scale);
        return (
          <g
            key={layer}
            className={animated ? 'stx-star-layer' : undefined}
            style={
              animated
                ? ({ '--stx-dx': `${dx}px`, '--stx-dy': `${dy}px` } as CSSProperties)
                : undefined
            }
          >
            {edges
              .filter((e) => e.layer === layer)
              .map((e, i) => (
                <line
                  key={i}
                  className={animated ? 'stx-star-edge' : undefined}
                  x1={e.x1}
                  y1={e.y1}
                  x2={e.x2}
                  y2={e.y2}
                  stroke={color}
                  strokeOpacity={e.opacity}
                  strokeWidth={e.width}
                  style={animated ? { animationDelay: `${-e.phase * PATTERN_LOOP_S}s` } : undefined}
                />
              ))}
            {nodes
              .filter((n) => n.layer === layer)
              .map((n, i) => (
                <rect
                  key={i}
                  x={n.x - n.size / 2}
                  y={n.y - n.size / 2}
                  width={n.size}
                  height={n.size}
                  fill={color}
                  fillOpacity={round2(0.3 + 0.7 * n.z)}
                />
              ))}
          </g>
        );
      })}
    </g>
  );
}

/**
 * #03 Eco do S. Linhas à mesma distância do contorno do símbolo, feitas com
 * traços empilhados numa máscara (faixa = traço largo branco − traço estreito
 * preto). Junta chanfrada: os cantos viram diagonais de 45° e os vértices
 * côncavos não projetam pontas através do glifo.
 */
export function SyntaxisSymbolEchoLayer({
  width,
  height,
  color,
  cx = width / 2,
  cy = height / 2,
  unit = Math.min(width, height) * 0.11,
  showGlyph = true,
  glyphColor = color,
}: Omit<SyntaxisPatternLayerProps, 'animated' | 'seed'> & {
  cx?: number;
  cy?: number;
  /** Módulo M do glifo em px (o glifo mede 3M). */
  unit?: number;
  showGlyph?: boolean;
  glyphColor?: string;
}) {
  const id = svgId(useId());
  const { pieces, counter } = placeGlyph(unit, cx, cy);
  const ds = pieces.map(polygonD);
  // Piso de 7 px: abaixo disso o eco vira moiré em quadros baixos.
  const gap = Math.max(unit * ECHO_GAP_M, 7);
  const lw = Math.max(1, gap * 0.1);
  const maxD = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy));
  const rings: number[] = [];
  for (let k = Math.ceil(maxD / gap); k >= 1; k--) rings.push(round2(k * gap));
  return (
    <g data-stx-pattern="eco-do-s">
      <defs>
        <radialGradient id={`${id}g`} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={maxD}>
          <stop offset="0" stopColor={color} stopOpacity={0.6} />
          <stop offset="1" stopColor={color} stopOpacity={0.08} />
        </radialGradient>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={height}>
          <rect width={width} height={height} fill="black" />
          {rings.map((d) => (
            <g key={d} fill="none" strokeLinejoin="bevel">
              {ds.map((p) => (
                <path key={`w${p}`} d={p} stroke="white" strokeWidth={2 * d + lw} />
              ))}
              {ds.map((p) => (
                <path key={`b${p}`} d={p} stroke="black" strokeWidth={2 * d - lw} />
              ))}
            </g>
          ))}
          {[...ds, polygonD(counter)].map((p) => (
            <path key={`f${p}`} d={p} fill="black" />
          ))}
        </mask>
      </defs>
      <rect width={width} height={height} fill={`url(#${id}g)`} mask={`url(#${id}m)`} />
      {showGlyph && ds.map((p) => <path key={p} d={p} fill={glyphColor} />)}
    </g>
  );
}

/* ==========================================================================
   COMPONENTES — o quadro mede o próprio contêiner (ResizeObserver) e desenha
   no tamanho real: nada de viewBox fixo esticado, densidade igual em todo lugar.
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
  /** `overlay`: atrás de texto, preenche o pai (position: relative) · `showcase`: bloco próprio. */
  mode?: 'overlay' | 'showcase';
  surfaceTone?: SyntaxisPatternSurfaceTone;
  animated?: boolean;
  /** Altura do bloco em `showcase`. */
  heightPx?: number;
  style?: CSSProperties;
}

function PatternBox({
  name,
  priority,
  mode,
  surfaceTone,
  animated,
  heightPx,
  overlayOpacity,
  style,
  draw,
}: Required<Omit<SyntaxisPatternProps, 'style'>> & {
  name: string;
  priority: 'primary' | 'secondary' | 'signature';
  overlayOpacity: number;
  style?: CSSProperties;
  draw: (w: number, h: number, color: string) => ReactNode;
}) {
  const [ref, { w, h }] = useBoxSize();
  const tone = SYNTAXIS_PATTERN_TONES[surfaceTone];
  const frame: CSSProperties =
    mode === 'overlay'
      ? {
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          overflow: 'clip',
          borderRadius: 'inherit',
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
      aria-hidden="true"
      data-pattern={name}
      data-pattern-priority={priority}
      data-pattern-animated={animated ? 'true' : 'false'}
      style={{ ...frame, ...style }}
    >
      <svg
        viewBox={`0 0 ${w} ${h}`}
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
        style={{
          display: 'block',
          pointerEvents: 'none',
          opacity: mode === 'overlay' ? overlayOpacity : 1,
        }}
      >
        {draw(w, h, tone.line)}
      </svg>
    </div>
  );
}

/* ==========================================================================
   #01 — SYNTAXIS PATTERN FRONTIER (Fronteira de dados) · PRIMÁRIO
   Peças de marketing e conteúdo: social, banners, newsletter, hero de landing,
   capas de curso, dashboards. Texto fica ACIMA da linha de base; em overlay a
   massa fica na faixa de respiro inferior (86%) e só as colunas sobem, a 16%.
   ========================================================================== */
export function SyntaxisPatternFrontier({
  mode = 'showcase',
  surfaceTone = 'ink',
  animated = false,
  heightPx = 184,
  baseline,
  seed,
  style,
}: SyntaxisPatternProps & { baseline?: number; seed?: number }) {
  return (
    <PatternBox
      name="fronteira"
      priority="primary"
      mode={mode}
      surfaceTone={surfaceTone}
      animated={animated}
      heightPx={heightPx}
      overlayOpacity={0.16}
      style={style}
      draw={(w, h, color) => (
        <SyntaxisFrontierLayer
          width={w}
          height={h}
          color={color}
          animated={animated}
          seed={seed}
          {...(mode === 'overlay'
            ? { baseline: baseline ?? 0.86, reach: 0.32, depth: 0.12 }
            : { baseline: baseline ?? 0.58 })}
        />
      )}
    />
  );
}

/* ==========================================================================
   #02 — SYNTAXIS PATTERN CONSTELLATION (Constelação viva) · SECUNDÁRIO
   Produto e aprendizagem — conexões: Skill Check, trilhas, área de membros,
   comunidade, cards de trilha. Nunca na mesma tela que o #01 em destaque.
   ========================================================================== */
export function SyntaxisPatternConstellation({
  mode = 'showcase',
  surfaceTone = 'ink',
  animated = false,
  heightPx = 184,
  seed,
  style,
}: SyntaxisPatternProps & { seed?: number }) {
  return (
    <PatternBox
      name="constelacao"
      priority="secondary"
      mode={mode}
      surfaceTone={surfaceTone}
      animated={animated}
      heightPx={heightPx}
      overlayOpacity={0.5}
      style={style}
      draw={(w, h, color) => (
        <SyntaxisConstellationLayer
          width={w}
          height={h}
          color={color}
          animated={animated}
          seed={seed}
        />
      )}
    />
  );
}

/* ==========================================================================
   #03 — SYNTAXIS PATTERN SYMBOL ECHO (Eco do S) · ASSINATURA
   Momentos de marca: certificado, capa de documento, avatar, abertura e
   encerramento de vídeo, estados vazios. No máximo um por tela; o glifo é o
   logo — não pôr texto sobre ele. Estático.
   ========================================================================== */
export function SyntaxisPatternSymbolEcho({
  mode = 'showcase',
  surfaceTone = 'ink',
  heightPx = 184,
  anchor = 'center',
  showGlyph = true,
  style,
}: Omit<SyntaxisPatternProps, 'animated'> & {
  /** `end`: glifo no terço final (direita no quadro largo, base no alto), libera o início para texto. */
  anchor?: 'center' | 'end';
  showGlyph?: boolean;
}) {
  return (
    <PatternBox
      name="eco-do-s"
      priority="signature"
      mode={mode}
      surfaceTone={surfaceTone}
      animated={false}
      heightPx={heightPx}
      overlayOpacity={0.4}
      style={style}
      draw={(w, h, color) => (
        <SyntaxisSymbolEchoLayer
          width={w}
          height={h}
          color={color}
          showGlyph={showGlyph}
          unit={Math.min(w, h) * 0.15}
          cx={anchor === 'end' && w >= h ? w * 0.78 : w / 2}
          cy={anchor === 'end' && h > w ? h * 0.74 : h / 2}
        />
      )}
    />
  );
}

export type SyntaxisBrandPatternKind = 'fronteira' | 'constelacao' | 'eco-do-s';

/**
 * Um pattern da marca como SVG autônomo (fundo + desenho), no tamanho pedido.
 * É a fonte dos arquivos de referência de `brand/PATTERNS/` (`npm run export:patterns`)
 * e de capas fora da web (LaTeX, Canva). Parâmetros de vitrine, estático.
 */
export function SyntaxisPatternSvg({
  kind,
  surfaceTone = 'ink',
  width,
  height,
  usage = 'showcase',
}: {
  kind: SyntaxisBrandPatternKind;
  surfaceTone?: SyntaxisPatternSurfaceTone;
  width: number;
  height: number;
  /** `social`: parâmetros e opacidade de peça social (fundo de story, capa) — `DESIGN.md` §6.5. */
  usage?: 'showcase' | 'social';
}) {
  const tone = SYNTAXIS_PATTERN_TONES[surfaceTone];
  const social = usage === 'social';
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
      <g opacity={social ? (kind === 'fronteira' ? 0.3 : kind === 'eco-do-s' ? 0.7 : 0.75) : 1}>
        {kind === 'fronteira' && (
          <SyntaxisFrontierLayer
            width={width}
            height={height}
            color={tone.line}
            {...(social ? { baseline: 0.96, reach: 0.36, depth: 0.04 } : {})}
          />
        )}
        {kind === 'constelacao' && (
          <SyntaxisConstellationLayer width={width} height={height} color={tone.line} />
        )}
        {kind === 'eco-do-s' && (
          <SyntaxisSymbolEchoLayer
            width={width}
            height={height}
            color={tone.line}
            unit={Math.min(width, height) * 0.15}
            cx={width / 2}
            cy={height / 2}
          />
        )}
      </g>
    </svg>
  );
}

/* ==========================================================================
   03 — SYNTAXIS PATTERN VECTOR FIELD (Campo Vetorial Harmônico / Slope Field)
   - Grade espaçada de micro-agulhas de inclinação diferencial (9px, traço 0.95px)
   ========================================================================== */
export interface SyntaxisPatternVectorFieldProps {
  surfaceTone?: SyntaxisPatternSurfaceTone;
  animated?: boolean;
  heightPx?: number;
  style?: CSSProperties;
}

export function SyntaxisPatternVectorField({
  surfaceTone = 'deepForest',
  animated = false,
  heightPx = 184,
  style,
}: SyntaxisPatternVectorFieldProps) {
  const vectors = useMemo(() => {
    const cols = 15;
    const rows = 6;
    const padX = 34;
    const padY = 28;
    const stepX = (520 - padX * 2) / (cols - 1);
    const stepY = (210 - padY * 2) / (rows - 1);
    const halfLen = 5.4;

    const list: Array<{
      key: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      cx: number;
      cy: number;
      streamScore: number;
    }> = [];

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const cx = padX + c * stepX;
        const cy = padY + r * stepY;
        const angle = 0.58 * Math.sin(c * 0.42) - 0.48 * Math.cos(r * 0.65);
        const dx = Math.cos(angle) * halfLen;
        const dy = Math.sin(angle) * halfLen;
        // Destaca suavemente a linha de corrente central
        const distFromStream = Math.abs(r - (2.5 + Math.sin(c * 0.42) * 1.35));
        const streamScore = Math.max(0, 1 - distFromStream / 1.8);

        list.push({
          key: `${r}-${c}`,
          x1: round2(cx - dx),
          y1: round2(cy - dy),
          x2: round2(cx + dx),
          y2: round2(cy + dy),
          cx: round2(cx),
          cy: round2(cy),
          streamScore: round2(streamScore),
        });
      }
    }
    return list;
  }, []);

  const palette = (() => {
    if (surfaceTone === 'chalk') {
      return {
        bg: SYNTAXIS_PALETTE.neutral.chalk,
        border: SYNTAXIS_PALETTE.neutral.mist,
        base: SYNTAXIS_PALETTE.neutral.slate,
        mid: SYNTAXIS_PALETTE.grove[500],
        peak: SYNTAXIS_PALETTE.forest[700],
      };
    }
    if (surfaceTone === 'ink') {
      return {
        bg: SYNTAXIS_PALETTE.neutral.ink,
        border: SYNTAXIS_INK_SCALE[700],
        base: SYNTAXIS_PALETTE.neutral.chalk,
        mid: SYNTAXIS_PALETTE.grove[300],
        peak: SYNTAXIS_PALETTE.grove[100],
      };
    }
    return {
      bg: SYNTAXIS_PALETTE.neutral.deepForest,
      border: withAlpha(SYNTAXIS_PALETTE.grove[100], 0.18),
      base: SYNTAXIS_PALETTE.grove[100],
      mid: SYNTAXIS_PALETTE.grove[300],
      peak: SYNTAXIS_PALETTE.neutral.chalk,
    };
  })();

  return (
    <div
      aria-hidden="true"
      data-pattern="vector-field"
      data-pattern-animated={animated ? 'true' : 'false'}
      style={{
        borderRadius: 'var(--stx-radius-xl)',
        overflow: 'clip',
        backgroundColor: palette.bg,
        border: `1px solid ${palette.border}`,
        blockSize: `${heightPx}px`,
        ...style,
      }}
    >
      <svg
        viewBox="0 0 520 210"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
        style={{ display: 'block', pointerEvents: 'none' }}
      >
        {vectors.map((v) => {
          const isPeak = v.streamScore > 0.68;
          const isMid = v.streamScore > 0.32;
          const stroke = isPeak ? palette.peak : isMid ? palette.mid : palette.base;
          const opacity = isPeak ? 0.82 : isMid ? 0.45 : 0.18;

          return (
            <g key={v.key} className="stx-pattern-vector-group">
              <line
                x1={v.x1}
                y1={v.y1}
                x2={v.x2}
                y2={v.y2}
                stroke={stroke}
                strokeWidth={isPeak ? '1.3' : '0.95'}
                strokeLinecap="round"
                opacity={opacity}
              />
              {isPeak && <circle cx={v.x2} cy={v.y2} r="1.35" fill={palette.peak} opacity="0.88" />}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ==========================================================================
   04 — SYNTAXIS PATTERN RADIAL PRECISION (Arcos Concêntricos & Escala Horológica)
   - Honra o quarto de arco canônico em estética minimalista de precisão quant
   ========================================================================== */
export interface SyntaxisPatternRadialPrecisionProps {
  surfaceTone?: SyntaxisPatternSurfaceTone;
  animated?: boolean;
  heightPx?: number;
  style?: CSSProperties;
}

export function SyntaxisPatternRadialPrecision({
  surfaceTone = 'ink',
  animated = false,
  heightPx = 184,
  style,
}: SyntaxisPatternRadialPrecisionProps) {
  const CX = 260;
  const CY = 186;
  const RADII = [64, 104, 144, 184] as const;

  const ticks = useMemo(() => {
    const out: Array<{
      deg: number;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      major: boolean;
    }> = [];
    const rOuter = 144;
    for (let deg = -168; deg <= -12; deg += 6) {
      const rad = (deg * Math.PI) / 180;
      const major = deg % 30 === 0;
      const len = major ? 8 : 3.8;
      out.push({
        deg,
        x1: round2(CX + Math.cos(rad) * (rOuter - len)),
        y1: round2(CY + Math.sin(rad) * (rOuter - len)),
        x2: round2(CX + Math.cos(rad) * rOuter),
        y2: round2(CY + Math.sin(rad) * rOuter),
        major,
      });
    }
    return out;
  }, []);

  const palette = (() => {
    if (surfaceTone === 'chalk') {
      return {
        bg: SYNTAXIS_PALETTE.neutral.chalk,
        border: SYNTAXIS_PALETTE.neutral.mist,
        ring: SYNTAXIS_PALETTE.neutral.slate,
        accent: SYNTAXIS_PALETTE.forest[500],
      };
    }
    if (surfaceTone === 'deepForest') {
      return {
        bg: SYNTAXIS_PALETTE.neutral.deepForest,
        border: withAlpha(SYNTAXIS_PALETTE.grove[100], 0.18),
        ring: SYNTAXIS_PALETTE.grove[300],
        accent: SYNTAXIS_PALETTE.neutral.chalk,
      };
    }
    return {
      bg: SYNTAXIS_PALETTE.neutral.ink,
      border: SYNTAXIS_INK_SCALE[700],
      ring: SYNTAXIS_PALETTE.neutral.chalk,
      accent: SYNTAXIS_PALETTE.grove[300],
    };
  })();

  // Vetor azimutal a -54°
  const azRad = (-54 * Math.PI) / 180;
  const azX = round2(CX + Math.cos(azRad) * 144);
  const azY = round2(CY + Math.sin(azRad) * 144);

  return (
    <div
      aria-hidden="true"
      data-pattern="radial-precision"
      data-pattern-animated={animated ? 'true' : 'false'}
      style={{
        borderRadius: 'var(--stx-radius-xl)',
        overflow: 'clip',
        backgroundColor: palette.bg,
        border: `1px solid ${palette.border}`,
        blockSize: `${heightPx}px`,
        ...style,
      }}
    >
      <svg
        viewBox="0 0 520 210"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
        style={{ display: 'block', pointerEvents: 'none' }}
      >
        {RADII.map((radius, idx) => (
          <circle
            key={radius}
            cx={CX}
            cy={CY}
            r={radius}
            fill="none"
            stroke={palette.ring}
            strokeWidth="0.8"
            strokeDasharray={idx === 2 ? undefined : '2 4'}
            opacity={idx === 2 ? 0.28 : 0.14}
          />
        ))}

        {ticks.map((t) => (
          <line
            key={t.deg}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.major ? palette.accent : palette.ring}
            strokeWidth={t.major ? '1.15' : '0.75'}
            opacity={t.major ? 0.65 : 0.24}
          />
        ))}

        <g className="stx-pattern-radial-rotor">
          {/* Arco setorial ativo de 36° (-90° a -54°) */}
          <path
            d={`M ${CX},${CY - 104} A 104,104 0 0 1 ${round2(CX + Math.cos(azRad) * 104)},${round2(CY + Math.sin(azRad) * 104)}`}
            fill="none"
            stroke={palette.accent}
            strokeWidth="1.75"
            opacity="0.85"
          />
          <line
            x1={CX}
            y1={CY}
            x2={azX}
            y2={azY}
            stroke={palette.accent}
            strokeWidth="1.1"
            opacity="0.72"
          />
          <circle cx={azX} cy={azY} r="3.4" fill={palette.accent} />
        </g>

        <circle cx={CX} cy={CY} r="4" fill={palette.bg} stroke={palette.accent} strokeWidth="1.5" />
      </svg>
    </div>
  );
}

/* ==========================================================================
   05 — SYNTAXIS PATTERN RETÍCULA FINA (Textura de Respiro 1px / 14px)
   ========================================================================== */
export type SyntaxisReticulaSlot = 'header' | 'margin-left' | 'margin-right' | 'showcase';

export interface SyntaxisPatternReticulaProps {
  slot?: SyntaxisReticulaSlot;
  heightPx?: number;
  style?: CSSProperties;
}

export function SyntaxisPatternReticula({
  slot = 'showcase',
  heightPx = 148,
  style,
}: SyntaxisPatternReticulaProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const dotColor = isDark ? SYNTAXIS_PALETTE.neutral.mist : SYNTAXIS_PALETTE.neutral.slate;

  const slotPlacement: CSSProperties =
    slot === 'header'
      ? { position: 'absolute', insetInline: 0, insetBlockStart: 0, blockSize: '64px' }
      : slot === 'margin-left'
        ? { position: 'absolute', insetBlock: 0, insetInlineStart: 0, inlineSize: '64px' }
        : slot === 'margin-right'
          ? { position: 'absolute', insetBlock: 0, insetInlineEnd: 0, inlineSize: '64px' }
          : {
              position: 'relative',
              blockSize: `${heightPx}px`,
              borderRadius: 'var(--stx-radius-xl)',
              border: '1px solid var(--stx-border)',
              backgroundColor: isDark ? SYNTAXIS_INK_SCALE[850] : SYNTAXIS_PALETTE.neutral.white,
              overflow: 'clip',
            };

  return (
    <div
      aria-hidden="true"
      data-pattern="reticula"
      data-pattern-slot={slot}
      style={{
        pointerEvents: 'none',
        ...slotPlacement,
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(circle 1.15px, ${dotColor} 1.15px, transparent 1.15px)`,
          backgroundSize: '14px 14px',
          opacity: isDark ? 0.22 : 0.24,
          WebkitMaskImage:
            slot === 'showcase'
              ? 'radial-gradient(ellipse 85% 80% at 50% 50%, black 45%, transparent 100%)'
              : 'linear-gradient(to bottom, black 30%, transparent 100%)',
          maskImage:
            slot === 'showcase'
              ? 'radial-gradient(ellipse 85% 80% at 50% 50%, black 45%, transparent 100%)'
              : 'linear-gradient(to bottom, black 30%, transparent 100%)',
        }}
      />
    </div>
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
