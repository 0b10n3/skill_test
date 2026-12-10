'use client';
import { Segmented } from 'antd';
import { History } from 'lucide-react';
import { useMemo, useState, type CSSProperties } from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_SEMANTIC_TINTS,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { BentoCard } from './BentoCard';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';

export type AuditSeverity = 'critical' | 'operational' | 'access';

export interface SyntaxisAuditLogEntry {
  id: string;
  timestamp: string;
  severity: AuditSeverity;
  actorName: string;
  actorRole: string;
  actionSummary: string;
  resourceLabel: string;
  maskedIp: string;
  diffBefore?: string;
  diffAfter?: string;
}

export interface SyntaxisAuditLogListProps {
  eyebrow?: string;
  title?: string;
  entries: readonly SyntaxisAuditLogEntry[];
  style?: CSSProperties;
}

/**
 * Trilha cronológica de auditoria administrativa com filtro por severidade
 * e painel técnico expansível via <details> nativo.
 */
export function SyntaxisAuditLogList({
  eyebrow = 'AUDIT LOG IMUTÁVEL',
  title = 'Trilha de Auditoria Operacional',
  entries,
  style,
}: SyntaxisAuditLogListProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const [severityFilter, setSeverityFilter] = useState<'all' | AuditSeverity>('all');

  const filtered = useMemo(
    () =>
      severityFilter === 'all'
        ? entries
        : entries.filter((item) => item.severity === severityFilter),
    [entries, severityFilter],
  );

  const severityMeta = (sev: AuditSeverity) => {
    if (sev === 'critical') {
      return {
        label: 'Crítica',
        bg: isDark ? withAlpha(SYNTAXIS_PALETTE.semantic.error, 0.16) : SYNTAXIS_SEMANTIC_TINTS.error.lightBg,
        fg: isDark ? SYNTAXIS_SEMANTIC_TINTS.error.darkFg : SYNTAXIS_PALETTE.semantic.errorText,
      };
    }
    if (sev === 'operational') {
      return {
        label: 'Operacional',
        bg: isDark ? withAlpha(SYNTAXIS_PALETTE.lime[500], 0.14) : SYNTAXIS_PALETTE.neutral.mint,
        fg: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
      };
    }
    return {
      label: 'Acesso',
      bg: isDark ? SYNTAXIS_INK_SCALE[750] : SYNTAXIS_PALETTE.neutral.chalk,
      fg: isDark ? SYNTAXIS_INK_SCALE[300] : SYNTAXIS_PALETTE.neutral.slate,
    };
  };

  return (
    <BentoCard
      surface="white"
      radius="2xl"
      padding="md"
      eyebrow={eyebrow}
      title={title}
      headerExtra={
        <Segmented<'all' | AuditSeverity>
          aria-label="Filtrar trilha de auditoria por severidade"
          size="small"
          value={severityFilter}
          onChange={setSeverityFilter}
          options={[
            { value: 'all', label: 'Todas' },
            { value: 'critical', label: 'Crítica' },
            { value: 'operational', label: 'Operacional' },
            { value: 'access', label: 'Acesso' },
          ]}
        />
      }
      style={style}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        {filtered.map((entry) => {
          const sev = severityMeta(entry.severity);
          return (
            <article
              key={entry.id}
              style={{
                padding: '0.75rem 0.9rem',
                borderRadius: 'var(--stx-radius-lg)',
                border: '1px solid var(--stx-border)',
                backgroundColor: isDark
                  ? SYNTAXIS_INK_SCALE[900]
                  : SYNTAXIS_PALETTE.neutral.chalk,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.45rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.45rem',
                }}
              >
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <span
                    className="stx-tabular"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      fontFamily: 'var(--stx-font-data)',
                      fontSize: '0.72rem',
                      color: 'var(--stx-muted-fg)',
                    }}
                  >
                    <History size={12} aria-hidden="true" />
                    {entry.timestamp}
                  </span>
                  <SyntaxisTag tone="neutral" mono shape="compact">
                    {entry.actorRole}
                  </SyntaxisTag>
                  <span
                    style={{
                      fontFamily: 'var(--stx-font-data)',
                      fontSize: '0.68rem',
                      fontWeight: 600,
                      padding: '0.16rem 0.5rem',
                      borderRadius: 'var(--stx-radius-pill)',
                      backgroundColor: sev.bg,
                      color: sev.fg,
                    }}
                  >
                    {sev.label}
                  </span>
                </div>

                <span
                  className="stx-tabular"
                  style={{
                    fontFamily: 'var(--stx-font-data)',
                    fontSize: '0.7rem',
                    color: 'var(--stx-muted-fg)',
                  }}
                >
                  IP {entry.maskedIp}
                </span>
              </div>

              <div style={{ fontSize: '0.84rem', lineHeight: 1.45 }}>
                <strong>{entry.actorName}</strong> — {entry.actionSummary}{' '}
                <code
                  style={{
                    fontFamily: 'var(--stx-font-data)',
                    fontSize: '0.77rem',
                    color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
                  }}
                >
                  {entry.resourceLabel}
                </code>
              </div>

              {(entry.diffBefore || entry.diffAfter) && (
                <details>
                  <summary
                    style={{
                      fontFamily: 'var(--stx-font-data)',
                      fontSize: '0.73rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      color: 'var(--stx-muted-fg)',
                    }}
                  >
                    Ver diff técnico
                  </summary>
                  <div
                    style={{
                      marginBlockStart: '0.45rem',
                      padding: '0.55rem 0.7rem',
                      borderRadius: 'var(--stx-radius-sm)',
                      backgroundColor: isDark
                        ? SYNTAXIS_INK_SCALE[950]
                        : SYNTAXIS_PALETTE.neutral.white,
                      border: '1px solid var(--stx-border)',
                      fontFamily: 'var(--stx-font-data)',
                      fontSize: '0.73rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.2rem',
                    }}
                  >
                    {entry.diffBefore && (
                      <span style={{ color: 'var(--stx-muted-fg)' }}>− {entry.diffBefore}</span>
                    )}
                    {entry.diffAfter && (
                      <span
                        style={{
                          color: isDark
                            ? SYNTAXIS_PALETTE.lime[300]
                            : SYNTAXIS_PALETTE.forest[700],
                          fontWeight: 600,
                        }}
                      >
                        + {entry.diffAfter}
                      </span>
                    )}
                  </div>
                </details>
              )}
            </article>
          );
        })}
      </div>
    </BentoCard>
  );
}
