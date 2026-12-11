/**
 * Geometria dos patterns da marca — decisão do founder em 10/12/2026 (rodada Patterns v2 do lab):
 *   #04 Arranjo — lidera a newsletter e o conteúdo · #02 Do sinal ao sistema — lidera o Skill Check
 *   e os produtos de dados. Os antigos #01 Fronteira, #02 Constelação e #03 Eco do S saíram.
 * Funções puras e determinísticas (semente fixa): tela, peça social e capa desenham a MESMA
 * geometria em qualquer quadro, sem esticar. Nada aqui conhece cor.
 */

export type Pt = [number, number];

/** Parâmetros do Arranjo — espelham `pattern.arranjo.*` em brand/tokens (teste em tokens-invariants). */
export const ARRANJO = {
  lineHeight: 22,
  gap: 8,
  thickness: 8,
  lengthMin: 18,
  lengthMax: 82,
  orderFrom: 0.2,
  orderTo: 0.85,
  floor: 0.12,
} as const;

/** Parâmetros do Sinal — espelham `pattern.sinal.*`. */
export const SINAL = { cell: 14, chartCell: 12, orderFrom: 0.15, orderTo: 0.95 } as const;

/** PRNG mulberry32: mesma semente, mesmo desenho (export, teste e tela batem). */
export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const r1 = (n: number) => Math.round(n * 10) / 10;

/* #B Do sinal ao sistema: pontos esparsos e soltos de um lado, grade densa e alinhada do outro. */
export interface Dot {
  x: number;
  y: number;
  r: number;
  heat: number;
}

export interface SignalOptions {
  cell?: number;
  seed?: number;
  /** true: o lado organizado fica à esquerda (pattern à esquerda do texto). */
  flip?: boolean;
  /**
   * Guiado por dado: uma nota 0–1 por faixa horizontal. Em cada faixa, a parte organizada
   * ocupa a fração da largura igual à nota (do lado do sistema). Sem `bands`, uma faixa só,
   * com a transição clássica.
   */
  bands?: number[];
  /** Vão entre faixas, em células. */
  bandGap?: number;
}

export function buildSignalField(width: number, height: number, opts: SignalOptions = {}): Dot[] {
  const { cell = SINAL.cell, seed = 11, flip = false, bands, bandGap = 1 } = opts;
  const rand = rng(seed);
  const cols = Math.floor(width / cell);
  const rows = Math.floor(height / cell);
  const nb = bands?.length ?? 1;
  const bandRows = bands ? (rows - bandGap * (nb - 1)) / nb : rows;
  const out: Dot[] = [];
  for (let j = 0; j < rows; j += 1) {
    let vy: number;
    let score: number | null = null;
    if (bands) {
      const k = Math.floor(j / (bandRows + bandGap));
      const local = j - k * (bandRows + bandGap);
      if (k >= nb || local >= bandRows) continue; // vão entre faixas
      score = bands[k];
      vy = Math.abs(local / Math.max(1, bandRows - 1) - 0.5) * 0.6;
    } else {
      // Envelope vertical: a massa se concentra no meio, as bordas ficam ralas.
      vy = Math.abs(j / (rows - 1) - 0.5) * 2;
    }
    for (let i = 0; i < cols; i += 1) {
      const raw = i / (cols - 1);
      const u = flip ? 1 - raw : raw;
      const order =
        score === null ? smooth(SINAL.orderFrom, SINAL.orderTo, u) : smooth(1 - score - 0.18, 1 - score + 0.06, u);
      const keep = order * (1 - vy * vy * 0.85) + 0.04;
      if (rand() > keep) continue;
      const jitter = (1 - order) * cell * 0.9;
      out.push({
        x: r1(i * cell + cell / 2 + (rand() - 0.5) * jitter),
        y: r1(j * cell + cell / 2 + (rand() - 0.5) * jitter),
        r: r1(cell * (0.1 + 0.16 * order)),
        heat: r1(order * 10) / 10,
      });
    }
  }
  return out;
}

/* #D Arranjo (proposta própria): barras soltas e giradas de um lado que se assentam em
   linhas justificadas do outro — a frase que se forma é literalmente a sintaxe. */
export interface Word {
  x: number;
  y: number;
  len: number;
  angle: number;
  heat: number;
}

export interface ArrangementOptions {
  seed?: number;
  flip?: boolean;
  /** Onde a ordem começa e termina, em fração da largura (do lado solto ao organizado). */
  from?: number;
  to?: number;
  /** Fração mínima de barras no lado solto (padrão 0,12: ele rareia até sumir). */
  floor?: number;
}

export function buildArrangement(
  width: number,
  height: number,
  opts: ArrangementOptions = {},
): Word[] {
  const {
    seed = 3,
    flip = false,
    from = ARRANJO.orderFrom,
    to = ARRANJO.orderTo,
    floor = ARRANJO.floor,
  } = opts;
  const rand = rng(seed);
  const { lineHeight: lineH, gap, thickness, lengthMin, lengthMax } = ARRANJO;
  const out: Word[] = [];
  const marginX = width * 0.04;
  for (let y = lineH; y < height - lineH / 2; y += lineH) {
    // Monta a linha primeiro: a última barra completa a largura (a linha fecha justificada).
    const line: number[] = [];
    let used = 0;
    for (;;) {
      const room = width - 2 * marginX - used - (line.length ? gap : 0);
      const len = Math.min(lengthMin + rand() * (lengthMax - lengthMin), room);
      if (len < 10) break;
      line.push(len);
      used += len + (line.length > 1 ? gap : 0);
    }
    let x = marginX;
    for (const len of line) {
      const mid = (x + len / 2) / width;
      const order = smooth(from, to, flip ? 1 - mid : mid);
      const chaos = 1 - order;
      // Como no sinal: o lado solto vai rareando até sumir, sem corte seco na borda.
      if (rand() <= floor + (1 - floor) * order) {
        out.push({
          x: r1(x + (rand() - 0.5) * 120 * chaos),
          y: r1(y + (rand() - 0.5) * 110 * chaos - thickness / 2),
          len: r1(len),
          angle: r1((rand() - 0.5) * 140 * chaos),
          heat: r1(order * 10) / 10,
        });
      }
      x += len + gap;
    }
  }
  return out;
}

/* Gráfico da edição: o Sinal desenhando a forma do dado principal da edição — área em grade
   organizada (o que a edição explica), acima dela pontos soltos e raros (o ruído). */
export function buildDotChart(
  width: number,
  height: number,
  values: number[],
  opts: { cell?: number; seed?: number } = {},
): Dot[] {
  const { cell = SINAL.chartCell, seed = 17 } = opts;
  const rand = rng(seed);
  const cols = Math.floor(width / cell);
  const rows = Math.floor(height / cell);
  const at = (u: number) => {
    // Interpolação linear entre os pontos da série.
    const p = u * (values.length - 1);
    const i = Math.min(values.length - 2, Math.floor(p));
    return values[i] + (values[i + 1] - values[i]) * (p - i);
  };
  const out: Dot[] = [];
  for (let i = 0; i < cols; i += 1) {
    const top = rows - Math.round(clamp01(at(i / (cols - 1))) * rows);
    for (let j = 0; j < rows; j += 1) {
      const x = i * cell + cell / 2;
      const y = j * cell + cell / 2;
      if (j >= top) {
        const edge = j - top < 2;
        out.push({ x, y, r: r1(cell * (edge ? 0.26 : 0.2)), heat: edge ? 1 : 0.65 });
      } else if (rand() < 0.2 * (1 - (top - j) / rows) ** 2) {
        const jitter = cell * 0.8;
        out.push({
          x: r1(x + (rand() - 0.5) * jitter),
          y: r1(y + (rand() - 0.5) * jitter),
          r: r1(cell * 0.15),
          heat: 0.3,
        });
      }
    }
  }
  return out;
}
