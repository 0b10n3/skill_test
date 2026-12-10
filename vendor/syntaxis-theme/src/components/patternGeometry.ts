/**
 * Geometria dos patterns da marca — escolha do founder em 10/12/2026, nesta ordem:
 *   #01 Fronteira de dados (primário) · #02 Constelação viva · #03 Eco do S (assinatura).
 * Funções puras e determinísticas (semente fixa): o componente React, as peças
 * sociais e o gerador de GIF desenham a MESMA geometria, em qualquer tamanho de
 * quadro, sem esticar — densidade e traço ficam iguais do card ao tríptico.
 */

export type Pt = [number, number];

/** Laço de movimento comum aos patterns (CSS e GIF usam o mesmo período). */
export const PATTERN_LOOP_S = 6;

/** PRNG mulberry32: mesma semente, mesmo desenho (export, teste e tela batem). */
export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const r1 = (n: number) => Math.round(n * 10) / 10;

/* ==========================================================================
   #01 FRONTEIRA DE DADOS
   Colunas verticais alternadas numa linha de base: as pares sobem da massa,
   as ímpares descem dentro dela (cor do fundo). Cada coluna é uma amostra; a
   borda irregular é a fronteira entre o que já se sabe e o que falta.
   ========================================================================== */
export interface FrontierOptions {
  width: number;
  height: number;
  seed?: number;
  /** Altura da linha de base, 0 (topo) a 1 (base). Texto vai acima dela. */
  baseline?: number;
  /** Alcance máximo das colunas que sobem, em fração da altura. */
  reach?: number;
  /** Alcance máximo das colunas que descem na massa, em fração da altura. */
  depth?: number;
}

export interface FrontierColumn {
  x: number;
  y1: number;
  y2: number;
  /** true: sobe da massa (cor da linha) · false: desce na massa (cor do fundo). */
  up: boolean;
  /** Fase 0–1 da respiração desta coluna. */
  phase: number;
}

export function buildFrontier({
  width,
  height,
  seed = 7,
  baseline = 0.58,
  reach = 0.4,
  depth = 0.3,
}: FrontierOptions) {
  const step = clamp(Math.min(width, height) / 80, 6, 18);
  const yb = height * baseline;
  const r = rng(seed);
  const columns: FrontierColumn[] = Array.from({ length: Math.ceil(width / step) }, (_, k) => {
    const a = r();
    const b = r();
    const up = k % 2 === 0;
    const len = up
      ? Math.min(yb, height * (0.06 + reach * a))
      : Math.min(height - yb, height * (0.04 + depth * b));
    return { x: r1((k + 0.5) * step), y1: r1(yb), y2: r1(up ? yb - len : yb + len), up, phase: (k * 0.37) % 1 };
  });
  return { step, stroke: step * 0.5, baseline: yb, columns };
}

/** Escala vertical da coluna no instante t (0,8–1,0): a respiração do #01. */
export const frontierBreath = (t: number, phase: number) =>
  0.9 + 0.1 * Math.cos(2 * Math.PI * (t / PATTERN_LOOP_S + phase));

/* ==========================================================================
   #02 CONSTELAÇÃO VIVA
   Rede livre com profundidade em duas camadas: a distante (nós pequenos,
   ligações apagadas) e a próxima (nós maiores). Ligações só dentro da mesma
   camada, para cada camada derivar inteira sem descolar as arestas.
   Nó quadrado, como no símbolo; ângulos livres (aprovado pelo founder).
   ========================================================================== */
export interface StarNode {
  x: number;
  y: number;
  z: number;
  layer: 0 | 1;
  size: number;
}
export interface StarEdge {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  layer: 0 | 1;
  opacity: number;
  width: number;
  phase: number;
}

export function buildConstellation({
  width,
  height,
  seed = 11,
}: {
  width: number;
  height: number;
  seed?: number;
}) {
  const area = width * height;
  const count = Math.round(clamp(area / 12000, 32, 220));
  /** Escala do traço e do nó: 1 num quadro de ~870 px de lado médio. */
  const scale = clamp(Math.sqrt(area) / 870, 0.5, 2);
  const r = rng(seed);
  const nodes: StarNode[] = Array.from({ length: count }, () => {
    const z = r() ** 1.6;
    return { x: r1(r() * width), y: r1(r() * height), z, layer: z > 0.55 ? 1 : 0, size: r1((4 + 12 * z) * scale) };
  });
  const edges: StarEdge[] = [];
  for (const layer of [0, 1] as const) {
    const own = nodes.filter((n) => n.layer === layer);
    const reachPx = 1.7 * Math.sqrt(area / Math.max(own.length, 1));
    for (let i = 0; i < own.length; i++)
      for (let j = i + 1; j < own.length; j++) {
        const a = own[i];
        const b = own[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > reachPx) continue;
        const z = Math.min(a.z, b.z);
        edges.push({
          x1: a.x,
          y1: a.y,
          x2: b.x,
          y2: b.y,
          layer,
          opacity: Math.round((1 - d / reachPx) * (0.15 + 0.6 * z) * 100) / 100,
          width: Math.round((0.8 + 1.4 * z) * scale * 100) / 100,
          phase: ((i * 7 + j * 3) % 11) / 11,
        });
      }
  }
  return { nodes, edges, scale };
}

/** Deriva da camada no instante t, em px: a próxima anda mais e no sentido oposto (paralaxe). */
export function constellationDrift(t: number, layer: 0 | 1, scale: number): Pt {
  const s = (1 - Math.cos((2 * Math.PI * t) / PATTERN_LOOP_S)) / 2;
  const amp = (layer ? 16 : -7) * scale;
  return [amp * s, amp * 0.6 * s];
}

/** Opacidade relativa da ligação no instante t (0,25–1): ligações aparecem e somem. */
export const constellationTwinkle = (t: number, phase: number) =>
  0.625 + 0.375 * Math.cos(2 * Math.PI * (t / PATTERN_LOOP_S + phase));

/* ==========================================================================
   #03 ECO DO S
   O símbolo em módulos M (glifo 3M × 3M, y para baixo), de
   `SYNTAXIS_SYMBOL_GEOMETRY`: peça superior = seta "<" + barra com quarto de
   arco; a inferior é a mesma peça girada 180°; no meio, a contraforma quadrada.
   O eco são linhas à mesma distância do contorno das duas peças juntas.
   ========================================================================== */
const ARC_STEPS = 12;
const UPPER: Pt[] = (() => {
  const pts: Pt[] = [[1, 0], [0, 1], [1, 2], [1, 0.969], [2.007, 0.969]];
  for (let i = 1; i <= ARC_STEPS; i++) {
    const a = (Math.PI / 2) * (1 - i / ARC_STEPS);
    pts.push([2.007 + 0.969 * Math.cos(a), 0.969 * Math.sin(a)]);
  }
  return pts;
})();
/** Centro de rotação das duas peças, em M. */
export const GLYPH_CENTER: Pt = [1.5155, 1.4845];
const rot180 = ([x, y]: Pt): Pt => [2 * GLYPH_CENTER[0] - x, 2 * GLYPH_CENTER[1] - y];
const GLYPH_PIECES: Pt[][] = [UPPER, UPPER.map(rot180)];
const COUNTER: Pt[] = [[1, 0.969], [2.031, 0.969], [2.031, 2], [1, 2]];

/** Coloca o glifo com módulo `unit` px e centro em (cx, cy). */
export function placeGlyph(unit: number, cx: number, cy: number) {
  const place = (poly: Pt[]) =>
    poly.map(([x, y]) => [cx + (x - GLYPH_CENTER[0]) * unit, cy + (y - GLYPH_CENTER[1]) * unit] as Pt);
  return { pieces: GLYPH_PIECES.map(place), counter: place(COUNTER) };
}

export const polygonD = (pts: Pt[]) =>
  `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}Z`;

/** Espaçamento entre ecos: 0,2 M (cinco ecos por módulo). */
export const ECHO_GAP_M = 0.2;
