'use client';
import { SYNTAXIS_SYMBOL_GEOMETRY } from '../brand/SyntaxisSymbol';
import { SYNTAXIS_INK_SCALE, SYNTAXIS_PALETTE } from '../tokens/tokens';
import {
  type SyntaxisSocialPatternKind,
  type SyntaxisSocialSurface,
} from './SyntaxisSocialFrame';
import {
  SyntaxisConstellationLayer,
  SyntaxisFrontierLayer,
  SyntaxisSymbolEchoLayer,
} from './SyntaxisVisualPatterns';

interface SurfaceTokens {
  bg: string;
  fg: string;
  mutedFg: string;
  accent: string;
  patternStroke: string;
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

/** Opacidade do pattern por tipo: a Fronteira tem massa sólida, então entra mais leve. */
const SOCIAL_PATTERN_OPACITY: Record<SyntaxisSocialPatternKind, number> = {
  frontier: 0.3,
  constellation: 0.75,
  echo: 0.7,
};

/**
 * Fundo das peças sociais com os MESMOS patterns do Épico 06 (camadas de
 * `SyntaxisVisualPatterns`), desenhados no tamanho real da peça. Sem Lime no
 * pattern (DESIGN.md §6.7). #01 Fronteira é o padrão: as peças têm o texto na
 * metade de baixo, então a massa vira um filete nos 4% inferiores e só as colunas
 * (a 30%) sobem atrás do texto — a massa sólida nunca fica sob a tipografia. No #03 o glifo fica no canto final,
 * inteiro (o logo não é cortado).
 */
function SocialBackgroundPattern({
  width,
  height,
  pattern,
  color,
  opacityScale = 1,
}: {
  width: number;
  height: number;
  pattern: SyntaxisSocialPatternKind;
  color: string;
  opacityScale?: number;
}) {
  const unit = Math.min(width, height) * 0.09;
  return (
    <g opacity={SOCIAL_PATTERN_OPACITY[pattern] * opacityScale}>
      {pattern === 'frontier' && (
        <SyntaxisFrontierLayer width={width} height={height} color={color} baseline={0.96} reach={0.36} depth={0.04} />
      )}
      {pattern === 'constellation' && <SyntaxisConstellationLayer width={width} height={height} color={color} />}
      {pattern === 'echo' && (
        <SyntaxisSymbolEchoLayer
          width={width}
          height={height}
          color={color}
          unit={unit}
          cx={width - 2.2 * unit}
          cy={height - 2.2 * unit}
        />
      )}
    </g>
  );
}

/** Avatar: o eco irradia do próprio símbolo da peça (glifo = 57,43% da caixa). */
function AvatarEcho({ box, x, size, color }: { box: number; x: number; size: number; color: string }) {
  return (
    <g opacity={0.6}>
      <SyntaxisSymbolEchoLayer
        width={box}
        height={box}
        color={color}
        showGlyph={false}
        cx={x + size / 2}
        cy={x + size / 2}
        unit={(size * SYNTAXIS_SYMBOL_GEOMETRY.glyphToBoxRatio) / 3}
      />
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
      <AvatarEcho box={1080} x={230} size={620} color={t.patternStroke} />
      <rect
        x="36"
        y="36"
        width="1008"
        height="1008"
        rx={rounded ? 156 : 0}
        fill="none"
        stroke={SYNTAXIS_PALETTE.lime[500]}
        strokeOpacity={0.18}
        strokeWidth="3"
      />
      <SyntaxisSvgSymbolMark
        x={230}
        y={230}
        size={620}
        color={surface === 'chalk' ? SYNTAXIS_PALETTE.forest[500] : SYNTAXIS_PALETTE.lime[500]}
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
  pattern?: SyntaxisSocialPatternKind;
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
  pattern = 'frontier',
  showSafeZones = false,
}: SyntaxisInstagramTriptychSvgProps) {
  const t = resolveSocialSurface(surface);
  const cfg = TRIPTYCH_DATA[panel];
  const clipId = `stx-triptych-clip-${panel}`;

  return (
    <svg
      viewBox="0 0 1080 1350"
      role="img"
      data-stx-triptych-contours="continuous"
      aria-label={`Post Instagram Tríptico ${cfg.eyebrow} — ${cfg.headline}`}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="0" width="1080" height="1160" />
        </clipPath>
      </defs>

      <rect width="1080" height="1350" fill={t.bg} />

      {/* Um só desenho de 3240 px atravessa os 3 posts fixados: cada post mostra o seu terço */}
      <g clipPath={`url(#${clipId})`}>
        <g transform={`translate(${-cfg.index * 1080}, 0)`}>
          <SocialBackgroundPattern width={3240} height={1160} pattern={pattern} color={t.patternStroke} />
        </g>
      </g>

      {/* Top rule + Eyebrow */}
      <line x1="68" y1="84" x2="1012" y2="84" stroke={t.fg} strokeOpacity={0.22} strokeWidth="2" />
      <text
        x="68"
        y="128"
        fill={t.mutedFg}
        fontFamily="IBM Plex Mono, monospace"
        fontSize="26"
        fontWeight="600"
        letterSpacing="4"
      >
        {cfg.eyebrow}
      </text>

      {/* Headline & Copy */}
      <text
        x="68"
        y="690"
        fill={t.fg}
        fontFamily="Plus Jakarta Sans, Inter, sans-serif"
        fontSize="112"
        fontWeight="700"
        letterSpacing="-2.5"
      >
        {cfg.headline}
      </text>

      <text x="68" y="772" fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="34" fontWeight="400">
        {cfg.line1}
      </text>
      <text x="68" y="822" fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="34" fontWeight="400">
        {cfg.line2}
      </text>
      <text x="68" y="872" fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="34" fontWeight="400">
        {cfg.line3}
      </text>

      {/* CTA Pílula no 3º painel (Assine pelo link na bio ->) */}
      {cfg.hasCta && (
        <g transform="translate(68, 938)">
          <rect width="465" height="92" rx="46" fill={t.pillBg} />
          <text
            x="40"
            y="57"
            fill={t.pillFg}
            fontFamily="Plus Jakarta Sans, Inter, sans-serif"
            fontSize="30"
            fontWeight="700"
          >
            Assine pelo link na bio →
          </text>
        </g>
      )}

      {/* Rodapé claro oficial @syntaxis + símbolo 3M × 3M */}
      <rect x="0" y="1160" width="1080" height="190" fill={SYNTAXIS_PALETTE.neutral.white} />
      <text
        x="68"
        y="1268"
        fill={SYNTAXIS_PALETTE.neutral.ink}
        fontFamily="IBM Plex Mono, monospace"
        fontSize="36"
        fontWeight="600"
      >
        @syntaxis
      </text>
      <SyntaxisSvgSymbolMark x={944} y={1208} size={86} color={SYNTAXIS_PALETTE.forest[500]} />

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
  pattern?: SyntaxisSocialPatternKind;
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

export function SyntaxisInstagramEditorialCardSvg({
  variant,
  surface = 'ink',
  pattern = 'frontier',
  showSafeZones = false,
}: SyntaxisInstagramEditorialCardSvgProps) {
  const t = resolveSocialSurface(surface);
  const cfg = EDITORIAL_CARDS[variant];
  const baseLineY = cfg.titleLines.length === 2 ? 930 : 840;

  return (
    <svg
      viewBox="0 0 1080 1350"
      role="img"
      aria-label={`Card Instagram ${cfg.series}: ${cfg.titleLines.join(' ')}`}
    >
      <rect width="1080" height="1350" fill={t.bg} />
      <SocialBackgroundPattern width={1080} height={1350} pattern={pattern} color={t.patternStroke} />

      {/* Top Meta */}
      <text
        x="72"
        y="108"
        fill={t.mutedFg}
        fontFamily="IBM Plex Mono, monospace"
        fontSize="24"
        fontWeight="600"
        letterSpacing="3"
      >
        {cfg.series}
      </text>
      <text
        x="930"
        y="108"
        fill={t.mutedFg}
        fontFamily="IBM Plex Mono, monospace"
        fontSize="24"
        fontWeight="600"
      >
        {cfg.page}
      </text>

      {/* Visual Didático Matemático no Terço Superior/Central */}
      {cfg.chartKind === 'exp' && (
        <g transform="translate(88, 210)">
          <line
            x1="0"
            y1="56"
            x2="890"
            y2="56"
            stroke={SYNTAXIS_PALETTE.lime[300]}
            strokeDasharray="10 8"
            strokeWidth="2.5"
            strokeOpacity={0.7}
          />
          <text
            x="640"
            y="36"
            fill={SYNTAXIS_PALETTE.lime[300]}
            fontFamily="IBM Plex Mono, monospace"
            fontSize="26"
            fontWeight="600"
          >
            e = 2,71828...
          </text>
          <path
            d="M 20 340 C 120 175, 310 72, 870 58"
            fill="none"
            stroke={SYNTAXIS_PALETTE.grove[300]}
            strokeWidth="6"
          />
          {[
            [20, 340],
            [155, 195],
            [310, 115],
            [520, 74],
            [740, 62],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="9" fill={SYNTAXIS_PALETTE.lime[500]} />
          ))}
        </g>
      )}

      {cfg.chartKind === 'linear-vs-exp' && (
        <g transform="translate(88, 220)">
          <line
            x1="20"
            y1="340"
            x2="860"
            y2="70"
            stroke={SYNTAXIS_PALETTE.lime[500]}
            strokeWidth="5"
          />
          <path
            d="M 20 340 Q 480 275 860 70"
            fill="none"
            stroke={SYNTAXIS_PALETTE.grove[300]}
            strokeWidth="5"
          />
          <circle cx="20" cy="340" r="10" fill={SYNTAXIS_PALETTE.lime[500]} />
          <circle cx="860" cy="70" r="10" fill={SYNTAXIS_PALETTE.lime[500]} />
          <text
            x="240"
            y="182"
            fill={SYNTAXIS_PALETTE.lime[300]}
            fontFamily="IBM Plex Mono, monospace"
            fontSize="24"
          >
            Taxa linear (aprox.)
          </text>
          <text
            x="490"
            y="290"
            fill={SYNTAXIS_PALETTE.grove[300]}
            fontFamily="IBM Plex Mono, monospace"
            fontSize="24"
          >
            Capitalização composta (DU 252)
          </text>
        </g>
      )}

      {cfg.chartKind === 'calendar' && (
        <g transform="translate(88, 200)">
          {['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'].map((day, idx) => (
            <text
              key={day}
              x={idx * 126 + 34}
              y="26"
              fill={t.mutedFg}
              fontFamily="IBM Plex Mono, monospace"
              fontSize="22"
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
                x={col * 126}
                y={row * 86 + 52}
                width="108"
                height="72"
                rx="12"
                fill={
                  isActive
                    ? SYNTAXIS_PALETTE.lime[500]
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
        <g transform="translate(88, 220)">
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
            fill={SYNTAXIS_PALETTE.lime[300]}
            fontFamily="IBM Plex Mono, monospace"
            fontSize="28"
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
            fontSize="28"
          >
            126 Dias Úteis · Tabela ANBIMA DU 252
          </text>
        </g>
      )}

      {/* Eyebrow contextual acima da headline */}
      {cfg.eyebrowNote && (
        <text
          x="72"
          y={baseLineY - 58}
          fill={SYNTAXIS_PALETTE.lime[300]}
          fontFamily="IBM Plex Mono, monospace"
          fontSize="24"
          fontWeight="600"
          letterSpacing="3"
        >
          {cfg.eyebrowNote}
        </text>
      )}

      {/* Título Editorial */}
      {cfg.titleLines.map((line, idx) => (
        <text
          key={idx}
          x="72"
          y={baseLineY + idx * 82}
          fill={t.fg}
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
          fontSize="68"
          fontWeight="700"
          letterSpacing="-1.4"
        >
          {line}
        </text>
      ))}

      {/* Subtítulo */}
      <text x="72" y="1142" fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="31">
        {cfg.caption}
      </text>

      {/* Rodapé Syntaxis / ARRASTE -> */}
      <line x1="72" y1="1210" x2="1008" y2="1210" stroke={t.fg} strokeOpacity={0.18} strokeWidth="2" />
      <text
        x="72"
        y="1272"
        fill={t.fg}
        fontFamily="Plus Jakarta Sans, Inter, sans-serif"
        fontSize="32"
        fontWeight="700"
      >
        Syntaxis
      </text>
      <text
        x="824"
        y="1272"
        fill={SYNTAXIS_PALETTE.lime[300]}
        fontFamily="IBM Plex Mono, monospace"
        fontSize="26"
        fontWeight="700"
      >
        ARRASTE →
      </text>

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
  pattern?: SyntaxisSocialPatternKind;
  showSafeZones?: boolean;
}

export function SyntaxisVerticalReelShortSvg({
  platform,
  surface = 'ink',
  pattern = 'frontier',
  showSafeZones = false,
}: SyntaxisVerticalReelShortSvgProps) {
  const t = resolveSocialSurface(surface);
  const label = platform === 'youtube' ? 'YOUTUBE SHORTS · 9:16' : 'INSTAGRAM REELS · 9:16';

  return (
    <svg viewBox="0 0 1080 1920" role="img" aria-label={`Capa vertical ${label}`}>
      <rect width="1080" height="1920" fill={t.bg} />
      <SocialBackgroundPattern width={1080} height={1920} pattern={pattern} color={t.patternStroke} />

      {/* Zona Segura Central */}
      <g transform="translate(88, 390)">
        <rect width="380" height="58" rx="29" fill={SYNTAXIS_PALETTE.lime[500]} />
        <text
          x="28"
          y="38"
          fill={SYNTAXIS_PALETTE.neutral.ink}
          fontFamily="IBM Plex Mono, monospace"
          fontSize="23"
          fontWeight="700"
        >
          {label}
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
          fill={SYNTAXIS_PALETTE.lime[300]}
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
          fill={SYNTAXIS_PALETTE.lime[300]}
          fontFamily="IBM Plex Mono, monospace"
          fontSize="30"
          fontWeight="600"
        >
          (1 + 0,14)^(126 / 252) - 1 = 6,77%
        </text>
        <text x="36" y="568" fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="26">
          Diferença de R$ 2,3 mil por milhão alocado
        </text>

        <g transform="translate(0, 660)">
          <rect width="420" height="84" rx="42" fill={t.pillBg} />
          <text
            x="38"
            y="52"
            fill={t.pillFg}
            fontFamily="Plus Jakarta Sans, Inter, sans-serif"
            fontSize="28"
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
  pattern?: SyntaxisSocialPatternKind;
  showSafeZones?: boolean;
}

export function SyntaxisNewsletterHeaderSvg({
  surface = 'ink',
  pattern = 'frontier',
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
      <SocialBackgroundPattern width={1200} height={240} pattern={pattern} color={t.patternStroke} />

      {/* Símbolo oficial 3M × 3M centralizado */}
      <SyntaxisSvgSymbolMark
        x={548}
        y={64}
        size={104}
        color={surface === 'chalk' ? SYNTAXIS_PALETTE.forest[500] : SYNTAXIS_PALETTE.lime[500]}
      />

      {/* Filete inferior Lime-500 contínuo */}
      <rect x="0" y="230" width="1200" height="10" fill={SYNTAXIS_PALETTE.lime[500]} />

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
      <AvatarEcho box={400} x={88} size={224} color={t.patternStroke} />
      <SyntaxisSvgSymbolMark
        x={88}
        y={88}
        size={224}
        color={surface === 'chalk' ? SYNTAXIS_PALETTE.forest[500] : SYNTAXIS_PALETTE.lime[500]}
      />
    </svg>
  );
}

export function SyntaxisLinkedInBannerSvg({
  variant,
  surface = 'ink',
  pattern = 'frontier',
  showSafeZones = false,
}: {
  variant: 'company' | 'personal';
  surface?: SyntaxisSocialSurface;
  pattern?: SyntaxisSocialPatternKind;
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
      <SocialBackgroundPattern width={w} height={h} pattern={pattern} color={t.patternStroke} />

      <g transform={`translate(${variant === 'company' ? 429 : 480}, ${variant === 'company' ? 91 : 146})`}>
        <text
          x="0"
          y="0"
          fill={t.fg}
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
          fontSize={variant === 'company' ? 46 : 52}
          fontWeight="700"
        >
          {variant === 'company'
            ? 'Syntaxis · Engenharia Financeira & IA'
            : 'Silvano Junior · Syntaxis Lab'}
        </text>
        <text
          x="0"
          y={variant === 'company' ? 56 : 58}
          fill={SYNTAXIS_PALETTE.grove[300]}
          fontFamily="IBM Plex Mono, monospace"
          fontSize={variant === 'company' ? 25 : 26}
          fontWeight="600"
        >
          {variant === 'company'
            ? 'ANBIMA DU 252 · PYTHON AUDITÁVEL · SKILLS PARA LLMs'
            : 'Rigor científico na mesa de operações · Newsletter Ficha, cartão, celular'}
        </text>
      </g>

      <rect x="0" y={h - 6} width={w} height="6" fill={SYNTAXIS_PALETTE.lime[500]} />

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
    eyebrow: 'CARROSSEL PDF · ANBIMA DU 252',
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
    code: 'assert round(equivalent_cdb(96.0, 0.225), 2) == 123.87',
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
  pattern = 'frontier',
  showSafeZones = false,
}: {
  slideIndex: number;
  surface?: SyntaxisSocialSurface;
  pattern?: SyntaxisSocialPatternKind;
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
      <SocialBackgroundPattern width={1080} height={1350} pattern={pattern} color={t.patternStroke} />

      <text
        x="76"
        y="112"
        fill={SYNTAXIS_PALETTE.lime[300]}
        fontFamily="IBM Plex Mono, monospace"
        fontSize="26"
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
        fontSize="28"
        fontWeight="700"
      >
        {slide.step}
      </text>

      <text
        x="76"
        y="360"
        fill={t.fg}
        fontFamily="Plus Jakarta Sans, Inter, sans-serif"
        fontSize="74"
        fontWeight="700"
        letterSpacing="-1.5"
      >
        {slide.title.slice(0, 26)}
      </text>
      {slide.title.length > 26 && (
        <text
          x="76"
          y="452"
          fill={t.fg}
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
          fontSize="74"
          fontWeight="700"
          letterSpacing="-1.5"
        >
          {slide.title.slice(26).trim()}
        </text>
      )}

      <text x="76" y="575" fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="34">
        {slide.body.slice(0, 52)}
      </text>
      {slide.body.length > 52 && (
        <text x="76" y="628" fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="34">
          {slide.body.slice(52).trim()}
        </text>
      )}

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
      <text
        x="116"
        y="844"
        fill={SYNTAXIS_PALETTE.lime[300]}
        fontFamily="IBM Plex Mono, monospace"
        fontSize="27"
        fontWeight="600"
      >
        {slide.code}
      </text>

      <line x1="76" y1="1185" x2="1004" y2="1185" stroke={t.fg} strokeOpacity={0.2} strokeWidth="2" />
      <SyntaxisSvgSymbolMark x={76} y={1212} size={64} color={SYNTAXIS_PALETTE.lime[500]} />
      <text
        x="156"
        y="1256"
        fill={t.fg}
        fontFamily="Plus Jakarta Sans, Inter, sans-serif"
        fontSize="30"
        fontWeight="700"
      >
        Syntaxis
      </text>
      <text
        x="826"
        y="1256"
        fill={SYNTAXIS_PALETTE.lime[300]}
        fontFamily="IBM Plex Mono, monospace"
        fontSize="26"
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
  pattern = 'frontier',
  showSafeZones = false,
}: {
  variant: 'feed' | 'og' | 'cover';
  surface?: SyntaxisSocialSurface;
  pattern?: SyntaxisSocialPatternKind;
  showSafeZones?: boolean;
}) {
  const t = resolveSocialSurface(surface);
  const dims =
    variant === 'feed'
      ? { w: 1080, h: 1080, tag: 'SKILL CHECK · DIAGNÓSTICO GRATUITO', title: 'Skill Check Financeiro & IA' }
      : variant === 'og'
        ? { w: 1200, h: 630, tag: 'SYNTAXIS · RENDA FIXA E IA', title: 'Finanças sem Valor de Mercado? Valide.' }
        : { w: 820, h: 312, tag: 'RENDA FIXA · PYTHON · IA', title: 'Syntaxis · Engenharia Financeira' };

  return (
    <svg viewBox={`0 0 ${dims.w} ${dims.h}`} role="img" aria-label={`Ativo Facebook ${variant} (${dims.w}×${dims.h})`}>
      <rect width={dims.w} height={dims.h} fill={t.bg} />
      <SocialBackgroundPattern width={dims.w} height={dims.h} pattern={pattern} color={t.patternStroke} />

      <g transform={`translate(${Math.round(dims.w * 0.08)}, ${Math.round(dims.h * 0.24)})`}>
        {/* Eyebrow de peça social: grove.300 no escuro, nunca Lime (o Lime da peça é o símbolo/CTA). */}
        <text
          x="0"
          y="29"
          fill={SYNTAXIS_PALETTE.grove[300]}
          fontFamily="IBM Plex Mono, monospace"
          fontSize="19"
          fontWeight="700"
          letterSpacing="1.5"
        >
          {dims.tag}
        </text>
        <text
          x="0"
          y={variant === 'cover' ? 112 : 148}
          fill={t.fg}
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
          fontSize={variant === 'cover' ? 42 : variant === 'og' ? 54 : 68}
          fontWeight="700"
        >
          {dims.title}
        </text>
        <text
          x="0"
          y={variant === 'cover' ? 162 : 214}
          fill={t.mutedFg}
          fontFamily="Inter, sans-serif"
          fontSize={variant === 'cover' ? 22 : 28}
        >
          ANBIMA DU 252, Python auditável e SKILL.md aplicados à mesa.
        </text>
      </g>

      <SyntaxisSvgSymbolMark
        x={dims.w - (variant === 'cover' ? 116 : 144)}
        // Na capa, o símbolo vai ao canto superior: a base é do avatar e do texto.
        y={variant === 'cover' ? 36 : dims.h - 140}
        size={variant === 'cover' ? 76 : 96}
        color={SYNTAXIS_PALETTE.lime[500]}
      />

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
  pattern = 'frontier',
  showSafeZones = false,
}: {
  variant: 'thumbnail' | 'banner';
  surface?: SyntaxisSocialSurface;
  pattern?: SyntaxisSocialPatternKind;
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
        <SocialBackgroundPattern width={1280} height={720} pattern={pattern} color={t.patternStroke} />

        <rect x="74" y="72" width="350" height="52" rx="26" fill={SYNTAXIS_PALETTE.lime[500]} />
        <text
          x="102"
          y="106"
          fill={SYNTAXIS_PALETTE.neutral.ink}
          fontFamily="IBM Plex Mono, monospace"
          fontSize="24"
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
          fill={SYNTAXIS_PALETTE.lime[300]}
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
          fontSize="94"
          fontWeight="800"
          letterSpacing="-2"
        >
          rende 11,85%?
        </text>
        <text x="74" y="454" fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="34">
          A conta que derruba analistas na mesa
        </text>

        <g transform="translate(860, 175)">
          <rect
            width="340"
            height="280"
            rx="28"
            fill={surface === 'chalk' ? SYNTAXIS_PALETTE.neutral.white : SYNTAXIS_INK_SCALE[900]}
            stroke={SYNTAXIS_PALETTE.lime[500]}
            strokeWidth="3"
          />
          <polyline
            fill="none"
            stroke={SYNTAXIS_PALETTE.lime[500]}
            strokeWidth="8"
            points="36,220 115,172 195,128 295,62"
          />
          <circle cx="295" cy="62" r="11" fill={SYNTAXIS_PALETTE.lime[500]} />
          <text
            x="36"
            y="252"
            fill={SYNTAXIS_PALETTE.lime[300]}
            fontFamily="IBM Plex Mono, monospace"
            fontSize="24"
            fontWeight="700"
          >
            DU 252 vs 248 DU
          </text>
        </g>

        <SyntaxisSvgSymbolMark x={74} y={544} size={96} color={SYNTAXIS_PALETTE.lime[500]} />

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
      <SocialBackgroundPattern width={2560} height={1440} pattern={pattern} color={t.patternStroke} />

      <g transform="translate(560, 580)">
        <SyntaxisSvgSymbolMark x={0} y={10} size={150} color={SYNTAXIS_PALETTE.lime[500]} />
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
        <text x="196" y="168" fill={t.mutedFg} fontFamily="Inter, sans-serif" fontSize="40">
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
