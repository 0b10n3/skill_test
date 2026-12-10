'use client';
import {
  AlertTriangle,
  CheckCircle2,
  Inbox,
  Info,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import {
  useEffect,
  useId,
  useRef,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_SEMANTIC_TINTS,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { BentoCard } from './BentoCard';
import { SyntaxisButton } from './SyntaxisButton';

/* ==========================================================================
   HELPER: FALLBACK DE LIGHT-DISMISS POR COORDENADAS PARA <dialog>
   (Modern Web Guidance: dialog + light-dismiss-a-dialog)
   ========================================================================== */
function isEventOutsideDialogBox(
  clientX: number,
  clientY: number,
  dialog: HTMLDialogElement,
): boolean {
  const rect = dialog.getBoundingClientRect();
  // Em JSDOM getBoundingClientRect retorna zeros; trata target === dialog com coordenadas (0,0) apenas quando fora
  if (rect.width === 0 && rect.height === 0) {
    return clientX < 0 || clientY < 0;
  }
  return (
    clientX < rect.left ||
    clientX > rect.right ||
    clientY < rect.top ||
    clientY > rect.bottom
  );
}

/* ==========================================================================
   1. SYNTAXIS MODAL DIALOG (Modern Web Guidance: dialog + light-dismiss-a-dialog)
   - <dialog> nativo aberto exclusivamente via showModal()
   - Sem role="dialog" nem aria-modal redundantes
   - closedby="any" | "closerequest" + fallback de coordenadas pointerdown/pointerup
   - Reset de dialog.returnValue = '' no evento close
   - Em intent="destructive", autofocus recai sobre o botão seguro (Cancelar)
   ========================================================================== */
export type SyntaxisModalIntent = 'default' | 'destructive';

export interface SyntaxisModalDialogProps {
  open: boolean;
  onClose: (returnValue?: string) => void;
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  intent?: SyntaxisModalIntent;
  /** Ativa `closedby="any"` (fechar ao clicar no backdrop além de Esc) */
  lightDismiss?: boolean;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  children?: ReactNode;
}

export function SyntaxisModalDialog({
  open,
  onClose,
  eyebrow,
  title,
  description,
  intent = 'default',
  lightDismiss = true,
  confirmLabel = 'Confirmar operação',
  cancelLabel = 'Cancelar',
  onConfirm,
  children,
}: SyntaxisModalDialogProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const pressedOutsideRef = useRef<boolean>(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      if (intent === 'destructive') {
        cancelBtnRef.current?.focus();
      }
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [intent, open]);

  const handleNativeClose = () => {
    const dialog = dialogRef.current;
    const ret = dialog?.returnValue ?? '';
    if (dialog) {
      dialog.returnValue = '';
    }
    onClose(ret);
  };

  const supportsClosedBy =
    typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype;

  const handlePointerDown = (e: PointerEvent<HTMLDialogElement>) => {
    if (!lightDismiss || supportsClosedBy) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    pressedOutsideRef.current =
      e.target === dialog && isEventOutsideDialogBox(e.clientX, e.clientY, dialog);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDialogElement>) => {
    if (!lightDismiss || supportsClosedBy) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (
      pressedOutsideRef.current &&
      e.target === dialog &&
      isEventOutsideDialogBox(e.clientX, e.clientY, dialog)
    ) {
      dialog.close('backdrop');
    }
    pressedOutsideRef.current = false;
  };

  const handleBackdropClickFallback = (e: MouseEvent<HTMLDialogElement>) => {
    if (!lightDismiss || supportsClosedBy) return;
    const dialog = dialogRef.current;
    if (!dialog || e.target !== dialog) return;
    if (isEventOutsideDialogBox(e.clientX, e.clientY, dialog)) {
      dialog.close('backdrop');
    }
  };

  const isDestructive = intent === 'destructive';

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="stx-modal-dialog"
      onClose={handleNativeClose}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onClick={handleBackdropClickFallback}
      {...({
        closedby: lightDismiss ? 'any' : 'closerequest',
      } as Record<string, string>)}
    >
      {/* Cabeçalho */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '1rem',
          padding: '1.25rem 1.375rem 1rem',
          borderBlockEnd: '1px solid var(--stx-border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
          <span
            aria-hidden="true"
            style={{
              width: '38px',
              height: '38px',
              borderRadius: 'var(--stx-radius-pill)',
              backgroundColor: isDestructive
                ? isDark
                  ? withAlpha(SYNTAXIS_PALETTE.semantic.error, 0.16)
                  : SYNTAXIS_SEMANTIC_TINTS.error.lightBg
                : isDark
                  ? withAlpha(SYNTAXIS_PALETTE.lime[500], 0.14)
                  : SYNTAXIS_PALETTE.neutral.mint,
              color: isDestructive
                ? isDark
                  ? SYNTAXIS_SEMANTIC_TINTS.error.darkFg
                  : SYNTAXIS_PALETTE.semantic.errorText
                : isDark
                  ? SYNTAXIS_PALETTE.lime[300]
                  : SYNTAXIS_PALETTE.forest[700],
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {isDestructive ? <ShieldAlert size={18} /> : <Sparkles size={18} />}
          </span>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            {eyebrow && (
              <span
                style={{
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: '0.69rem',
                  fontWeight: 600,
                  letterSpacing: '0.09em',
                  textTransform: 'uppercase',
                  color: isDestructive ? 'var(--stx-error-text)' : 'var(--stx-eyebrow-color)',
                }}
              >
                {eyebrow}
              </span>
            )}
            <h2
              id={titleId}
              className="stx-heading"
              style={{
                fontSize: '1.15rem',
                fontWeight: 600,
                lineHeight: 1.28,
                margin: 0,
              }}
            >
              {title}
            </h2>
          </div>
        </div>

        <button
          type="button"
          aria-label="Fechar janela modal"
          onClick={() => dialogRef.current?.close('dismiss')}
          style={{
            width: '34px',
            height: '34px',
            borderRadius: 'var(--stx-radius-pill)',
            border: '1px solid var(--stx-border)',
            backgroundColor: isDark ? SYNTAXIS_INK_SCALE[750] : SYNTAXIS_PALETTE.neutral.chalk,
            color: 'var(--stx-fg)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <X size={16} aria-hidden="true" style={{ display: 'block' }} />
        </button>
      </div>

      {/* Corpo rolável com overscroll-behavior: contain */}
      <div
        style={{
          padding: '1.125rem 1.375rem',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.875rem',
          fontSize: '0.9rem',
          lineHeight: 1.58,
        }}
      >
        {description && (
          <div style={{ color: 'var(--stx-muted-fg)' }}>{description}</div>
        )}
        {children}
      </div>

      {/* Rodapé com method="dialog" para retorno semântico */}
      <form
        method="dialog"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: '0.625rem',
          padding: '0.95rem 1.375rem',
          borderBlockStart: '1px solid var(--stx-border)',
          backgroundColor: isDark ? SYNTAXIS_INK_SCALE[850] : SYNTAXIS_PALETTE.neutral.chalk,
        }}
      >
        <button
          ref={cancelBtnRef}
          type="submit"
          value="cancel"
          autoFocus={isDestructive}
          className="stx-btn"
          style={{
            height: '40px',
            paddingInline: '1.125rem',
            borderRadius: 'var(--stx-radius-pill)',
            border: '1px solid var(--stx-control-border)',
            backgroundColor: 'var(--stx-card)',
            color: 'var(--stx-fg)',
            fontFamily: 'var(--stx-font-body)',
            fontSize: '0.875rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <span className="stx-btn-label">{cancelLabel}</span>
        </button>

        {onConfirm && (
          <button
            type="button"
            autoFocus={!isDestructive}
            className="stx-btn"
            onClick={() => {
              onConfirm();
              dialogRef.current?.close('confirm');
            }}
            style={{
              height: '40px',
              paddingInline: '1.25rem',
              borderRadius: 'var(--stx-radius-pill)',
              border: `1px solid ${
                isDestructive ? SYNTAXIS_PALETTE.semantic.error : SYNTAXIS_PALETTE.lime[500]
              }`,
              backgroundColor: isDestructive
                ? SYNTAXIS_PALETTE.semantic.errorText
                : SYNTAXIS_PALETTE.lime[500],
              color: isDestructive
                ? SYNTAXIS_PALETTE.neutral.white
                : SYNTAXIS_PALETTE.neutral.ink,
              fontFamily: 'var(--stx-font-body)',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <span className="stx-btn-label">{confirmLabel}</span>
          </button>
        )}
      </form>
    </dialog>
  );
}

/* ==========================================================================
   2. SYNTAXIS SIDE DRAWER (Painel Lateral <dialog> Top-Layer 100svh)
   ========================================================================== */
export interface SyntaxisSideDrawerProps {
  open: boolean;
  onClose: () => void;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  footer?: ReactNode;
  children: ReactNode;
}

export function SyntaxisSideDrawer({
  open,
  onClose,
  eyebrow,
  title,
  subtitle,
  footer,
  children,
}: SyntaxisSideDrawerProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef<boolean>(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const supportsClosedBy =
    typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype;

  const handlePointerDown = (e: PointerEvent<HTMLDialogElement>) => {
    if (supportsClosedBy) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    pressedOutsideRef.current =
      e.target === dialog && isEventOutsideDialogBox(e.clientX, e.clientY, dialog);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDialogElement>) => {
    if (supportsClosedBy) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (
      pressedOutsideRef.current &&
      e.target === dialog &&
      isEventOutsideDialogBox(e.clientX, e.clientY, dialog)
    ) {
      dialog.close();
    }
    pressedOutsideRef.current = false;
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="stx-side-drawer"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '1rem',
          padding: '1.25rem 1.375rem',
          borderBlockEnd: '1px solid var(--stx-border)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {eyebrow && (
            <span
              style={{
                fontFamily: 'var(--stx-font-data)',
                fontSize: '0.7rem',
                fontWeight: 600,
                letterSpacing: '0.09em',
                textTransform: 'uppercase',
                color: 'var(--stx-eyebrow-color)',
              }}
            >
              {eyebrow}
            </span>
          )}
          <h2
            id={titleId}
            className="stx-heading"
            style={{ fontSize: '1.2rem', fontWeight: 600, margin: 0 }}
          >
            {title}
          </h2>
          {subtitle && (
            <span style={{ fontSize: '0.8125rem', color: 'var(--stx-muted-fg)' }}>
              {subtitle}
            </span>
          )}
        </div>

        <button
          type="button"
          aria-label="Fechar painel lateral"
          onClick={() => dialogRef.current?.close()}
          style={{
            width: '36px',
            height: '36px',
            borderRadius: 'var(--stx-radius-pill)',
            border: '1px solid var(--stx-border)',
            backgroundColor: isDark ? SYNTAXIS_INK_SCALE[750] : SYNTAXIS_PALETTE.neutral.chalk,
            color: 'var(--stx-fg)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <X size={16} aria-hidden="true" style={{ display: 'block' }} />
        </button>
      </header>

      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '1.25rem 1.375rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}
      >
        {children}
      </div>

      {footer && (
        <footer
          style={{
            padding: '1rem 1.375rem',
            borderBlockStart: '1px solid var(--stx-border)',
            backgroundColor: isDark ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.chalk,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          {footer}
        </footer>
      )}
    </dialog>
  );
}

/* ==========================================================================
   3. SYNTAXIS EMPTY STATE & RESULT CARD
   ========================================================================== */
export interface SyntaxisEmptyStateProps {
  eyebrow?: string;
  title: string;
  description: string;
  icon?: ReactNode;
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  headingLevel?: 2 | 3 | 4;
  style?: CSSProperties;
}

export function SyntaxisEmptyState({
  eyebrow = 'ESTADO VAZIO · ZERO REGISTROS',
  title,
  description,
  icon,
  primaryActionLabel,
  onPrimaryAction,
  secondaryActionLabel,
  onSecondaryAction,
  headingLevel = 3,
  style,
}: SyntaxisEmptyStateProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const HeadingTag = `h${headingLevel}` as const;

  return (
    <BentoCard
      surface="chalk"
      radius="xl"
      padding="md"
      style={{
        alignItems: 'center',
        textAlign: 'center',
        paddingBlock: '2rem',
        ...style,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: '52px',
          height: '52px',
          borderRadius: 'var(--stx-radius-pill)',
          backgroundColor: isDark ? SYNTAXIS_INK_SCALE[750] : SYNTAXIS_PALETTE.neutral.mint,
          border: `1px solid ${isDark ? SYNTAXIS_INK_SCALE[700] : withAlpha(SYNTAXIS_PALETTE.forest[500], 0.22)}`,
          color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {icon ?? <Inbox size={22} />}
      </span>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxInlineSize: '42ch' }}>
        <span
          style={{
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.69rem',
            fontWeight: 600,
            letterSpacing: '0.09em',
            textTransform: 'uppercase',
            color: 'var(--stx-eyebrow-color)',
          }}
        >
          {eyebrow}
        </span>
        <HeadingTag
          className="stx-heading"
          style={{ fontSize: '1.125rem', fontWeight: 600, margin: 0 }}
        >
          {title}
        </HeadingTag>
        <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--stx-muted-fg)', lineHeight: 1.55 }}>
          {description}
        </p>
      </div>

      {(primaryActionLabel || secondaryActionLabel) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.625rem' }}>
          {primaryActionLabel && onPrimaryAction && (
            <SyntaxisButton variant="cta-lime" size="sm" onClick={onPrimaryAction}>
              {primaryActionLabel}
            </SyntaxisButton>
          )}
          {secondaryActionLabel && onSecondaryAction && (
            <SyntaxisButton variant="outline" size="sm" onClick={onSecondaryAction}>
              {secondaryActionLabel}
            </SyntaxisButton>
          )}
        </div>
      )}
    </BentoCard>
  );
}

export interface SyntaxisResultReceiptRow {
  label: string;
  value: string;
}

export interface SyntaxisResultCardProps {
  status?: 'success' | 'warning' | 'info';
  protocolCode: string;
  title: string;
  subtitle: string;
  receiptRows?: readonly SyntaxisResultReceiptRow[];
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
  headingLevel?: 2 | 3 | 4;
  style?: CSSProperties;
}

export function SyntaxisResultCard({
  status = 'success',
  protocolCode,
  title,
  subtitle,
  receiptRows = [],
  primaryActionLabel,
  onPrimaryAction,
  headingLevel = 3,
  style,
}: SyntaxisResultCardProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const HeadingTag = `h${headingLevel}` as const;

  const glyph = () => {
    if (status === 'warning') {
      return {
        bg: isDark ? withAlpha(SYNTAXIS_PALETTE.semantic.warning, 0.16) : SYNTAXIS_SEMANTIC_TINTS.warning.lightBg,
        fg: isDark ? SYNTAXIS_SEMANTIC_TINTS.warning.darkFg : SYNTAXIS_SEMANTIC_TINTS.warning.lightFg,
        icon: <AlertTriangle size={22} />,
      };
    }
    if (status === 'info') {
      return {
        bg: isDark ? withAlpha(SYNTAXIS_PALETTE.semantic.info, 0.16) : SYNTAXIS_SEMANTIC_TINTS.info.lightBg,
        fg: isDark ? SYNTAXIS_SEMANTIC_TINTS.info.darkFg : SYNTAXIS_SEMANTIC_TINTS.info.lightFg,
        icon: <Info size={22} />,
      };
    }
    return {
      bg: isDark ? withAlpha(SYNTAXIS_PALETTE.lime[500], 0.16) : SYNTAXIS_PALETTE.neutral.mint,
      fg: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
      icon: <CheckCircle2 size={22} />,
    };
  };

  const g = glyph();

  return (
    <BentoCard surface="white" radius="xl" padding="md" style={style}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
        <span
          aria-hidden="true"
          style={{
            width: '46px',
            height: '46px',
            borderRadius: 'var(--stx-radius-pill)',
            backgroundColor: g.bg,
            color: g.fg,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {g.icon}
        </span>

        <span
          className="stx-tabular"
          style={{
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.72rem',
            fontWeight: 600,
            padding: '0.26rem 0.65rem',
            borderRadius: 'var(--stx-radius-pill)',
            backgroundColor: isDark ? SYNTAXIS_INK_SCALE[750] : SYNTAXIS_PALETTE.neutral.chalk,
            border: '1px solid var(--stx-border)',
            color: 'var(--stx-muted-fg)',
          }}
        >
          {protocolCode}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
        <HeadingTag className="stx-heading" style={{ fontSize: '1.125rem', fontWeight: 600, margin: 0 }}>
          {title}
        </HeadingTag>
        <p style={{ margin: 0, fontSize: '0.84375rem', color: 'var(--stx-muted-fg)', lineHeight: 1.52 }}>
          {subtitle}
        </p>
      </div>

      {receiptRows.length > 0 && (
        <dl
          style={{
            margin: 0,
            padding: '0.75rem 0.9rem',
            borderRadius: 'var(--stx-radius-md)',
            backgroundColor: isDark ? SYNTAXIS_INK_SCALE[900] : SYNTAXIS_PALETTE.neutral.chalk,
            border: '1px solid var(--stx-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.42rem',
          }}
        >
          {receiptRows.map((row) => (
            <div
              key={row.label}
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                gap: '0.75rem',
                fontSize: '0.8rem',
              }}
            >
              <dt style={{ color: 'var(--stx-muted-fg)' }}>{row.label}</dt>
              <dd
                className="stx-tabular"
                style={{
                  margin: 0,
                  fontFamily: 'var(--stx-font-data)',
                  fontWeight: 600,
                  color: 'var(--stx-fg)',
                }}
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {primaryActionLabel && onPrimaryAction && (
        <div>
          <SyntaxisButton variant="forest" size="sm" directional="right" onClick={onPrimaryAction}>
            {primaryActionLabel}
          </SyntaxisButton>
        </div>
      )}
    </BentoCard>
  );
}
