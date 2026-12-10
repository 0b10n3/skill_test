'use client';
import { Download, FileCode2, ShieldCheck } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { SYNTAXIS_INK_SCALE, SYNTAXIS_PALETTE } from '../tokens/tokens';
import { BentoCard } from './BentoCard';
import { SyntaxisButton } from './SyntaxisButton';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';

export type SyntaxisSocialPlatform =
  | 'instagram'
  | 'newsletter'
  | 'linkedin'
  | 'facebook'
  | 'youtube';

export type SyntaxisSocialSurface = 'deepForest' | 'ink' | 'chalk';
/** Patterns da marca nas peças: #01 Fronteira (padrão), #02 Constelação, #03 Eco do S. */
export type SyntaxisSocialPatternKind = 'frontier' | 'constellation' | 'echo';

export interface SyntaxisSocialFrameProps {
  platform: SyntaxisSocialPlatform;
  title: string;
  subtitle?: string;
  dimensionsLabel: string;
  widthPx: number;
  heightPx: number;
  fileSlug: string;
  showSafeZones?: boolean;
  headerActions?: ReactNode;
  footerExtra?: ReactNode;
  children: ReactNode;
}

const PLATFORM_META: Record<SyntaxisSocialPlatform, { label: string }> = {
  instagram: { label: 'Instagram' },
  newsletter: { label: 'Email · Substack' },
  linkedin: { label: 'LinkedIn' },
  facebook: { label: 'Facebook' },
  youtube: { label: 'YouTube' },
};

export function serializeSvgForExport(svgEl: SVGSVGElement): string {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  if (!clone.getAttribute('xmlns')) {
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  }
  const serializer = new XMLSerializer();
  return `<?xml version="1.0" encoding="UTF-8"?>\n${serializer.serializeToString(clone)}`;
}

function triggerDownloadUrl(url: string, fileName: string): void {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.style.display = 'none';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
}

export function downloadSocialSvg(svgEl: SVGSVGElement, fileName: string): boolean {
  try {
    const svgText = serializeSvgForExport(svgEl);
    if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
      const objectUrl = URL.createObjectURL(blob);
      triggerDownloadUrl(objectUrl, fileName);
      setTimeout(() => URL.revokeObjectURL?.(objectUrl), 1500);
      return true;
    }
    return Boolean(svgText);
  } catch {
    return false;
  }
}

export async function downloadSocialPng(
  svgEl: SVGSVGElement,
  widthPx: number,
  heightPx: number,
  fileName: string,
): Promise<boolean> {
  try {
    if (
      typeof document === 'undefined' ||
      typeof URL === 'undefined' ||
      typeof URL.createObjectURL !== 'function'
    ) {
      return false;
    }
    const svgText = serializeSvgForExport(svgEl);
    const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);

    const canvas = document.createElement('canvas');
    canvas.width = widthPx;
    canvas.height = heightPx;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      URL.revokeObjectURL(svgUrl);
      return false;
    }

    await new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, widthPx, heightPx);
        resolve();
      };
      img.onerror = () => reject(new Error('svg-load-failed'));
      img.src = svgUrl;
    });

    const pngDataUrl = canvas.toDataURL('image/png');
    triggerDownloadUrl(pngDataUrl, fileName);
    URL.revokeObjectURL(svgUrl);
    return true;
  } catch {
    return false;
  }
}

/**
 * Moldura Bento padrão do Kit Social Media & Newsletter Syntaxis:
 * - Exibe dimensões canônicas, indicador de Safe Zone ativa e preview responsivo do SVG.
 * - Exporta o ativo vetorial diretamente em SVG ou rasterizado nas dimensões exatas em PNG.
 */
export function SyntaxisSocialFrame({
  platform,
  title,
  subtitle,
  dimensionsLabel,
  widthPx,
  heightPx,
  fileSlug,
  showSafeZones = false,
  headerActions,
  footerExtra,
  children,
}: SyntaxisSocialFrameProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [exportStatus, setExportStatus] = useState<string>('');

  const platformInfo = PLATFORM_META[platform];

  const handleExportSvg = () => {
    const svgEl = stageRef.current?.querySelector('svg');
    if (!svgEl) return;
    const ok = downloadSocialSvg(svgEl, `${fileSlug}.svg`);
    setExportStatus(
      ok
        ? `SVG "${fileSlug}.svg" (${dimensionsLabel}) preparado para download.`
        : `Não foi possível exportar "${fileSlug}.svg" neste ambiente.`,
    );
  };

  const handleExportPng = async () => {
    const svgEl = stageRef.current?.querySelector('svg');
    if (!svgEl) return;
    const ok = await downloadSocialPng(svgEl, widthPx, heightPx, `${fileSlug}.png`);
    setExportStatus(
      ok
        ? `PNG "${fileSlug}.png" (${widthPx}×${heightPx}) exportado.`
        : `Exportação PNG (${widthPx}×${heightPx}) requer canvas completo no navegador.`,
    );
  };

  return (
    <BentoCard
      as="article"
      surface={isDark ? 'ink' : 'white'}
      radius="xl"
      padding="md"
      eyebrow={`${platformInfo.label} · ${dimensionsLabel}`}
      headerExtra={
        <div style={{ display: 'inline-flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.35rem' }}>
          {showSafeZones && (
            <SyntaxisTag tone="lime" mono icon={<ShieldCheck size={11} />}>
              Safe Zones
            </SyntaxisTag>
          )}
          {headerActions}
        </div>
      }
    >
      <div style={{ display: 'grid', gap: '0.25rem' }}>
        <h2 className="stx-heading" style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600 }}>
          {title}
        </h2>
        {subtitle && (
          <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--stx-muted-fg)', lineHeight: 1.45 }}>
            {subtitle}
          </p>
        )}
      </div>

      {/* Palco vetorial responsivo mantendo proporção exata do viewBox */}
      <div
        ref={stageRef}
        className="stx-social-svg-stage"
        style={{
          borderRadius: 'var(--stx-radius-lg)',
          overflow: 'hidden',
          border: `1px solid ${isDark ? SYNTAXIS_INK_SCALE[700] : SYNTAXIS_PALETTE.neutral.mist}`,
          backgroundColor: SYNTAXIS_PALETTE.forest[900],
        }}
      >
        {children}
      </div>

      {footerExtra}

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
          paddingBlockStart: '0.25rem',
          borderBlockStart: '1px solid var(--stx-border)',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
          <SyntaxisButton
            variant="outline"
            size="sm"
            leadingIcon={<FileCode2 size={14} />}
            onClick={handleExportSvg}
          >
            Exportar SVG
          </SyntaxisButton>
          <SyntaxisButton
            variant="cta-lime"
            size="sm"
            leadingIcon={<Download size={14} />}
            onClick={() => void handleExportPng()}
          >
            Exportar PNG ({widthPx}×{heightPx})
          </SyntaxisButton>
        </div>

        <span
          role="status"
          aria-live="polite"
          style={{
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.72rem',
            color: 'var(--stx-muted-fg)',
          }}
        >
          {exportStatus || `Arquivo: ${fileSlug}`}
        </span>
      </div>
    </BentoCard>
  );
}
