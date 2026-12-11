'use client';
import { Segmented } from 'antd';
import { CheckSquare, Search, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_SEMANTIC_TINTS,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { BentoCard } from './BentoCard';
import { SyntaxisButton } from './SyntaxisButton';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';

export interface SyntaxisAdminFacetOption {
  value: string;
  label: string;
}

export interface SyntaxisAdminFacet {
  id: string;
  label: string;
  options: readonly SyntaxisAdminFacetOption[];
  activeValue: string;
  onChange: (nextValue: string) => void;
}

export interface SyntaxisAdminFilterChip {
  id: string;
  label: string;
  onRemove: () => void;
}

export interface SyntaxisAdminBulkAction {
  id: string;
  label: string;
  tone?: 'default' | 'lime' | 'danger';
  onClick: () => void;
}

export interface SyntaxisAdminDataToolbarProps {
  searchQuery: string;
  onSearchChange: (next: string) => void;
  searchPlaceholder?: string;
  searchAriaLabel?: string;
  facets?: readonly SyntaxisAdminFacet[];
  activeChips?: readonly SyntaxisAdminFilterChip[];
  onClearAllFilters?: () => void;
  selectedCount: number;
  totalCount: number;
  bulkActions?: readonly SyntaxisAdminBulkAction[];
  onClearSelection?: () => void;
  style?: CSSProperties;
}

/**
 * Toolbar operacional de Backoffice/Admin com busca instantânea, filtros facetados,
 * chips removíveis e barra contextual de ações em lote (Bulk Action Bar).
 */
export function SyntaxisAdminDataToolbar({
  searchQuery,
  onSearchChange,
  searchPlaceholder = 'Buscar aluno, e-mail ou pedido...',
  searchAriaLabel = 'Buscar registros operacionais',
  facets = [],
  activeChips = [],
  onClearAllFilters,
  selectedCount,
  totalCount,
  bulkActions = [],
  onClearSelection,
  style,
}: SyntaxisAdminDataToolbarProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';

  return (
    <BentoCard
      surface="white"
      radius="2xl"
      padding="md"
      aria-label="Ferramentas de filtro e ações em lote"
      style={style}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {/* Linha 1: Busca + Seletores Facetados + Contagem */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <div
            style={{
              position: 'relative',
              flex: '1 1 240px',
              minInlineSize: '200px',
              maxInlineSize: '380px',
            }}
          >
            <Search
              size={15}
              aria-hidden="true"
              style={{
                position: 'absolute',
                insetInlineStart: '0.8rem',
                insetBlockStart: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--stx-muted-fg)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchAriaLabel}
              style={{
                inlineSize: '100%',
                blockSize: '38px',
                paddingInlineStart: '2.25rem',
                paddingInlineEnd: '0.75rem',
                borderRadius: 'var(--stx-radius-sm)',
                border: '1px solid var(--stx-control-border)',
                backgroundColor: isDark ? SYNTAXIS_INK_SCALE[900] : SYNTAXIS_PALETTE.neutral.chalk,
                color: 'var(--stx-fg)',
                fontFamily: 'var(--stx-font-body)',
                fontSize: '0.84rem',
              }}
            />
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '0.65rem',
            }}
          >
            {facets.map((facet) => (
              <div
                key={facet.id}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}
              >
                <span
                  style={{
                    fontFamily: 'var(--stx-font-data)',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    color: 'var(--stx-muted-fg)',
                  }}
                >
                  {facet.label}:
                </span>
                <Segmented<string>
                  aria-label={`Filtrar por ${facet.label}`}
                  size="small"
                  value={facet.activeValue}
                  onChange={facet.onChange}
                  options={facet.options.map((opt) => ({
                    value: opt.value,
                    label: opt.label,
                  }))}
                />
              </div>
            ))}

            <SyntaxisTag tone="neutral" mono shape="compact">
              {totalCount} registro(s)
            </SyntaxisTag>
          </div>
        </div>

        {/* Linha 2: Chips removíveis de filtros ativos */}
        {activeChips.length > 0 && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--stx-font-data)',
                fontSize: '0.7rem',
                color: 'var(--stx-muted-fg)',
              }}
            >
              Filtros ativos:
            </span>
            {activeChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                aria-label={`Remover filtro ${chip.label}`}
                onClick={chip.onRemove}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.24rem 0.62rem',
                  borderRadius: 'var(--stx-radius-pill)',
                  border: `1px solid ${
                    isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[500]
                  }`,
                  backgroundColor: isDark
                    ? withAlpha(SYNTAXIS_PALETTE.lime[500], 0.14)
                    : SYNTAXIS_PALETTE.neutral.mint,
                  color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <span>{chip.label}</span>
                <X size={12} aria-hidden="true" />
              </button>
            ))}

            {onClearAllFilters && (
              <button
                type="button"
                onClick={onClearAllFilters}
                style={{
                  border: 0,
                  background: 'transparent',
                  color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  textDecoration: 'underline',
                  cursor: 'pointer',
                  padding: '0.2rem 0.4rem',
                }}
              >
                Limpar filtros
              </button>
            )}
          </div>
        )}

        {/* Linha 3: Bulk Action Bar contextual quando há linhas selecionadas */}
        {selectedCount > 0 && (
          <div
            role="region"
            aria-label="Ações em lote"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              padding: '0.65rem 0.85rem',
              borderRadius: 'var(--stx-radius-lg)',
              backgroundColor: isDark ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.mint,
              border: `1px solid ${
                isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[500]
              }`,
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontFamily: 'var(--stx-font-data)',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
              }}
            >
              <CheckSquare size={15} aria-hidden="true" />
              <span>{selectedCount} selecionado(s)</span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
              {bulkActions.map((action) => {
                if (action.tone === 'danger') {
                  return (
                    <button
                      key={action.id}
                      type="button"
                      onClick={action.onClick}
                      style={{
                        height: '34px',
                        paddingInline: '0.85rem',
                        borderRadius: 'var(--stx-radius-pill)',
                        border: `1px solid ${
                          isDark
                            ? SYNTAXIS_SEMANTIC_TINTS.error.darkFg
                            : SYNTAXIS_PALETTE.semantic.errorText
                        }`,
                        backgroundColor: isDark
                          ? withAlpha(SYNTAXIS_PALETTE.semantic.error, 0.16)
                          : SYNTAXIS_SEMANTIC_TINTS.error.lightBg,
                        color: isDark
                          ? SYNTAXIS_SEMANTIC_TINTS.error.darkFg
                          : SYNTAXIS_PALETTE.semantic.errorText,
                        fontFamily: 'var(--stx-font-body)',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {action.label}
                    </button>
                  );
                }

                return (
                  <SyntaxisButton
                    key={action.id}
                    variant={action.tone === 'lime' ? 'cta-lime' : 'subtle'}
                    size="sm"
                    onClick={action.onClick}
                  >
                    {action.label}
                  </SyntaxisButton>
                );
              })}

              {onClearSelection && (
                <SyntaxisButton variant="ghost" size="sm" onClick={onClearSelection}>
                  Limpar seleção
                </SyntaxisButton>
              )}
            </div>
          </div>
        )}
      </div>
    </BentoCard>
  );
}
