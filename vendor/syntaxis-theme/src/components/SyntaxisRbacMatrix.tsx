'use client';
import { Switch } from 'antd';
import { Lock, ShieldCheck } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_SEMANTIC_TINTS,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { BentoCard } from './BentoCard';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';

export interface SyntaxisRbacRole {
  id: string;
  label: string;
  lockedCritical?: boolean;
}

export interface SyntaxisRbacPermission {
  id: string;
  label: string;
  critical?: boolean;
}

export interface SyntaxisRbacMatrixProps {
  eyebrow?: string;
  title?: string;
  roles: readonly SyntaxisRbacRole[];
  permissions: readonly SyntaxisRbacPermission[];
  matrix: Record<string, Record<string, boolean>>;
  onTogglePermission: (roleId: string, permissionId: string, nextValue: boolean) => void;
  style?: CSSProperties;
}

/**
 * Matriz interativa de Controle de Acesso Baseado em Papéis (RBAC) com semântica
 * completa de tabela, proteção de permissões críticas do Owner e anúncio em role="status".
 */
export function SyntaxisRbacMatrix({
  eyebrow = 'GOVERNANÇA & PRIVILÉGIOS',
  title = 'Matriz RBAC de Permissões',
  roles,
  permissions,
  matrix,
  onTogglePermission,
  style,
}: SyntaxisRbacMatrixProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const [liveStatus, setLiveStatus] = useState<string>('');

  const handleToggle = (
    role: SyntaxisRbacRole,
    perm: SyntaxisRbacPermission,
    checked: boolean,
  ) => {
    onTogglePermission(role.id, perm.id, checked);
    setLiveStatus(
      `Permissão "${perm.label}" ${checked ? 'concedida' : 'revogada'} para o papel ${role.label}.`,
    );
  };

  return (
    <BentoCard
      surface="white"
      radius="2xl"
      padding="md"
      eyebrow={eyebrow}
      title={title}
      headerExtra={
        <SyntaxisTag tone="forest" mono icon={<ShieldCheck size={12} />}>
          LGPD &amp; Least Privilege
        </SyntaxisTag>
      }
      style={style}
    >
      <div
        className="stx-table-region"
        role="region"
        aria-label="Matriz interativa de permissões RBAC"
        tabIndex={0}
        style={{
          overflowX: 'auto',
          borderRadius: 'var(--stx-radius-lg)',
          border: '1px solid var(--stx-border)',
        }}
      >
        <table className="stx-fin-table" style={{ inlineSize: '100%', borderCollapse: 'collapse' }}>
          <caption className="visually-hidden">
            Matriz de permissões por papel administrativo Syntaxis
          </caption>
          <thead>
            <tr>
              <th scope="col" style={{ textAlign: 'start' }}>
                Capacidade Operacional
              </th>
              {roles.map((role) => (
                <th key={role.id} scope="col" style={{ textAlign: 'center' }}>
                  <span>{role.label}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {permissions.map((perm) => (
              <tr key={perm.id}>
                <th scope="row" style={{ textAlign: 'start' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <span>{perm.label}</span>
                    {perm.critical && (
                      <span
                        style={{
                          fontFamily: 'var(--stx-font-data)',
                          fontSize: '0.66rem',
                          fontWeight: 600,
                          padding: '0.12rem 0.42rem',
                          borderRadius: 'var(--stx-radius-pill)',
                          backgroundColor: isDark
                            ? withAlpha(SYNTAXIS_PALETTE.semantic.error, 0.16)
                            : SYNTAXIS_SEMANTIC_TINTS.error.lightBg,
                          color: isDark
                            ? SYNTAXIS_SEMANTIC_TINTS.error.darkFg
                            : SYNTAXIS_PALETTE.semantic.errorText,
                        }}
                      >
                        Crítico
                      </span>
                    )}
                  </div>
                </th>
                {roles.map((role) => {
                  const isAllowed = Boolean(matrix[role.id]?.[perm.id]);
                  const isLocked = Boolean(role.lockedCritical && perm.critical);
                  return (
                    <td key={role.id} style={{ textAlign: 'center' }}>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.35rem',
                        }}
                      >
                        <Switch
                          size="small"
                          checked={isAllowed}
                          disabled={isLocked}
                          aria-label={`${perm.label} para ${role.label}`}
                          onChange={(checked) => handleToggle(role, perm, checked)}
                        />
                        {isLocked && (
                          <Lock
                            size={12}
                            aria-hidden="true"
                            color={
                              isDark ? SYNTAXIS_INK_SCALE[300] : SYNTAXIS_PALETTE.neutral.slate
                            }
                          />
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div role="status" aria-live="polite" className="visually-hidden">
        {liveStatus}
      </div>
    </BentoCard>
  );
}
