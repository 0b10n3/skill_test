'use client';
import { Copy, ExternalLink, FileCode2, FileSpreadsheet, Terminal } from 'lucide-react';
import type { CSSProperties } from 'react';
import { SYNTAXIS_INK_SCALE, SYNTAXIS_PALETTE } from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { BentoCard, type BentoCardProps } from './BentoCard';
import { SyntaxisButton } from './SyntaxisButton';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';

export type SyntaxisResourceKind = 'skill-md' | 'colab-notebook' | 'spreadsheet';

export interface SyntaxisResourceVaultCardProps {
  id: string;
  kind: SyntaxisResourceKind;
  moduleTag: string;
  version: string;
  title: string;
  description: string;
  fileName: string;
  onOpenPreview: () => void;
  onCopyReference?: () => void;
  colSpan?: BentoCardProps['colSpan'];
  style?: CSSProperties;
}

/**
 * Card da Biblioteca Prática de Membros (SKILL.md, Notebooks Colab e Planilhas ANBIMA).
 */
export function SyntaxisResourceVaultCard({
  kind,
  moduleTag,
  version,
  title,
  description,
  fileName,
  onOpenPreview,
  onCopyReference,
  colSpan,
  style,
}: SyntaxisResourceVaultCardProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';

  const kindMeta = (() => {
    if (kind === 'colab-notebook') {
      return {
        label: 'Colab Python',
        tone: 'grove' as const,
        icon: <Terminal size={16} aria-hidden="true" />,
      };
    }
    if (kind === 'spreadsheet') {
      return {
        label: 'Template DU 252',
        tone: 'mint' as const,
        icon: <FileSpreadsheet size={16} aria-hidden="true" />,
      };
    }
    return {
      label: 'SKILL.md IA',
      tone: 'lime' as const,
      icon: <FileCode2 size={16} aria-hidden="true" />,
    };
  })();

  return (
    <BentoCard
      surface="white"
      colSpan={colSpan}
      radius="xl"
      padding="md"
      style={{ justifyContent: 'space-between', gap: '0.85rem', ...style }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.4rem',
          }}
        >
          <SyntaxisTag tone={kindMeta.tone} mono shape="compact" icon={kindMeta.icon}>
            {kindMeta.label}
          </SyntaxisTag>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <SyntaxisTag tone="neutral" mono shape="compact">
              {moduleTag}
            </SyntaxisTag>
            <span
              className="stx-tabular"
              style={{
                fontFamily: 'var(--stx-font-data)',
                fontSize: '0.7rem',
                color: 'var(--stx-muted-fg)',
              }}
            >
              {version}
            </span>
          </div>
        </div>

        <h3
          className="stx-heading"
          style={{
            margin: 0,
            fontSize: '1.02rem',
            fontWeight: 600,
            lineHeight: 1.3,
            color: 'var(--stx-fg)',
          }}
        >
          {title}
        </h3>

        <p
          style={{
            margin: 0,
            fontSize: '0.82rem',
            lineHeight: 1.48,
            color: 'var(--stx-muted-fg)',
          }}
        >
          {description}
        </p>

        <code
          style={{
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.72rem',
            padding: '0.35rem 0.55rem',
            borderRadius: 'var(--stx-radius-sm)',
            backgroundColor: isDark ? SYNTAXIS_INK_SCALE[900] : SYNTAXIS_PALETTE.neutral.chalk,
            border: '1px solid var(--stx-border)',
            color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
            overflowWrap: 'anywhere',
          }}
        >
          {fileName}
        </code>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        <SyntaxisButton
          variant="forest"
          size="sm"
          leadingIcon={<ExternalLink size={13} />}
          onClick={onOpenPreview}
        >
          Abrir preview
        </SyntaxisButton>
        {onCopyReference && (
          <SyntaxisButton
            variant="subtle"
            size="sm"
            leadingIcon={<Copy size={13} />}
            onClick={onCopyReference}
          >
            Copiar arquivo
          </SyntaxisButton>
        )}
      </div>
    </BentoCard>
  );
}
