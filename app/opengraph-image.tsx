import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { buildFrontier } from '@syntaxis/antd-theme/patterns';
import tokens from '@/design/tokens.json';

export const runtime = 'nodejs';
export const alt = 'Syntaxis Skill Check — Descubra seu nível técnico em finanças';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const { color } = tokens;
const SOCIAL = tokens.pattern.frontier.social;

/** woff do repo (public/fonts): o Satori não lê woff2, e o build não busca fonte na rede. */
function loadFont(file: string): Buffer {
  return readFileSync(path.join(process.cwd(), 'public/fonts', file));
}

/**
 * #01 Fronteira no preset da peça social (DESIGN.md §6.5): massa em filete na base, colunas
 * sobem. Mesma geometria do design system, em SVG embutido (o Satori só aceita data URI).
 */
function frontierDataUri(width: number, height: number): string {
  const f = buildFrontier({
    width,
    height,
    baseline: SOCIAL.baseline.$value,
    reach: SOCIAL.reach.$value,
    depth: SOCIAL.depth.$value,
  });
  const ink = color.neutral.ink.$value;
  const line = (c: (typeof f.columns)[number], y1: number, stroke: string) =>
    `<line x1="${c.x}" x2="${c.x}" y1="${y1}" y2="${c.y2}" stroke="${stroke}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" opacity="${SOCIAL.opacity.$value}">
<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}">
<rect width="${width}" height="${height}" fill="${color.neutral.white.$value}"/>
<g stroke-width="${f.stroke}">${f.columns
    .filter((c) => !c.up)
    .map((c) => line(c, c.y1, ink))
    .join('')}</g>
</mask>
<g fill="${color.grove['300'].$value}" stroke-width="${f.stroke}">
<rect y="${f.baseline}" width="${width}" height="${height - f.baseline}" mask="url(#m)"/>
${f.columns
  .filter((c) => c.up)
  .map((c) => line(c, c.y1 + 1, color.grove['300'].$value))
  .join('')}
</g></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
        gap: 24,
        padding: '0 96px 120px',
        backgroundColor: color.neutral.ink.$value,
      }}
    >
      <img
        src={frontierDataUri(size.width, 260)}
        width={size.width}
        height={260}
        alt=""
        style={{ position: 'absolute', left: 0, bottom: 0 }}
      />
      <div
        style={{
          display: 'flex',
          fontFamily: 'Inter',
          fontSize: 26,
          letterSpacing: 4,
          textTransform: 'uppercase',
          color: color.grove['100'].$value,
        }}
      >
        Syntaxis Skill Check
      </div>
      <div
        style={{
          display: 'flex',
          fontFamily: 'Plus Jakarta Sans',
          fontWeight: 700,
          fontSize: 64,
          lineHeight: 1.1,
          letterSpacing: '-0.02em',
          color: color.neutral.chalk.$value,
          maxWidth: 900,
        }}
      >
        Descubra seu nível técnico em finanças em alguns minutos
      </div>
      <div
        style={{
          display: 'flex',
          fontFamily: 'Inter',
          fontSize: 28,
          color: color.neutral.mint.$value,
        }}
      >
        10–15 min · 15 perguntas · múltipla escolha
      </div>
    </div>,
    {
      ...size,
      fonts: [
        {
          name: 'Plus Jakarta Sans',
          data: loadFont('plus-jakarta-sans-700.woff'),
          weight: 700,
          style: 'normal',
        },
        { name: 'Inter', data: loadFont('inter-400.woff'), weight: 400, style: 'normal' },
      ],
    },
  );
}
