'use client';
import { Check, Copy, Maximize2 } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { SyntaxisSymbol } from '../brand/SyntaxisSymbol';
import {
  SYNTAXIS_PALETTE,
  withAlpha,
} from '../tokens/tokens';
import { BentoCard, type BentoCardProps } from './BentoCard';
import { SyntaxisButton } from './SyntaxisButton';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';
import { SyntaxisPatternSymbolEcho } from './SyntaxisVisualPatterns';

export interface SyntaxisCertificateCardProps {
  id: string;
  courseName: string;
  studentName: string;
  workloadSummary: string;
  issuedAt: string;
  verificationCode: string;
  onInspect: () => void;
  onCopyCode?: (code: string) => void;
  colSpan?: BentoCardProps['colSpan'];
  style?: CSSProperties;
}

/**
 * Credencial verificável Syntaxis sobre superfície Deep Forest + Eco do S #03 (momento de marca)
 * e símbolo oficial 3M × 3M intocado.
 */
export function SyntaxisCertificateCard({
  courseName,
  studentName,
  workloadSummary,
  issuedAt,
  verificationCode,
  onInspect,
  onCopyCode,
  colSpan,
  style,
}: SyntaxisCertificateCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(verificationCode);
      }
    } catch {
      // fallback silencioso em ambientes restritos
    }
    setCopied(true);
    onCopyCode?.(verificationCode);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <BentoCard
      surface="deepForest"
      colSpan={colSpan}
      radius="2xl"
      padding="md"
      style={{
        position: 'relative',
        overflow: 'clip',
        justifyContent: 'space-between',
        minBlockSize: '248px',
        ...style,
      }}
    >
      <SyntaxisPatternSymbolEcho mode="overlay" surfaceTone="deepForest" anchor="end" />

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          flex: 1,
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
            <SyntaxisSymbol
              glyphSize={22}
              color={SYNTAXIS_PALETTE.lime[500]}
              ariaLabel="Símbolo oficial Syntaxis"
            />
            <span
              style={{
                fontFamily: 'var(--stx-font-data)',
                fontSize: '0.7rem',
                fontWeight: 600,
                letterSpacing: '0.09em',
                textTransform: 'uppercase',
                color: SYNTAXIS_PALETTE.lime[300],
              }}
            >
              Certificado Verificável
            </span>
          </div>

          <SyntaxisTag tone="lime" mono shape="compact" onDarkSurface>
            Emitido {issuedAt}
          </SyntaxisTag>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <h3
            className="stx-heading"
            style={{
              margin: 0,
              fontSize: '1.18rem',
              fontWeight: 600,
              lineHeight: 1.25,
              color: SYNTAXIS_PALETTE.neutral.chalk,
            }}
          >
            {courseName}
          </h3>
          <span style={{ fontSize: '0.88rem', color: SYNTAXIS_PALETTE.grove[100] }}>
            Conferido a <strong>{studentName}</strong> · {workloadSummary}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.6rem',
            paddingBlockStart: '0.75rem',
            borderBlockStart: `1px solid ${withAlpha(SYNTAXIS_PALETTE.grove[100], 0.2)}`,
          }}
        >
          <code
            className="stx-tabular"
            style={{
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.76rem',
              fontWeight: 600,
              color: SYNTAXIS_PALETTE.lime[300],
            }}
          >
            {verificationCode}
          </code>

          <div style={{ display: 'inline-flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            <SyntaxisButton
              variant="dark-pill"
              onDarkSurface
              size="sm"
              leadingIcon={copied ? <Check size={13} /> : <Copy size={13} />}
              onClick={handleCopy}
            >
              {copied ? 'Código copiado' : 'Copiar código'}
            </SyntaxisButton>

            <SyntaxisButton
              variant="cta-lime"
              size="sm"
              leadingIcon={<Maximize2 size={13} />}
              onClick={onInspect}
            >
              Ampliar certificado
            </SyntaxisButton>
          </div>
        </div>
      </div>

      <span role="status" aria-live="polite" className="visually-hidden">
        {copied ? `Código ${verificationCode} copiado para a área de transferência.` : ''}
      </span>
    </BentoCard>
  );
}
