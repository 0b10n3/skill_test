'use client';
import { Award, CheckCircle2, Lock, Play, Sparkles } from 'lucide-react';
import { useId, type CSSProperties } from 'react';
import { SYNTAXIS_INK_SCALE, SYNTAXIS_PALETTE } from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { BentoCard, type BentoCardProps } from './BentoCard';
import { SyntaxisButton } from './SyntaxisButton';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';
import {
  SyntaxisPatternConstellation,
  SyntaxisPatternFrontier,
} from './SyntaxisVisualPatterns';

export type CourseAccessStatus = 'in-progress' | 'completed' | 'locked-upsell' | 'new';

export interface SyntaxisCourseCatalogCardProps {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  status: CourseAccessStatus;
  pattern?: 'frontier' | 'constellation';
  coverSurface?: 'ink' | 'deepForest';
  durationLabel: string;
  progressPct?: number;
  nextLessonLabel?: string;
  priceLabel?: string;
  deliverableTags?: readonly string[];
  ctaLabel: string;
  onAction: () => void;
  colSpan?: BentoCardProps['colSpan'];
  headingLevel?: 2 | 3 | 4;
  style?: CSSProperties;
}

/**
 * Card Bento de trilha/curso da Área de Membros Syntaxis com capa atmosférica
 * (curso: Fronteira #01 · trilha: Constelação #02), barra <progress> nativa ou oferta da escada.
 */
export function SyntaxisCourseCatalogCard({
  eyebrow,
  title,
  subtitle,
  status,
  pattern = 'frontier',
  coverSurface = 'ink',
  durationLabel,
  progressPct = 0,
  nextLessonLabel,
  priceLabel,
  deliverableTags = [],
  ctaLabel,
  onAction,
  colSpan,
  headingLevel = 3,
  style,
}: SyntaxisCourseCatalogCardProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const titleId = useId();
  const HeadingTag = `h${headingLevel}` as const;

  const coverBg =
    coverSurface === 'deepForest'
      ? SYNTAXIS_PALETTE.neutral.deepForest
      : isDark
        ? SYNTAXIS_INK_SCALE[950]
        : SYNTAXIS_PALETTE.neutral.ink;

  const statusBadge = (() => {
    switch (status) {
      case 'completed':
        return { label: 'Concluído', tone: 'lime' as const, icon: <CheckCircle2 size={12} /> };
      case 'locked-upsell':
        return { label: 'Desbloquear', tone: 'warning' as const, icon: <Lock size={12} /> };
      case 'new':
        return { label: 'Novo Lançamento', tone: 'mint' as const, icon: <Sparkles size={12} /> };
      default:
        return { label: 'Em andamento', tone: 'grove' as const, icon: <Play size={12} /> };
    }
  })();

  const ctaVariant =
    status === 'in-progress'
      ? 'cta-lime'
      : status === 'completed'
        ? 'forest'
        : 'outline';

  return (
    <BentoCard
      surface="white"
      colSpan={colSpan}
      radius="2xl"
      padding="sm"
      style={{
        padding: 0,
        gap: 0,
        overflow: 'hidden',
        justifyContent: 'space-between',
        ...style,
      }}
    >
      {/* Capa atmosférica superior */}
      <div
        style={{
          position: 'relative',
          blockSize: '124px',
          backgroundColor: coverBg,
          color: SYNTAXIS_PALETTE.neutral.chalk,
          padding: '1rem 1.15rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          overflow: 'hidden',
          borderBlockEnd: '1px solid var(--stx-border)',
        }}
      >
        {pattern === 'constellation' ? (
          <div
            aria-hidden="true"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.72 }}
          >
            <SyntaxisPatternConstellation
              mode="overlay"
              surfaceTone={coverSurface}
            />
          </div>
        ) : (
          <SyntaxisPatternFrontier mode="overlay" surfaceTone={coverSurface} />
        )}

        <div
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            flexWrap: 'wrap',
          }}
        >
          <SyntaxisTag tone={statusBadge.tone} mono shape="compact" icon={statusBadge.icon} onDarkSurface>
            {statusBadge.label}
          </SyntaxisTag>

          <span
            className="stx-tabular"
            style={{
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.72rem',
              fontWeight: 600,
              color: SYNTAXIS_INK_SCALE[300],
            }}
          >
            {durationLabel}
          </span>
        </div>

        <span
          style={{
            position: 'relative',
            zIndex: 1,
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.72rem',
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: SYNTAXIS_PALETTE.lime[300],
          }}
        >
          {eyebrow}
        </span>
      </div>

      {/* Corpo do Card */}
      <div
        style={{
          padding: '1.15rem 1.25rem 1.25rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '0.9rem',
          flex: 1,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          <HeadingTag
            id={titleId}
            className="stx-heading"
            style={{
              margin: 0,
              fontSize: '1.12rem',
              fontWeight: 600,
              lineHeight: 1.28,
              color: 'var(--stx-fg)',
            }}
          >
            {title}
          </HeadingTag>

          <p
            style={{
              margin: 0,
              fontSize: '0.84rem',
              lineHeight: 1.5,
              color: 'var(--stx-muted-fg)',
            }}
          >
            {subtitle}
          </p>
        </div>

        {deliverableTags.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {deliverableTags.map((tag) => (
              <SyntaxisTag key={tag} tone="neutral" mono shape="compact">
                {tag}
              </SyntaxisTag>
            ))}
          </div>
        )}

        {/* Progresso nativo ou Oferta da escada */}
        {status === 'in-progress' || status === 'completed' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                fontFamily: 'var(--stx-font-data)',
                fontSize: '0.73rem',
              }}
            >
              <span style={{ color: 'var(--stx-muted-fg)' }}>
                {nextLessonLabel ?? (status === 'completed' ? 'Trilha 100% concluída' : 'Em andamento')}
              </span>
              <strong className="stx-tabular" style={{ color: 'var(--stx-fg)' }}>
                {progressPct}%
              </strong>
            </div>
            <progress
              className="stx-progress"
              value={progressPct}
              max={100}
              aria-labelledby={titleId}
              style={
                {
                  '--progress-bar-height': '9px',
                  '--progress-bar-fill': isDark
                    ? SYNTAXIS_PALETTE.lime[500]
                    : SYNTAXIS_PALETTE.grove[500],
                  '--progress-bar-track': isDark
                    ? SYNTAXIS_INK_SCALE[750]
                    : SYNTAXIS_PALETTE.neutral.mint,
                } as CSSProperties
              }
            />
          </div>
        ) : (
          <div
            style={{
              padding: '0.6rem 0.75rem',
              borderRadius: 'var(--stx-radius-md)',
              backgroundColor: isDark ? SYNTAXIS_INK_SCALE[900] : SYNTAXIS_PALETTE.neutral.chalk,
              border: '1px solid var(--stx-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
            }}
          >
            <span style={{ fontSize: '0.76rem', color: 'var(--stx-muted-fg)' }}>
              Condição especial aluno
            </span>
            <strong
              className="stx-tabular"
              style={{
                fontFamily: 'var(--stx-font-data)',
                fontSize: '0.86rem',
                color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
              }}
            >
              {priceLabel ?? 'Consultar oferta'}
            </strong>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <SyntaxisButton
            variant={ctaVariant}
            size="sm"
            directional={status === 'in-progress' ? 'right' : undefined}
            leadingIcon={
              status === 'completed' ? (
                <Award size={14} />
              ) : status === 'locked-upsell' || status === 'new' ? (
                <Lock size={14} />
              ) : undefined
            }
            onClick={onAction}
          >
            {ctaLabel}
          </SyntaxisButton>
        </div>
      </div>
    </BentoCard>
  );
}
