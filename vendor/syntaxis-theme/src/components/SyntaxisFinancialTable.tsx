'use client';
import { ArrowUp, Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { useId, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_SEMANTIC_TINTS,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';

const PT_BR_COLLATOR = new Intl.Collator('pt-BR', {
  numeric: true,
  sensitivity: 'base',
});

export type SyntaxisSortDirection = 'ascending' | 'descending';

/* ==========================================================================
   1. BADGE DE VARIAÇÃO EM BPS / % (WCAG 1.4.1: ícone + sinal + cor)
   ========================================================================== */
export interface SyntaxisDeltaBadgeProps {
  /** Valor numérico bruto (ex.: +14.5 ou -8.2) */
  delta: number;
  /** Sufixo técnico (ex.: "bps" ou "%") */
  unit?: string;
  decimals?: number;
  /** Em taxas/spreads de crédito, queda de spread pode ser compressão; mantém semântica visual clara */
  invertPolarity?: boolean;
}

export function SyntaxisDeltaBadge({
  delta,
  unit = 'bps',
  decimals = 1,
  invertPolarity = false,
}: SyntaxisDeltaBadgeProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';

  const isZero = Math.abs(delta) < 0.0001;
  const isPositive = delta > 0;
  const effectiveGood = invertPolarity ? !isPositive : isPositive;

  const formattedAbs = Math.abs(delta).toFixed(decimals).replace('.', ',');
  const sign = isZero ? '' : isPositive ? '+' : '−';
  const text = `${sign}${formattedAbs}${unit ? ` ${unit}` : ''}`;

  const colors = isZero
    ? {
        bg: isDark ? SYNTAXIS_INK_SCALE[750] : SYNTAXIS_PALETTE.neutral.chalk,
        fg: isDark ? SYNTAXIS_INK_SCALE[300] : SYNTAXIS_PALETTE.neutral.slate,
        border: isDark ? SYNTAXIS_INK_SCALE[700] : SYNTAXIS_PALETTE.neutral.mist,
      }
    : effectiveGood
      ? isDark
        ? {
            bg: withAlpha(SYNTAXIS_PALETTE.grove[500], 0.2),
            fg: SYNTAXIS_PALETTE.grove[100],
            border: withAlpha(SYNTAXIS_PALETTE.grove[300], 0.36),
          }
        : {
            bg: SYNTAXIS_PALETTE.neutral.mint,
            fg: SYNTAXIS_PALETTE.forest[700],
            border: withAlpha(SYNTAXIS_PALETTE.forest[500], 0.24),
          }
      : isDark
        ? {
            bg: withAlpha(SYNTAXIS_PALETTE.semantic.error, 0.16),
            fg: SYNTAXIS_SEMANTIC_TINTS.error.darkFg,
            border: withAlpha(SYNTAXIS_PALETTE.semantic.error, 0.38),
          }
        : {
            bg: SYNTAXIS_SEMANTIC_TINTS.error.lightBg,
            fg: SYNTAXIS_PALETTE.semantic.errorText,
            border: withAlpha(SYNTAXIS_PALETTE.semantic.errorText, 0.24),
          };

  return (
    <span
      className="stx-tabular"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.3rem',
        padding: '0.24rem 0.56rem',
        borderRadius: 'var(--stx-radius-pill)',
        backgroundColor: colors.bg,
        color: colors.fg,
        border: `1px solid ${colors.border}`,
        fontFamily: 'var(--stx-font-data)',
        fontSize: '0.73rem',
        fontWeight: 600,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      {isZero ? (
        <Minus size={12} aria-hidden="true" style={{ display: 'block' }} />
      ) : isPositive ? (
        <TrendingUp size={12} aria-hidden="true" style={{ display: 'block' }} />
      ) : (
        <TrendingDown size={12} aria-hidden="true" style={{ display: 'block' }} />
      )}
      <span className="stx-chip-label">{text}</span>
    </span>
  );
}

/* ==========================================================================
   2. SYNTAXIS FINANCIAL TABLE
   (Modern Web Guidance: responsive-table + sortable-table)
   - <div tabIndex={0} role="region" aria-labelledby={captionId}>
   - <th scope="col"> com <button type="button" aria-description="Ordenável">
   - aria-sort="ascending" | "descending" APENAS no <th> ativo (nunca "none")
   - Comparação por número bruto ou Intl.Collator('pt-BR')
   - Anúncio único em elemento role="status" visualmente oculto (nunca aria-live na tabela)
   ========================================================================== */
export interface SyntaxisFinancialColumn<Row> {
  key: string;
  header: string;
  /** Primeira coluna de identificação usa `<th scope="row">` fixo à esquerda */
  isRowHeader?: boolean;
  align?: 'start' | 'end';
  sortable?: boolean;
  dataType?: 'number' | 'text';
  /** Extrai valor bruto para comparação determinística (números puros ou strings) */
  sortAccessor?: (row: Row) => number | string;
  render: (row: Row) => ReactNode;
}

export interface SyntaxisFinancialTableProps<Row> {
  caption: ReactNode;
  /** Rótulo conciso usado no anúncio de ordenação quando `caption` é JSX */
  ariaTableSummaryLabel?: string;
  columns: readonly SyntaxisFinancialColumn<Row>[];
  rows: readonly Row[];
  getRowKey: (row: Row) => string;
  initialSortKey?: string;
  initialSortDirection?: SyntaxisSortDirection;
  emptyMessage?: string;
  style?: CSSProperties;
}

export function SyntaxisFinancialTable<Row>({
  caption,
  columns,
  rows,
  getRowKey,
  initialSortKey,
  initialSortDirection = 'ascending',
  emptyMessage = 'Nenhum ativo corresponde ao filtro selecionado.',
  style,
}: SyntaxisFinancialTableProps<Row>) {
  const captionId = useId();
  const [sortState, setSortState] = useState<{
    key: string;
    direction: SyntaxisSortDirection;
  } | null>(() =>
    initialSortKey ? { key: initialSortKey, direction: initialSortDirection } : null,
  );
  const [sortAnnouncement, setSortAnnouncement] = useState<string>('');

  const sortedRows = useMemo(() => {
    if (!sortState) return rows;
    const activeCol = columns.find((col) => col.key === sortState.key);
    if (!activeCol || !activeCol.sortable || !activeCol.sortAccessor) {
      return rows;
    }

    const factor = sortState.direction === 'ascending' ? 1 : -1;
    const dataType = activeCol.dataType ?? 'text';
    const accessor = activeCol.sortAccessor;

    // Pré-computa valores brutos uma única vez antes do sort estável
    const decorated = rows.map((row) => ({
      row,
      rawValue: accessor(row),
    }));

    decorated.sort((a, b) => {
      if (dataType === 'number') {
        return factor * (Number(a.rawValue) - Number(b.rawValue));
      }
      return factor * PT_BR_COLLATOR.compare(String(a.rawValue), String(b.rawValue));
    });

    return decorated.map((entry) => entry.row);
  }, [columns, rows, sortState]);

  const handleSort = (column: SyntaxisFinancialColumn<Row>) => {
    if (!column.sortable) return;
    const nextDirection: SyntaxisSortDirection =
      sortState?.key === column.key && sortState.direction === 'ascending'
        ? 'descending'
        : 'ascending';

    setSortState({ key: column.key, direction: nextDirection });
    const dirPt = nextDirection === 'ascending' ? 'crescente' : 'decrescente';
    setSortAnnouncement(
      `Tabela ordenada por ${column.header}, ordem ${dirPt}, ${rows.length} linhas.`,
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', ...style }}>
      {/* Anúncio único por ordenação — nunca aria-live no <table> */}
      <div role="status" aria-live="polite" className="visually-hidden">
        {sortAnnouncement}
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-labelledby={captionId}
        className="stx-table-region"
      >
        <table className="stx-fin-table">
          <caption id={captionId}>{caption}</caption>
          <thead>
            <tr>
              {columns.map((col) => {
                const isSorted = sortState?.key === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    data-align={col.align ?? 'start'}
                    data-type={col.dataType ?? 'text'}
                    aria-sort={isSorted ? sortState.direction : undefined}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        className="stx-sort-btn"
                        {...({ 'aria-description': 'Ordenável' } as Record<string, string>)}
                        onClick={() => handleSort(col)}
                      >
                        <span>{col.header}</span>
                        <span className="stx-sort-indicator" aria-hidden="true">
                          <ArrowUp size={13} style={{ display: 'block' }} />
                        </span>
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sortedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  style={{
                    textAlign: 'center',
                    padding: '2rem 1rem',
                    color: 'var(--stx-muted-fg)',
                  }}
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              sortedRows.map((row) => {
                const rowKey = getRowKey(row);
                return (
                  <tr key={rowKey}>
                    {columns.map((col, colIndex) => {
                      const isRowHeader = col.isRowHeader ?? colIndex === 0;
                      if (isRowHeader) {
                        return (
                          <th key={col.key} scope="row">
                            {col.render(row)}
                          </th>
                        );
                      }
                      return (
                        <td key={col.key} data-align={col.align ?? 'start'}>
                          {col.render(row)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
