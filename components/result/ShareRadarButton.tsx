'use client';

import { useState } from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SyntaxisButton,
  withAlpha,
} from '@syntaxis/antd-theme';
import { buildConstellation } from '@syntaxis/antd-theme/patterns';
import { CATEGORY_LABEL_SHORT, CLASSIFICATION_LABEL } from '@/content/relatorio';
import { track } from '@/lib/analytics/track';
import type { DimensaoDiagnostico } from '@/lib/diagnostico';
import type { Classification } from '@/lib/types';

const SIZE = 1080;
const CENTER_X = SIZE / 2;
const CENTER_Y = SIZE / 2 + 20;
const RADIUS = 300;
const FONT_DISPLAY = '"Plus Jakarta Sans Variable", "Plus Jakarta Sans", sans-serif';
const FONT_DATA = '"IBM Plex Mono", monospace';

export interface ShareRadarButtonProps {
  dimensoes: DimensaoDiagnostico[];
  classificacao: Classification;
}

function radarPoint(index: number, total: number, fraction: number) {
  const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
  return {
    x: CENTER_X + Math.cos(angle) * RADIUS * fraction,
    y: CENTER_Y + Math.sin(angle) * RADIUS * fraction,
  };
}

function polygon(ctx: CanvasRenderingContext2D, total: number, fraction: (i: number) => number) {
  ctx.beginPath();
  for (let i = 0; i < total; i++) {
    const p = radarPoint(i, total, fraction(i));
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.closePath();
}

/**
 * Card compartilhável (S7): superfície Ink fixa, Constelação viva (#02) como único pattern,
 * radar e classificação. A assinatura só recebe dimensoes/classificacao — nenhum dado de
 * contato do lead entra por construção (__tests__/share-radar-button.test.tsx).
 */
async function drawShareCard(
  canvas: HTMLCanvasElement,
  dimensoes: DimensaoDiagnostico[],
  classificacao: Classification,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = SIZE;
  canvas.height = SIZE;

  // Canvas não espera @font-face: sem isso a primeira geração sai em fonte de sistema.
  await Promise.all([
    document.fonts.load(`700 48px ${FONT_DISPLAY}`),
    document.fonts.load(`500 22px ${FONT_DATA}`),
  ]).catch(() => undefined);

  const { neutral, lime } = SYNTAXIS_PALETTE;
  ctx.fillStyle = neutral.ink;
  ctx.fillRect(0, 0, SIZE, SIZE);

  // Constelação viva — mesma geometria determinística do DS, discreta atrás do radar.
  const { nodes, edges } = buildConstellation({ width: SIZE, height: SIZE, seed: 11 });
  ctx.strokeStyle = neutral.chalk;
  for (const e of edges) {
    ctx.globalAlpha = e.opacity * 0.35;
    ctx.lineWidth = e.width;
    ctx.beginPath();
    ctx.moveTo(e.x1, e.y1);
    ctx.lineTo(e.x2, e.y2);
    ctx.stroke();
  }
  ctx.fillStyle = neutral.chalk;
  for (const n of nodes) {
    ctx.globalAlpha = 0.12 + 0.25 * n.z;
    ctx.fillRect(n.x - n.size / 4, n.y - n.size / 4, n.size / 2, n.size / 2);
  }
  ctx.globalAlpha = 1;

  // Anéis de referência
  ctx.strokeStyle = SYNTAXIS_INK_SCALE[700];
  ctx.lineWidth = 2;
  for (const f of [1 / 3, 2 / 3, 1]) {
    polygon(ctx, dimensoes.length, () => f);
    ctx.stroke();
  }

  // "Seu perfil" — Lime no escuro, como o radar do relatório.
  polygon(ctx, dimensoes.length, (i) => dimensoes[i].score);
  ctx.fillStyle = withAlpha(lime[500], 0.22);
  ctx.fill();
  ctx.strokeStyle = lime[500];
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.fillStyle = SYNTAXIS_INK_SCALE[300];
  ctx.font = `500 22px ${FONT_DATA}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  dimensoes.forEach((d, i) => {
    const p = radarPoint(i, dimensoes.length, 1.2);
    ctx.fillText(CATEGORY_LABEL_SHORT[d.category].toUpperCase(), p.x, p.y);
  });

  // Wordmark + classificação — sem nenhum dado de contato do lead.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = neutral.chalk;
  ctx.font = `700 48px ${FONT_DISPLAY}`;
  ctx.fillText('Syntaxis', 72, 120);
  ctx.fillStyle = SYNTAXIS_PALETTE.grove[100];
  ctx.font = `500 22px ${FONT_DATA}`;
  ctx.fillText('SKILL CHECK', 72, 160);

  ctx.fillStyle = neutral.chalk;
  ctx.font = `600 36px ${FONT_DISPLAY}`;
  ctx.fillText(`Classificação: ${CLASSIFICATION_LABEL[classificacao]}`, 72, SIZE - 80);
}

export function ShareRadarButton({ dimensoes, classificacao }: ShareRadarButtonProps) {
  const [status, setStatus] = useState<'idle' | 'gerando' | 'pronto'>('idle');

  async function handleShare() {
    setStatus('gerando');
    const canvas = document.createElement('canvas');
    await drawShareCard(canvas, dimensoes, classificacao);

    canvas.toBlob((blob) => {
      if (!blob) {
        setStatus('idle');
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'syntaxis-skill-check-radar.png';
      link.click();
      URL.revokeObjectURL(url);
      setStatus('pronto');
      // radar_shared (epico-21): só quando o download de fato conclui — o sinal real de uso.
      track('radar_shared', { classificacao });
      setTimeout(() => setStatus('idle'), 2000);
    }, 'image/png');
  }

  return (
    <SyntaxisButton variant="outline" onClick={handleShare} loading={status === 'gerando'}>
      {status === 'pronto' ? 'Imagem baixada!' : 'Compartilhar meu radar'}
    </SyntaxisButton>
  );
}
