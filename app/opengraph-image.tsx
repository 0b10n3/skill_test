import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import tokens from '@/design/tokens.json';

export const runtime = 'nodejs';
export const alt = 'Syntaxis Skill Check — Descubra seu nível técnico em finanças';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const { color } = tokens;

/** woff do repo (public/fonts): o Satori não lê woff2, e o build não busca fonte na rede. */
function loadFont(file: string): Buffer {
  return readFileSync(path.join(process.cwd(), 'public/fonts', file));
}

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
        gap: 24,
        padding: 96,
        backgroundColor: color.neutral.ink.$value,
      }}
    >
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
