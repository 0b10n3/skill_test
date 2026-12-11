'use client';
import type { ReactNode } from 'react';
import { SYNTAXIS_SYMBOL_GEOMETRY } from '../brand/SyntaxisSymbol';
import { SYNTAXIS_INK_SCALE, SYNTAXIS_PALETTE } from '../tokens/tokens';
import {
  type SyntaxisSocialPatternKind,
  type SyntaxisSocialSurface,
} from './SyntaxisSocialFrame';
import {
  SyntaxisArranjoLayer,
  SyntaxisSinalLayer,
} from './SyntaxisVisualPatterns';

interface SurfaceTokens {
  bg: string;
  fg: string;
  mutedFg: string;
  accent: string;
  patternStroke: string;
  patternMuted: string;
  /** Texto em destaque: Lime 300 no escuro, Forest 700 no Chalk (Lime some no claro). */
  emphasis: string;
  /** Gráfico, ponto e símbolo: Lime 500 no escuro, Forest 500 no Chalk. */
  mark: string;
  pillBg: string;
  pillFg: string;
  cardBorder: string;
}

function resolveSocialSurface(surface: SyntaxisSocialSurface): SurfaceTokens {
  if (surface === 'deepForest') {
    return {
      bg: SYNTAXIS_PALETTE.forest[900],
      fg: SYNTAXIS_PALETTE.neutral.white,
      mutedFg: SYNTAXIS_PALETTE.neutral.mint,
      accent: SYNTAXIS_PALETTE.lime[500],
      patternStroke: SYNTAXIS_PALETTE.grove[300],
      patternMuted: SYNTAXIS_PALETTE.grove[700],
      emphasis: SYNTAXIS_PALETTE.lime[300],
      mark: SYNTAXIS_PALETTE.lime[500],
      pillBg: SYNTAXIS_PALETTE.lime[500],
      pillFg: SYNTAXIS_PALETTE.neutral.ink,
      cardBorder: SYNTAXIS_PALETTE.forest[700],
    };
  }
  if (surface === 'chalk') {
    return {
      bg: SYNTAXIS_PALETTE.neutral.chalk,
      fg: SYNTAXIS_PALETTE.neutral.ink,
      mutedFg: SYNTAXIS_PALETTE.forest[700],
      accent: SYNTAXIS_PALETTE.forest[500],
      patternStroke: SYNTAXIS_PALETTE.forest[500],
      patternMuted: SYNTAXIS_INK_SCALE[300],
      emphasis: SYNTAXIS_PALETTE.forest[700],
      mark: SYNTAXIS_PALETTE.forest[500],
      pillBg: SYNTAXIS_PALETTE.lime[500],
      pillFg: SYNTAXIS_PALETTE.neutral.ink,
      cardBorder: SYNTAXIS_PALETTE.neutral.mist,
    };
  }
  return {
    bg: SYNTAXIS_PALETTE.neutral.ink,
    fg: SYNTAXIS_PALETTE.neutral.white,
    mutedFg: SYNTAXIS_PALETTE.neutral.mint,
    accent: SYNTAXIS_PALETTE.lime[500],
    patternStroke: SYNTAXIS_PALETTE.grove[300],
    patternMuted: SYNTAXIS_INK_SCALE[400],
    emphasis: SYNTAXIS_PALETTE.lime[300],
    mark: SYNTAXIS_PALETTE.lime[500],
    pillBg: SYNTAXIS_PALETTE.lime[500],
    pillFg: SYNTAXIS_PALETTE.neutral.ink,
    cardBorder: SYNTAXIS_INK_SCALE[700],
  };
}

function SyntaxisSvgSymbolMark({
  x,
  y,
  size,
  color,
}: {
  x: number;
  y: number;
  size: number;
  color: string;
}) {
  const scale = size / 16;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} fill={color}>
      <g transform={SYNTAXIS_SYMBOL_GEOMETRY.outerTransform}>
        <g transform={SYNTAXIS_SYMBOL_GEOMETRY.innerTransform}>
          <path d={SYNTAXIS_SYMBOL_GEOMETRY.upperPath} />
          <path d={SYNTAXIS_SYMBOL_GEOMETRY.lowerPath} />
        </g>
      </g>
    </g>
  );
}

/** Quebra por palavra em linhas de até `max` caracteres (SVG não quebra texto sozinho). */
function wrapWords(text: string, max: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line && (line + ' ' + word).length > max) {
      lines.push(line);
      line = word;
    } else line = line ? line + ' ' + word : word;
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Módulo de pattern das peças sociais (épico L6, 11/12/2026).
 * - Só em peça de marca com pouco texto: fixados do Instagram, cabeçalho da newsletter, banners,
 *   prévia de link e capa. Card de conteúdo, carrossel, Reels, miniatura e avatar ficam sem.
 * - Ocupa um módulo inteiro da composição ([x, y, largura, altura]), sangrando até a borda da
 *   peça, com respiro de ao menos a margem até qualquer texto, logo ou pílula.
 * - `scale` desenha o pattern na escala em que a peça aparece no celular: uma barra de 8 px vira
 *   ~5 px na tela (scale = 5 / (8 × largura de exibição / largura da peça)). Sem isso o detalhe
 *   some na compressão da plataforma.
 * - Papel fixo: Arranjo em conteúdo e newsletter; Sinal só em peça do Skill Check. Sem Lime.
 */
function SocialPatternModule({
  area: [x, y, w, h],
  kind,
  scale,
  seed,
  series,
  panorama,
  t,
}: {
  area: readonly [number, number, number, number];
  kind: SyntaxisSocialPatternKind;
  scale: number;
  seed?: number;
  /** Só Sinal: os pontos desenham esta série (0–1). É o dado, não textura (épico L7). */
  series?: number[];
  /** Só Arranjo: um desenho com `of` telas de largura; esta peça mostra a tela `index`. */
  panorama?: { index: number; of: number };
  t: SurfaceTokens;
}) {
  const lw = Math.round(w / scale);
  const lh = Math.round(h / scale);
  const off = panorama ? panorama.index * lw : 0;
  return (
    <svg
      x={x}
      y={y}
      width={w}
      height={h}
      viewBox={`${off} 0 ${lw} ${lh}`}
      overflow={panorama ? 'visible' : undefined}
      data-stx-pattern={kind}
      data-stx-role={series ? 'dado' : 'textura'}
    >
      {kind === 'sinal' ? (
        <SyntaxisSinalLayer width={lw} height={lh} accent={t.patternStroke} muted={t.patternMuted} seed={seed} series={series} />
      ) : (
        <SyntaxisArranjoLayer
          width={panorama ? lw * panorama.of : lw}
          height={lh}
          accent={t.patternStroke}
          muted={t.patternMuted}
          seed={seed}
          {...(panorama && PANORAMA_ARRANJO)}
        />
      )}
    </svg>
  );
}

/** Panorama dos fixados: solto no 1º, assentando no 2º, justificado no 3º. O piso de 0,5 mantém
 *  o 1º post cheio (sem ele o lado solto rareia até sumir e o post 1 fica com uma ponta solta). */
const PANORAMA_ARRANJO = { from: 0.08, to: 0.9, floor: 0.5 } as const;

/*
 * Anatomia única dos posts 3:4 do Instagram (épico L7, a partir das referências de 11/12/2026):
 * rótulo + contador (y 108) · zona visual (y 170–690) · título fixo (y 820) · apoio · fio (y 1180)
 * · rodapé (y 1250). O título fica sempre na mesma altura: na grade do perfil a série alinha.
 */
const IG = { meta: 108, zoneTop: 170, zoneBottom: 690, note: 750, title: 820, rule: 1180, foot: 1250 } as const;

function FeedMeta({ t, left, right }: { t: SurfaceTokens; left: string; right: string }) {
  const style = { fill: t.mutedFg, fontFamily: 'IBM Plex Mono, monospace', fontSize: 31, fontWeight: 600 } as const;
  return (
    <g>
      <text x="72" y={IG.meta} letterSpacing="3" {...style}>{left}</text>
      <text x="1008" y={IG.meta} textAnchor="end" {...style}>{right}</text>
    </g>
  );
}

/** Rodapé escuro com fio (substitui a faixa branca: pesava e quebrava a série na grade). */
function FeedFooter({ t, children }: { t: SurfaceTokens; children: ReactNode }) {
  return (
    <g>
      <line x1="72" y1={IG.rule} x2="1008" y2={IG.rule} stroke={t.fg} strokeOpacity={0.18} strokeWidth="2" />
      {children}
    </g>
  );
}

/* ==========================================================================
   0. AVATAR / LOGO OFICIAL DE REDES SOCIAIS (1080×1080)
   Padrão prioritário: Ink #141414 + Símbolo oficial 3M×3M em Lime-500
   ========================================================================== */
export function SyntaxisBrandAvatarSvg({
  surface = 'ink',
  rounded = false,
}: {
  surface?: SyntaxisSocialSurface;
  rounded?: boolean;
}) {
  const t = resolveSocialSurface(surface);
  return (
    <svg
      viewBox="0 0 1080 1080"
      role="img"
      aria-label={`Avatar oficial Syntaxis ${surface} (1080 por 1080)`}
    >
      <rect width="1080" height="1080" rx={rounded ? 180 : 0} fill={t.bg} />
      <rect
        x="36"
        y="36"
        width="1008"
        height="1008"
        rx={rounded ? 156 : 0}
        fill="none"
        stroke={t.mark}
        strokeOpacity={0.18}
        strokeWidth="3"
      />
      <SyntaxisSvgSymbolMark
        x={230}
        y={230}
        size={620}
        color={t.mark}
      />
    </svg>
  );
}

/* ==========================================================================
   1. INSTAGRAM — TRÍPTICO PANORÂMICO CONECTADO (3×1 · 1080×1350)
   Um só desenho do pattern (3240 px) atravessa os 3 posts fixados
   ========================================================================== */
export type SyntaxisTriptychPanel = 'nome' | 'metodo' | 'newsletter';

export interface SyntaxisInstagramTriptychSvgProps {
  panel: SyntaxisTriptychPanel;
  surface?: SyntaxisSocialSurface;
  showSafeZones?: boolean;
}

const TRIPTYCH_DATA: Record<
  SyntaxisTriptychPanel,
  {
    index: number;
    eyebrow: string;
    headline: string;
    line1: string;
    line2: string;
    line3: string;
    hasCta?: boolean;
  }
> = {
  nome: {
    index: 0,
    eyebrow: 'O NOME',
    headline: 'Coerente.',
    line1: 'Syntaxis vem do grego: organização, arranjo.',
    line2: 'A forma como as palavras se combinam para fazer',
    line3: 'sentido — aplicada ao mercado financeiro brasileiro.',
  },
  metodo: {
    index: 1,
    eyebrow: 'O MÉTODO',
    headline: 'Moderna.',
    line1: 'Nem acadêmica e distante da mesa de operações,',
    line2: 'nem hype de guru sem lastro técnico.',
    line3: 'Rigor científico, comunicação direta.',
  },
  newsletter: {
    index: 2,
    eyebrow: 'A NEWSLETTER',
    headline: 'Significativa.',
    line1: 'Instrumentos financeiros ligados ao dia a dia',
    line2: 'do mercado brasileiro e à sua carreira,',
    line3: 'com código Python e convenção ANBIMA DU 252.',
    hasCta: true,
  },
};

export function SyntaxisInstagramTriptychSvg({
  panel,
  surface = 'ink',
  showSafeZones = false,
}: SyntaxisInstagramTriptychSvgProps) {
  const t = resolveSocialSurface(surface);
  const cfg = TRIPTYCH_DATA[panel];

  return (
    <svg
      viewBox="0 0 1080 1350"
      role="img"
      aria-label={`Post Instagram Tríptico ${cfg.eyebrow} — ${cfg.headline}`}
    >
      <rect width="1080" height="1350" fill={t.bg} />

      <FeedMeta t={t} left={cfg.eyebrow} right={`0${cfg.index + 1}/03`} />

      {/* Zona visual: um só Arranjo de 3 telas (3240 px) atravessa os fixados de borda a borda.
          Na grade do perfil o movimento continua de um post para o outro. */}
      {/* As barras soltas saem da faixa (overflow visível) para não terem corte reto; por isso a
          faixa tem 70 px de folga em cima e embaixo dentro da zona visual. */}
      <SocialPatternModule
        area={[0, IG.zoneTop + 70, 1080, IG.zoneBottom - IG.zoneTop - 140]}
        kind="arranjo"
        scale={1.7}
        seed={5}
        panorama={{ index: cfg.index, of: 3 }}
        t={t}
      />

      <text
        x="72"
        y={IG.title}
        fill={t.fg}
        fontFamily="Plus Jakarta Sans, Inter, sans-serif"
        fontSize="112"
        fontWeight="700"
        letterSpacing="-2.5"
      >
        {cfg.headline}
      </text>
      {[cfg.line1, cfg.line2, cfg.line3].map((line, i) => (
        <text key={i} x="72" y={IG.title + 70 + i * 50} fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="34">
          {line}
        </text>
      ))}

      {/* CTA: a única pílula Lime da série, só no 3º fixado */}
      {cfg.hasCta && (
        <g transform={`translate(72, ${IG.title + 210})`}>
          <rect width="465" height="92" rx="46" fill={t.pillBg} />
          <text x="40" y="57" fill={t.pillFg} fontFamily="Plus Jakarta Sans, Inter, sans-serif" fontSize="31" fontWeight="700">
            Assine pelo link na bio →
          </text>
        </g>
      )}

      <FeedFooter t={t}>
        <text x="72" y={IG.foot} fill={t.mutedFg} fontFamily="IBM Plex Mono, monospace" fontSize="31" fontWeight="600">
          @syntaxis
        </text>
        <SyntaxisSvgSymbolMark x={790} y={IG.foot - 36} size={46} color={t.mark} />
        <text
          x="1008"
          y={IG.foot}
          textAnchor="end"
          fill={t.fg}
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
          fontSize="34"
          fontWeight="700"
        >
          Syntaxis
        </text>
      </FeedFooter>

      {/* Safe Zone do Grid 3:4 do Instagram */}
      {showSafeZones && (
        <g>
          <rect
            x="34"
            y="24"
            width="1012"
            height="1302"
            fill="none"
            stroke={SYNTAXIS_PALETTE.lime[300]}
            strokeWidth="4"
            strokeDasharray="16 10"
          />
          <rect x="46" y="34" width="350" height="44" rx="22" fill={SYNTAXIS_PALETTE.lime[500]} />
          <text
            x="66"
            y="63"
            fill={SYNTAXIS_PALETTE.neutral.ink}
            fontFamily="IBM Plex Mono, monospace"
            fontSize="22"
            fontWeight="700"
          >
            SAFE ZONE GRID 3:4
          </text>
        </g>
      )}
    </svg>
  );
}

/* ==========================================================================
   2. INSTAGRAM — SÉRIES EDITORIAIS (1080×1350 4:5)
   ========================================================================== */
export type SyntaxisEditorialCardVariant =
  | 'exp-curve'
  | 'compound-vs-linear'
  | 'du252-calendar'
  | 'career-stay'
  | 'career-musashi'
  | 'fvdt-case';

export interface SyntaxisInstagramEditorialCardSvgProps {
  variant: SyntaxisEditorialCardVariant;
  surface?: SyntaxisSocialSurface;
  showSafeZones?: boolean;
}

const EDITORIAL_CARDS: Record<
  SyntaxisEditorialCardVariant,
  {
    series: string;
    page: string;
    eyebrowNote?: string;
    titleLines: string[];
    caption: string;
    chartKind: 'exp' | 'linear-vs-exp' | 'calendar' | 'quote' | 'case';
  }
> = {
  'exp-curve': {
    series: 'NOTAS DE UM PROFESSOR · JUROS',
    page: '01/05',
    titleLines: ['R$ 1 a 100% ao ano,', 'capitalizado a cada', 'segundo. Quanto vira?'],
    caption: 'Não vai ao infinito. Para em R$ 2,72 (constante e).',
    chartKind: 'exp',
  },
  'compound-vs-linear': {
    series: 'NOTAS DE UM PROFESSOR · JUROS',
    page: '01/05',
    titleLines: ['R$ 1 milhão a 14% ao', 'ano, por seis meses.', 'Quanto rende?'],
    caption: 'Se você disse R$ 70 mil, acertou. E errou.',
    chartKind: 'linear-vs-exp',
  },
  'du252-calendar': {
    series: 'NOTAS DE UM PROFESSOR · RENDA FIXA',
    page: '01/09',
    eyebrowNote: 'LTN COMPRADA NO 1º DIA ÚTIL DE 2026',
    titleLines: ['12% ao ano.', 'Rende 11,85%.'],
    caption: 'Ninguém errou a conta: 252 dias úteis vs ano civil.',
    chartKind: 'calendar',
  },
  'career-stay': {
    series: 'SPOILER · CARREIRA',
    page: '01/05',
    titleLines: ['Should I stay or', 'should I go?'],
    caption: 'Clima ruim não é motivo suficiente para sair. Um critério racional.',
    chartKind: 'quote',
  },
  'career-musashi': {
    series: 'SPOILER · CARREIRA',
    page: '01/11',
    eyebrowNote: 'MIYAMOTO MUSASHI · 1584–1645',
    titleLines: ['Invicto aos 28. Só', 'entendeu o porquê', 'perto dos 50.'],
    caption: 'O que o Livro dos Cinco Anéis ensina à mesa de operações.',
    chartKind: 'quote',
  },
  'fvdt-case': {
    series: 'LABORATÓRIO · FVDT DU 252',
    page: '01/06',
    eyebrowNote: 'CASE LA03 · CDB 112% × LCI 96%',
    titleLines: ['123,87% do CDI', 'no vencimento.', 'Sem chute linear.'],
    caption: 'Modelagem Python auditável com IR regressivo em 126 DU.',
    chartKind: 'case',
  },
};

/** (1 + 1/n)^n para n = anual, semestral, trimestral, mensal, diária, por hora, por segundo.
 *  Eixo de R$ 1,90 a e (os extremos vão rotulados em reais), levado a 92 % da altura: o teto
 *  tracejado é e. */
const EXP_SERIES = [2, 2.25, 2.4414, 2.613, 2.7146, 2.71813, 2.71828].map((x) => ((x - 1.9) / (Math.E - 1.9)) * 0.92);

export function SyntaxisInstagramEditorialCardSvg({
  variant,
  surface = 'ink',
  showSafeZones = false,
}: SyntaxisInstagramEditorialCardSvgProps) {
  const t = resolveSocialSurface(surface);
  const cfg = EDITORIAL_CARDS[variant];

  return (
    <svg
      viewBox="0 0 1080 1350"
      role="img"
      aria-label={`Card Instagram ${cfg.series}: ${cfg.titleLines.join(' ')}`}
    >
      <rect width="1080" height="1350" fill={t.bg} />

      <FeedMeta t={t} left={cfg.series} right={cfg.page} />

      {/* Visual Didático Matemático no Terço Superior/Central */}
      {/* O Sinal desenhando o dado (opção A das capas): cada coluna de pontos é uma frequência de
          capitalização, da anual à de cada segundo; a série encosta em e e para. */}
      {cfg.chartKind === 'exp' && (
        <g>
          <SocialPatternModule area={[72, 270, 936, 350]} kind="sinal" scale={2.2} seed={11} series={EXP_SERIES} t={t} />
          <line x1="72" y1="270" x2="1008" y2="270" stroke={t.mark} strokeDasharray="10 8" strokeWidth="3" />
          <text x="1008" y="244" textAnchor="end" fill={t.emphasis} fontFamily="IBM Plex Mono, monospace" fontSize="31" fontWeight="600">
            e = 2,71828...
          </text>
          <text x="72" y="670" fill={t.mutedFg} fontFamily="IBM Plex Mono, monospace" fontSize="31">
            anual · R$ 2,00
          </text>
          <text x="1008" y="670" textAnchor="end" fill={t.mutedFg} fontFamily="IBM Plex Mono, monospace" fontSize="31">
            por segundo · R$ 2,72
          </text>
        </g>
      )}

      {/* Card só de texto: o Arranjo ocupa a zona visual (só na capa, slide 01) */}
      {cfg.chartKind === 'quote' && (
        <SocialPatternModule
          area={[72, IG.zoneTop, 1008, IG.zoneBottom - IG.zoneTop]}
          kind="arranjo"
          scale={1.7}
          seed={variant === 'career-stay' ? 41 : 59}
          t={t}
        />
      )}

      {cfg.chartKind === 'linear-vs-exp' && (
        <g transform="translate(88, 230)">
          {/* Linear = aproximação (tracejada, neutra); composta = a série que importa (acento).
              Legenda abaixo do gráfico: rótulo sobre a curva cruzava a linha e saía da peça. */}
          <line x1="20" y1="340" x2="860" y2="70" stroke={t.mutedFg} strokeWidth="5" strokeDasharray="16 12" />
          <path d="M 20 340 Q 480 275 860 70" fill="none" stroke={t.mark} strokeWidth="6" />
          <circle cx="20" cy="340" r="10" fill={t.mark} />
          <circle cx="860" cy="70" r="10" fill={t.mark} />
          <line x1="20" y1="418" x2="80" y2="418" stroke={t.mark} strokeWidth="6" />
          <text x="100" y="429" fill={t.fg} fontFamily="IBM Plex Mono, monospace" fontSize="31">
            Composta (DU 252)
          </text>
          <line x1="500" y1="418" x2="560" y2="418" stroke={t.mutedFg} strokeWidth="5" strokeDasharray="16 12" />
          <text x="580" y="429" fill={t.mutedFg} fontFamily="IBM Plex Mono, monospace" fontSize="31">
            Linear (aprox.)
          </text>
        </g>
      )}

      {cfg.chartKind === 'calendar' && (
        <g transform="translate(72, 240)">
          {['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'].map((day, idx) => (
            <text
              key={day}
              x={idx * 136 + 59}
              textAnchor="middle"
              y="26"
              fill={t.mutedFg}
              fontFamily="IBM Plex Mono, monospace"
              fontSize="31"
            >
              {day}
            </text>
          ))}
          {Array.from({ length: 28 }, (_, idx) => {
            const col = idx % 7;
            const row = Math.floor(idx / 7);
            const isActive = row === 1 && col <= 4;
            return (
              <rect
                key={idx}
                x={col * 136}
                y={row * 86 + 52}
                width="118"
                height="72"
                rx="12"
                fill={
                  isActive
                    ? t.mark
                    : surface === 'chalk'
                      ? SYNTAXIS_PALETTE.neutral.white
                      : surface === 'ink'
                        ? SYNTAXIS_INK_SCALE[850]
                        : SYNTAXIS_PALETTE.forest[700]
                }
                stroke={t.cardBorder}
                strokeWidth="2"
              />
            );
          })}
        </g>
      )}

      {cfg.chartKind === 'case' && (
        <g transform="translate(88, 280)">
          <rect
            width="904"
            height="300"
            rx="28"
            fill={surface === 'chalk' ? SYNTAXIS_PALETTE.neutral.white : SYNTAXIS_INK_SCALE[900]}
            stroke={t.accent}
            strokeWidth="3"
          />
          <text
            x="48"
            y="84"
            fill={t.emphasis}
            fontFamily="IBM Plex Mono, monospace"
            fontSize="31"
            fontWeight="600"
          >
            eq_cdb = lci_pct / (1 - ir_regressivo)
          </text>
          <text
            x="48"
            y="156"
            fill={t.fg}
            fontFamily="IBM Plex Mono, monospace"
            fontSize="36"
            fontWeight="700"
          >
            96,0% / (1 - 0,225) = 123,87% CDI
          </text>
          <text
            x="48"
            y="228"
            fill={t.mutedFg}
            fontFamily="Inter, sans-serif"
            fontSize="31"
          >
            126 Dias Úteis · Tabela ANBIMA DU 252
          </text>
        </g>
      )}

      {cfg.eyebrowNote && (
        <text
          x="72"
          y={IG.note}
          fill={t.emphasis}
          fontFamily="IBM Plex Mono, monospace"
          fontSize="31"
          fontWeight="600"
          letterSpacing="3"
        >
          {cfg.eyebrowNote}
        </text>
      )}

      {/* Título sempre na mesma altura: a série alinha na grade */}
      {cfg.titleLines.map((line, idx) => (
        <text
          key={idx}
          x="72"
          y={IG.title + idx * 82}
          fill={t.fg}
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
          fontSize="68"
          fontWeight="700"
          letterSpacing="-1.4"
        >
          {line}
        </text>
      ))}

      {wrapWords(cfg.caption, 58).map((line, idx) => (
        <text key={idx} x="72" y={IG.title + cfg.titleLines.length * 82 + 24 + idx * 44} fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="31">
          {line}
        </text>
      ))}

      <FeedFooter t={t}>
        <text x="72" y={IG.foot} fill={t.fg} fontFamily="Plus Jakarta Sans, Inter, sans-serif" fontSize="32" fontWeight="700">
          Syntaxis
        </text>
        <text x="1008" y={IG.foot} textAnchor="end" fill={t.emphasis} fontFamily="IBM Plex Mono, monospace" fontSize="31" fontWeight="700">
          ARRASTE →
        </text>
      </FeedFooter>

      {showSafeZones && (
        <g>
          <rect
            x="34"
            y="24"
            width="1012"
            height="1302"
            fill="none"
            stroke={SYNTAXIS_PALETTE.lime[300]}
            strokeWidth="4"
            strokeDasharray="16 10"
          />
          <rect x="46" y="34" width="350" height="44" rx="22" fill={SYNTAXIS_PALETTE.lime[500]} />
          <text
            x="66"
            y="63"
            fill={SYNTAXIS_PALETTE.neutral.ink}
            fontFamily="IBM Plex Mono, monospace"
            fontSize="22"
            fontWeight="700"
          >
            SAFE ZONE GRID 3:4
          </text>
        </g>
      )}
    </svg>
  );
}

/* ==========================================================================
   3. VERTICAL 9:16 — INSTAGRAM REELS & YOUTUBE SHORTS (1080×1920)
   ========================================================================== */
export interface SyntaxisVerticalReelShortSvgProps {
  platform: 'instagram' | 'youtube';
  surface?: SyntaxisSocialSurface;
  showSafeZones?: boolean;
}

export function SyntaxisVerticalReelShortSvg({
  platform,
  surface = 'ink',
  showSafeZones = false,
}: SyntaxisVerticalReelShortSvgProps) {
  const t = resolveSocialSurface(surface);
  const label = platform === 'youtube' ? 'YOUTUBE SHORTS · 9:16' : 'INSTAGRAM REELS · 9:16';

  return (
    <svg viewBox="0 0 1080 1920" role="img" aria-label={`Capa vertical ${label}`}>
      <rect width="1080" height="1920" fill={t.bg} />

      {/* Zona Segura Central */}
      <g transform="translate(88, 390)">
        <rect width="420" height="58" rx="29" fill={SYNTAXIS_PALETTE.lime[500]} />
        <text
          x="28"
          y="40"
          fill={SYNTAXIS_PALETTE.neutral.ink}
          fontFamily="IBM Plex Mono, monospace"
          fontSize="31"
          fontWeight="700"
        >
          RENDA FIXA · DU 252
        </text>

        <text
          x="0"
          y="170"
          fill={t.fg}
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
          fontSize="84"
          fontWeight="700"
          letterSpacing="-2"
        >
          Por que 14% a.a.
        </text>
        <text
          x="0"
          y="270"
          fill={t.fg}
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
          fontSize="84"
          fontWeight="700"
          letterSpacing="-2"
        >
          em 6 meses
        </text>
        <text
          x="0"
          y="370"
          fill={t.emphasis}
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
          fontSize="84"
          fontWeight="700"
          letterSpacing="-2"
        >
          não dá 7,0%?
        </text>

        <rect
          x="0"
          y="455"
          width="740"
          height="145"
          rx="26"
          fill={surface === 'chalk' ? SYNTAXIS_PALETTE.neutral.white : SYNTAXIS_INK_SCALE[900]}
          stroke={t.accent}
          strokeWidth="3"
        />
        <text
          x="36"
          y="518"
          fill={t.emphasis}
          fontFamily="IBM Plex Mono, monospace"
          fontSize="31"
          fontWeight="600"
        >
          (1 + 0,14)^(126 / 252) - 1 = 6,77%
        </text>
        <text x="36" y="568" fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="31">
          Diferença de R$ 2,3 mil por milhão alocado
        </text>

        <g transform="translate(0, 660)">
          <rect width="420" height="84" rx="42" fill={t.pillBg} />
          <text
            x="38"
            y="52"
            fill={t.pillFg}
            fontFamily="Plus Jakarta Sans, Inter, sans-serif"
            fontSize="31"
            fontWeight="700"
          >
            Salve para a mesa →
          </text>
        </g>
      </g>

      {showSafeZones && (
        <g>
          <rect
            x="0"
            y="0"
            width="1080"
            height="268"
            fill={SYNTAXIS_PALETTE.semantic.error}
            fillOpacity={0.22}
          />
          <rect
            x="0"
            y="1248"
            width="1080"
            height="672"
            fill={SYNTAXIS_PALETTE.semantic.error}
            fillOpacity={0.22}
          />
          <rect
            x="888"
            y="620"
            width="192"
            height="628"
            fill={SYNTAXIS_PALETTE.semantic.warning}
            fillOpacity={0.24}
          />
          <rect
            x="64"
            y="268"
            width="824"
            height="980"
            fill="none"
            stroke={SYNTAXIS_PALETTE.lime[500]}
            strokeWidth="4"
            strokeDasharray="14 10"
          />
          <text
            x="82"
            y="314"
            fill={SYNTAXIS_PALETTE.lime[300]}
            fontFamily="IBM Plex Mono, monospace"
            fontSize="24"
            fontWeight="700"
          >
            SAFE ZONE 9:16 (TOPO 14% · BASE 35% · AÇÕES 192PX)
          </text>
        </g>
      )}
    </svg>
  );
}

/* ==========================================================================
   4. EMAIL & NEWSLETTER SUBSTACK — HEADER CANÔNICO (1200×240)
   ========================================================================== */
export interface SyntaxisNewsletterHeaderSvgProps {
  surface?: SyntaxisSocialSurface;
  showSafeZones?: boolean;
}

export function SyntaxisNewsletterHeaderSvg({
  surface = 'ink',
  showSafeZones = false,
}: SyntaxisNewsletterHeaderSvgProps) {
  const t = resolveSocialSurface(surface);

  return (
    <svg
      viewBox="0 0 1200 240"
      role="img"
      aria-label="Cabeçalho oficial da Newsletter Syntaxis no Substack (1200 por 240)"
    >
      <rect width="1200" height="240" fill={t.bg} />
      <SocialPatternModule area={[800, 0, 400, 230]} kind="arranjo" scale={1.9} t={t} />

      {/* Símbolo oficial 3M × 3M centralizado */}
      <SyntaxisSvgSymbolMark
        x={548}
        y={64}
        size={104}
        color={t.mark}
      />

      {/* Filete inferior Lime-500 contínuo */}
      <rect x="0" y="230" width="1200" height="10" fill={t.mark} />

      {showSafeZones && (
        <rect
          x="160"
          y="24"
          width="880"
          height="192"
          fill="none"
          stroke={SYNTAXIS_PALETTE.lime[300]}
          strokeWidth="3"
          strokeDasharray="12 8"
        />
      )}
    </svg>
  );
}

/* ==========================================================================
   5. LINKEDIN — AVATAR & BANNERS (400×400 | 1512×256 | 1584×396) + CARROSSEL
   ========================================================================== */
export function SyntaxisLinkedInAvatarSvg({
  surface = 'ink',
}: {
  surface?: SyntaxisSocialSurface;
}) {
  const t = resolveSocialSurface(surface);
  return (
    <svg
      viewBox="0 0 400 400"
      role="img"
      aria-label="Avatar oficial Syntaxis para LinkedIn (400 por 400)"
    >
      <rect width="400" height="400" fill={t.bg} />
      <SyntaxisSvgSymbolMark
        x={88}
        y={88}
        size={224}
        color={t.mark}
      />
    </svg>
  );
}

export function SyntaxisLinkedInBannerSvg({
  variant,
  surface = 'ink',
  showSafeZones = false,
}: {
  variant: 'company' | 'personal';
  surface?: SyntaxisSocialSurface;
  showSafeZones?: boolean;
}) {
  const t = resolveSocialSurface(surface);
  const w = variant === 'company' ? 1512 : 1584;
  const h = variant === 'company' ? 256 : 396;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={`Banner LinkedIn ${variant === 'company' ? 'Company Page' : 'Perfil Pessoal'} (${w}×${h})`}
    >
      <rect width={w} height={h} fill={t.bg} />
      {/* Texto ao lado do avatar (que cobre o canto inferior esquerdo); módulo na coluna da direita */}
      <SocialPatternModule
        area={variant === 'company' ? [1072, 0, 440, h - 6] : [1188, 0, 396, h - 6]}
        kind="arranjo"
        scale={variant === 'company' ? 2.4 : 2.5}
        t={t}
      />
      <text
        x={variant === 'company' ? 268 : 400}
        y={variant === 'company' ? 113 : 158}
        fill={t.fg}
        fontFamily="Plus Jakarta Sans, Inter, sans-serif"
        fontSize={variant === 'company' ? 59 : 72}
        fontWeight="700"
      >
        {variant === 'company' ? 'Engenharia Financeira & IA' : 'Silvano Junior'}
      </text>
      <text
        x={variant === 'company' ? 268 : 400}
        y={variant === 'company' ? 177 : 232}
        fill={t.emphasis}
        fontFamily="Inter, sans-serif"
        fontSize={variant === 'company' ? 43 : 46}
        fontWeight="600"
      >
        {variant === 'company' ? 'Renda fixa DU 252 · Python · IA' : 'Syntaxis Lab · rigor científico'}
      </text>

      <rect x="0" y={h - 6} width={w} height="6" fill={t.mark} />

      {showSafeZones && (
        <g>
          <rect
            x={variant === 'company' ? 38 : 48}
            y={h - (variant === 'company' ? 177 : 210)}
            width={variant === 'company' ? 188 : 280}
            height={variant === 'company' ? 177 : 210}
            fill={SYNTAXIS_PALETTE.semantic.warning}
            fillOpacity={0.28}
            stroke={SYNTAXIS_PALETTE.lime[500]}
            strokeWidth="3"
            strokeDasharray="10 6"
          />
          <text
            x={variant === 'company' ? 48 : 62}
            y={h - 18}
            fill={SYNTAXIS_PALETTE.lime[300]}
            fontFamily="IBM Plex Mono, monospace"
            fontSize="16"
            fontWeight="700"
          >
            AVATAR OVERLAP
          </text>
        </g>
      )}
    </svg>
  );
}

const LINKEDIN_CAROUSEL_SLIDES = [
  {
    step: '01/05',
    eyebrow: '01 · JUROS NO BRASIL',
    title: 'Por que sua IA erra juros compostos no Brasil?',
    body: 'Dividir taxa anual por 2 ou aplicar IR sobre o nominal gera erro sistemático na mesa.',
    code: '12% a.a. ≠ 1% ao mês · (1 + 0,12)^(21/252) - 1 = 0,9489%',
  },
  {
    step: '02/05',
    eyebrow: '02 · ARMADILHA CLÁSSICA',
    title: 'O erro de R$ 2.300 por milhão investido',
    body: 'Em 126 dias úteis (6 meses), taxa linear superestima o ganho líquido frente ao composto.',
    code: 'Linear: 7,00% | Exponencial DU 252: 6,77%',
  },
  {
    step: '03/05',
    eyebrow: '03 · REGRA OFICIAL DE RESGATE',
    title: 'IR regressivo incide no lucro, nunca na taxa',
    body: 'Primeiro capitalizamos pelo fator (DU / 252), depois descontamos 22,5% a 15% no resgate.',
    code: 'R_liq = [(1 + i_aa)^(DU / 252) - 1] * (1 - IR)',
  },
  {
    step: '04/05',
    eyebrow: '04 · PYTHON AUDITÁVEL',
    title: 'Função pura com SKILL.md para agentes',
    body: 'Com guarda-corpos determinísticos em Python + pytest, nenhum LLM alucina a convenção.',
    code: 'cdb = equivalent_cdb(96.0, 0.225) · assert round(cdb, 2) == 123.87',
  },
  {
    step: '05/05',
    eyebrow: '05 · PRÓXIMO PASSO',
    title: 'Baixe o SKILL.md completo na Syntaxis',
    body: 'Salve este carrossel e assine a newsletter técnica para receber os notebooks semanalmente.',
    code: 'syntaxis.lab/skill-du252 · @syntaxis',
  },
] as const;

export function SyntaxisLinkedInCarouselSlideSvg({
  slideIndex,
  surface = 'ink',
  showSafeZones = false,
}: {
  slideIndex: number;
  surface?: SyntaxisSocialSurface;
  showSafeZones?: boolean;
}) {
  const t = resolveSocialSurface(surface);
  const slide =
    LINKEDIN_CAROUSEL_SLIDES[Math.max(0, Math.min(slideIndex, LINKEDIN_CAROUSEL_SLIDES.length - 1))];

  return (
    <svg
      viewBox="0 0 1080 1350"
      role="img"
      aria-label={`Slide ${slide.step} Carrossel LinkedIn: ${slide.title}`}
    >
      <rect width="1080" height="1350" fill={t.bg} />

      <text
        x="76"
        y="112"
        fill={t.emphasis}
        fontFamily="IBM Plex Mono, monospace"
        fontSize="31"
        fontWeight="700"
        letterSpacing="3"
      >
        {slide.eyebrow}
      </text>
      <text
        x="910"
        y="112"
        fill={t.mutedFg}
        fontFamily="IBM Plex Mono, monospace"
        fontSize="31"
        fontWeight="700"
      >
        {slide.step}
      </text>

      {wrapWords(slide.title, 26).slice(0, 2).map((line, i) => (
        <text
          key={line}
          x="76"
          y={360 + i * 92}
          fill={t.fg}
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
          fontSize="74"
          fontWeight="700"
          letterSpacing="-1.5"
        >
          {line}
        </text>
      ))}

      {wrapWords(slide.body, 50).slice(0, 2).map((line, i) => (
        <text key={line} x="76" y={575 + i * 53} fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="34">
          {line}
        </text>
      ))}

      <rect
        x="76"
        y="745"
        width="928"
        height="170"
        rx="28"
        fill={surface === 'chalk' ? SYNTAXIS_PALETTE.neutral.white : SYNTAXIS_INK_SCALE[900]}
        stroke={t.accent}
        strokeWidth="3"
      />
      {slide.code.split(' · ').slice(0, 2).map((line, i, all) => (
        <text
          key={line}
          x="116"
          y={(all.length === 1 ? 842 : 818) + i * 50}
          fill={t.emphasis}
          fontFamily="IBM Plex Mono, monospace"
          fontSize="31"
          fontWeight="600"
        >
          {line}
        </text>
      ))}

      <line x1="76" y1="1185" x2="1004" y2="1185" stroke={t.fg} strokeOpacity={0.2} strokeWidth="2" />
      <SyntaxisSvgSymbolMark x={76} y={1212} size={64} color={t.mark} />
      <text
        x="156"
        y="1256"
        fill={t.fg}
        fontFamily="Plus Jakarta Sans, Inter, sans-serif"
        fontSize="31"
        fontWeight="700"
      >
        Syntaxis
      </text>
      <text
        x="826"
        y="1256"
        fill={t.emphasis}
        fontFamily="IBM Plex Mono, monospace"
        fontSize="31"
        fontWeight="700"
      >
        DESLIZE →
      </text>

      {showSafeZones && (
        <rect
          x="48"
          y="48"
          width="984"
          height="1254"
          fill="none"
          stroke={SYNTAXIS_PALETTE.lime[300]}
          strokeWidth="4"
          strokeDasharray="16 10"
        />
      )}
    </svg>
  );
}

/* ==========================================================================
   6. FACEBOOK — FEED (1080×1080), OPEN GRAPH (1200×630) & CAPA (820×312)
   ========================================================================== */
export function SyntaxisFacebookAssetSvg({
  variant,
  surface = 'ink',
  showSafeZones = false,
}: {
  variant: 'feed' | 'og' | 'cover';
  surface?: SyntaxisSocialSurface;
  showSafeZones?: boolean;
}) {
  const t = resolveSocialSurface(surface);
  const dims =
    variant === 'feed'
      ? { w: 1080, h: 1080, tag: 'Feed 1:1' }
      : variant === 'og'
        ? { w: 1200, h: 630, tag: 'Open Graph' }
        : { w: 820, h: 312, tag: 'Capa Facebook' };
  const sans = 'Plus Jakarta Sans, Inter, sans-serif';

  return (
    <svg viewBox={`0 0 ${dims.w} ${dims.h}`} role="img" aria-label={`Ativo ${dims.tag} ${dims.w}×${dims.h}`}>
      <rect width={dims.w} height={dims.h} fill={t.bg} />
      {variant === 'feed' && (
        <>
          {/* Peça do Skill Check: o Sinal lidera, no módulo de baixo (34% da peça) */}
          <SyntaxisSvgSymbolMark x={86} y={86} size={88} color={t.mark} />
          <rect x="86" y="226" width="500" height="62" rx="31" fill={t.pillBg} />
          <text x="114" y="268" fill={t.pillFg} fontFamily="IBM Plex Mono, monospace" fontSize="31" fontWeight="700">
            AVALIAÇÃO · 5 DIMENSÕES
          </text>
          <text x="86" y="408" fill={t.fg} fontFamily={sans} fontSize="88" fontWeight="800" letterSpacing="-1.5">
            Skill Check
          </text>
          <text x="86" y="506" fill={t.emphasis} fontFamily={sans} fontSize="88" fontWeight="800" letterSpacing="-1.5">
            Financeiro &amp; IA
          </text>
          <text x="86" y="580" fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="34">
            ANBIMA DU 252, Python auditável
          </text>
          <text x="86" y="626" fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="34">
            e SKILL.md aplicados à mesa.
          </text>
          <SocialPatternModule area={[0, 716, 1080, 364]} kind="sinal" scale={1.7} t={t} />
        </>
      )}
      {variant === 'og' && (
        <>
          {/* Prévia de link: título em duas linhas à esquerda, módulo na coluna da direita (31%) */}
          <SyntaxisSvgSymbolMark x={80} y={72} size={72} color={t.mark} />
          <text x="80" y="262" fill={t.fg} fontFamily={sans} fontSize="62" fontWeight="800" letterSpacing="-1">
            Finanças sem valor
          </text>
          <text x="80" y="338" fill={t.emphasis} fontFamily={sans} fontSize="62" fontWeight="800" letterSpacing="-1">
            de mercado? Valide.
          </text>
          <text x="80" y="420" fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="34">
            ANBIMA DU 252, Python auditável
          </text>
          <text x="80" y="466" fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="34">
            e SKILL.md aplicados à mesa.
          </text>
          <SocialPatternModule area={[830, 0, 370, 630]} kind="arranjo" scale={1.9} t={t} />
        </>
      )}
      {variant === 'cover' && (
        <>
          {/* Capa: texto no miolo que o celular mostra (90–730 px); módulo na coluna da direita */}
          <text x="110" y="128" fill={t.fg} fontFamily={sans} fontSize="44" fontWeight="800">
            Engenharia
          </text>
          <text x="110" y="180" fill={t.emphasis} fontFamily={sans} fontSize="44" fontWeight="800">
            Financeira &amp; IA
          </text>
          <text x="110" y="226" fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="22">
            Renda fixa DU 252 · Python · IA
          </text>
          <SocialPatternModule area={[560, 0, 260, 312]} kind="arranjo" scale={1} t={t} />
        </>
      )}
      {showSafeZones && variant === 'cover' && (
        <g>
          <rect
            x="90"
            y="18"
            width="640"
            height="276"
            fill="none"
            stroke={SYNTAXIS_PALETTE.lime[300]}
            strokeWidth="3"
            strokeDasharray="12 8"
          />
          <text
            x="104"
            y="44"
            fill={SYNTAXIS_PALETTE.lime[300]}
            fontFamily="IBM Plex Mono, monospace"
            fontSize="16"
            fontWeight="700"
          >
            ZONA SEGURA MOBILE 640×312
          </text>
        </g>
      )}
    </svg>
  );
}

/* ==========================================================================
   7. YOUTUBE — THUMBNAIL (1280×720) & BANNER CANAL (2560×1440)
   ========================================================================== */
export function SyntaxisYouTubeAssetSvg({
  variant,
  surface = 'ink',
  showSafeZones = false,
}: {
  variant: 'thumbnail' | 'banner';
  surface?: SyntaxisSocialSurface;
  showSafeZones?: boolean;
}) {
  const t = resolveSocialSurface(surface);

  if (variant === 'thumbnail') {
    return (
      <svg
        viewBox="0 0 1280 720"
        role="img"
        aria-label="Thumbnail YouTube 1280 por 720 — 12% a.a. que rende 11,85%?"
      >
        <rect width="1280" height="720" fill={t.bg} />

        <rect x="74" y="64" width="480" height="64" rx="32" fill={SYNTAXIS_PALETTE.lime[500]} />
        <text
          x="102"
          y="109"
          fill={SYNTAXIS_PALETTE.neutral.ink}
          fontFamily="IBM Plex Mono, monospace"
          fontSize="37"
          fontWeight="700"
        >
          RENDA FIXA · DU 252
        </text>

        <text
          x="74"
          y="258"
          fill={t.fg}
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
          fontSize="94"
          fontWeight="800"
          letterSpacing="-2"
        >
          12% ao ano
        </text>
        <text
          x="74"
          y="366"
          fill={t.emphasis}
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
          fontSize="94"
          fontWeight="800"
          letterSpacing="-2"
        >
          rende 11,85%?
        </text>
        <text x="74" y="458" fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="37">
          A conta que derruba analistas na mesa
        </text>

        <g transform="translate(860, 175)">
          <rect
            width="340"
            height="280"
            rx="28"
            fill={surface === 'chalk' ? SYNTAXIS_PALETTE.neutral.white : SYNTAXIS_INK_SCALE[900]}
            stroke={t.mark}
            strokeWidth="3"
          />
          <polyline
            fill="none"
            stroke={t.mark}
            strokeWidth="8"
            points="36,220 115,172 195,128 295,62"
          />
          <circle cx="295" cy="62" r="11" fill={t.mark} />
          <text
            x="36"
            y="252"
            fill={t.emphasis}
            fontFamily="IBM Plex Mono, monospace"
            fontSize="37"
            fontWeight="700"
          >
            252 × 248 DU
          </text>
        </g>

        <SyntaxisSvgSymbolMark x={74} y={544} size={96} color={t.mark} />

        {showSafeZones && (
          <g>
            <rect
              x="1080"
              y="608"
              width="160"
              height="74"
              rx="14"
              fill={SYNTAXIS_INK_SCALE[950]}
              stroke={SYNTAXIS_PALETTE.semantic.warning}
              strokeWidth="4"
            />
            <text
              x="1116"
              y="655"
              fill={SYNTAXIS_PALETTE.neutral.white}
              fontFamily="IBM Plex Mono, monospace"
              fontSize="28"
              fontWeight="700"
            >
              14:28
            </text>
          </g>
        )}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 2560 1440"
      role="img"
      aria-label="Banner de Canal YouTube 2560 por 1440 com zona universal 1546 por 423"
    >
      <rect width="2560" height="1440" fill={t.bg} />
      <SocialPatternModule area={[2080, 508, 480, 423]} kind="arranjo" scale={1.25} t={t} />

      <g transform="translate(560, 580)">
        <SyntaxisSvgSymbolMark x={0} y={10} size={150} color={t.mark} />
        <text
          x="196"
          y="96"
          fill={t.fg}
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
          fontSize="106"
          fontWeight="800"
          letterSpacing="-2"
        >
          Syntaxis
        </text>
        <text x="196" y="172" fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="44">
          Engenharia Financeira, Renda Fixa DU 252 &amp; Agentes de IA
        </text>
      </g>

      {showSafeZones && (
        <g>
          <rect
            x="507"
            y="508"
            width="1546"
            height="423"
            fill="none"
            stroke={SYNTAXIS_PALETTE.lime[500]}
            strokeWidth="6"
            strokeDasharray="24 14"
          />
          <rect x="527" y="454" width="670" height="52" rx="26" fill={SYNTAXIS_PALETTE.lime[500]} />
          <text
            x="556"
            y="489"
            fill={SYNTAXIS_PALETTE.neutral.ink}
            fontFamily="IBM Plex Mono, monospace"
            fontSize="26"
            fontWeight="700"
          >
            ZONA SEGURA UNIVERSAL 1546×423
          </text>
        </g>
      )}
    </svg>
  );
}
