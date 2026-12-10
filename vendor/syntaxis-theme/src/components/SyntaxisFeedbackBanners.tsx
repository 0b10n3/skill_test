'use client';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_SEMANTIC_TINTS,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { SyntaxisButton } from './SyntaxisButton';

/* ==========================================================================
   1. SYNTAXIS ALERT BANNER (Inline — WCAG 1.4.1 ícone + borda + texto)
   ========================================================================== */
export type SyntaxisAlertTone = 'mint' | 'success' | 'warning' | 'error' | 'info';

export interface SyntaxisAlertBannerProps {
  tone?: SyntaxisAlertTone;
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  dismissible?: boolean;
  onDismiss?: () => void;
  /** Define `role="alert"` apenas quando exige interrupção imediata (ex.: erro crítico pós-ação) */
  assertive?: boolean;
  style?: CSSProperties;
}

export function SyntaxisAlertBanner({
  tone = 'mint',
  eyebrow,
  title,
  description,
  actionLabel,
  onAction,
  dismissible = false,
  onDismiss,
  assertive = false,
  style,
}: SyntaxisAlertBannerProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const resolvePalette = () => {
    switch (tone) {
      case 'success':
        return isDark
          ? {
              bg: withAlpha(SYNTAXIS_PALETTE.semantic.success, 0.12),
              border: withAlpha(SYNTAXIS_SEMANTIC_TINTS.success.darkFg, 0.34),
              accent: SYNTAXIS_SEMANTIC_TINTS.success.darkFg,
              icon: <CheckCircle2 size={18} aria-hidden="true" />,
            }
          : {
              bg: SYNTAXIS_PALETTE.neutral.mint,
              border: withAlpha(SYNTAXIS_PALETTE.forest[500], 0.28),
              accent: SYNTAXIS_PALETTE.forest[700],
              icon: <CheckCircle2 size={18} aria-hidden="true" />,
            };
      case 'warning':
        return isDark
          ? {
              bg: withAlpha(SYNTAXIS_PALETTE.semantic.warning, 0.12),
              border: withAlpha(SYNTAXIS_SEMANTIC_TINTS.warning.darkFg, 0.36),
              accent: SYNTAXIS_SEMANTIC_TINTS.warning.darkFg,
              icon: <AlertTriangle size={18} aria-hidden="true" />,
            }
          : {
              bg: SYNTAXIS_SEMANTIC_TINTS.warning.lightSubtleBg,
              border: withAlpha(SYNTAXIS_SEMANTIC_TINTS.warning.lightFg, 0.28),
              accent: SYNTAXIS_SEMANTIC_TINTS.warning.lightFg,
              icon: <AlertTriangle size={18} aria-hidden="true" />,
            };
      case 'error':
        return isDark
          ? {
              bg: withAlpha(SYNTAXIS_PALETTE.semantic.error, 0.13),
              border: withAlpha(SYNTAXIS_SEMANTIC_TINTS.error.darkFg, 0.38),
              accent: SYNTAXIS_SEMANTIC_TINTS.error.darkFg,
              icon: <XCircle size={18} aria-hidden="true" />,
            }
          : {
              bg: SYNTAXIS_SEMANTIC_TINTS.error.lightSubtleBg,
              border: withAlpha(SYNTAXIS_PALETTE.semantic.errorText, 0.28),
              accent: SYNTAXIS_PALETTE.semantic.errorText,
              icon: <XCircle size={18} aria-hidden="true" />,
            };
      case 'info':
        return isDark
          ? {
              bg: withAlpha(SYNTAXIS_PALETTE.semantic.info, 0.13),
              border: withAlpha(SYNTAXIS_SEMANTIC_TINTS.info.darkFg, 0.36),
              accent: SYNTAXIS_SEMANTIC_TINTS.info.darkFg,
              icon: <Info size={18} aria-hidden="true" />,
            }
          : {
              bg: SYNTAXIS_SEMANTIC_TINTS.info.lightSubtleBg,
              border: withAlpha(SYNTAXIS_SEMANTIC_TINTS.info.lightFg, 0.24),
              accent: SYNTAXIS_SEMANTIC_TINTS.info.lightFg,
              icon: <Info size={18} aria-hidden="true" />,
            };
      case 'mint':
      default:
        return isDark
          ? {
              bg: SYNTAXIS_INK_SCALE[800],
              border: withAlpha(SYNTAXIS_PALETTE.lime[500], 0.3),
              accent: SYNTAXIS_PALETTE.lime[300],
              icon: <Sparkles size={18} aria-hidden="true" />,
            }
          : {
              bg: SYNTAXIS_PALETTE.neutral.mint,
              border: withAlpha(SYNTAXIS_PALETTE.forest[500], 0.24),
              accent: SYNTAXIS_PALETTE.forest[700],
              icon: <Sparkles size={18} aria-hidden="true" />,
            };
    }
  };

  const p = resolvePalette();

  const handleClose = () => {
    setDismissed(true);
    onDismiss?.();
  };

  return (
    <div
      role={assertive ? 'alert' : undefined}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '0.875rem',
        padding: '1rem 1.125rem',
        borderRadius: 'var(--stx-radius-lg)',
        backgroundColor: p.bg,
        border: `1px solid ${p.border}`,
        color: 'var(--stx-fg)',
        ...style,
      }}
    >
      <span
        className="stx-inline-icon"
        style={{
          color: p.accent,
          marginBlockStart: '0.12rem',
        }}
      >
        {p.icon}
      </span>

      <div style={{ flex: 1, minInlineSize: 0, display: 'flex', flexDirection: 'column', gap: '0.28rem' }}>
        {eyebrow && (
          <span
            style={{
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.69rem',
              fontWeight: 600,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: p.accent,
            }}
          >
            {eyebrow}
          </span>
        )}
        <strong
          style={{
            fontFamily: 'var(--stx-font-display)',
            fontSize: '0.95rem',
            fontWeight: 600,
            lineHeight: 1.32,
          }}
        >
          {title}
        </strong>
        {description && (
          <div
            style={{
              fontSize: '0.84375rem',
              lineHeight: 1.54,
              color: isDark ? SYNTAXIS_INK_SCALE[300] : SYNTAXIS_PALETTE.neutral.ink,
              opacity: isDark ? 1 : 0.86,
            }}
          >
            {description}
          </div>
        )}
        {actionLabel && onAction && (
          <div style={{ marginBlockStart: '0.35rem' }}>
            <SyntaxisButton variant="subtle" size="sm" onClick={onAction}>
              {actionLabel}
            </SyntaxisButton>
          </div>
        )}
      </div>

      {dismissible && (
        <button
          type="button"
          aria-label="Dispensar alerta"
          onClick={handleClose}
          style={{
            width: '30px',
            height: '30px',
            borderRadius: 'var(--stx-radius-pill)',
            border: '1px solid transparent',
            background: 'transparent',
            color: 'var(--stx-muted-fg)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <X size={15} aria-hidden="true" style={{ display: 'block' }} />
        </button>
      )}
    </div>
  );
}

/* ==========================================================================
   2. PERSISTENT TOAST NOTIFICATIONS (Modern Web Guidance: persistent-toast-notifications)
   - Container único <div role="region" aria-label="Notificações do sistema" popover="manual">
   - Permanece visível até dispensa explícita (ou pausa auto-dismiss se foco/hover estiver dentro)
   - Suprime/enfileira toasts enquanto houver um <dialog> modal aberto
   - Anuncia apenas o texto visível da mensagem (+ "Ações disponíveis." se houver atalho)
   - Ao fechar um toast focado, transfere o foco para o próximo toast ou devolve ao acionador
   ========================================================================== */
export type SyntaxisToastTone = 'success' | 'info' | 'warning' | 'error';

export interface SyntaxisToastInput {
  title: string;
  description?: string;
  tone?: SyntaxisToastTone;
  /** Atalho opcional para ação já permanentemente disponível na UI */
  actionLabel?: string;
  onAction?: () => void;
  /** Persistente por padrão (`0`); se `> 0`, aguarda ms mas pausa enquanto focado/hover */
  autoDismissMs?: number;
}

export interface SyntaxisToastRecord extends SyntaxisToastInput {
  id: string;
  createdAtLabel: string;
}

export interface SyntaxisToastController {
  toasts: readonly SyntaxisToastRecord[];
  history: readonly SyntaxisToastRecord[];
  announcement: string;
  pushToast: (toast: SyntaxisToastInput) => void;
  dismissToast: (id: string, wasKeyboardFocused?: boolean) => void;
  clearAllToasts: () => void;
}

export function useSyntaxisToastController(): SyntaxisToastController {
  const [toasts, setToasts] = useState<SyntaxisToastRecord[]>([]);
  const [history, setHistory] = useState<SyntaxisToastRecord[]>([]);
  const [announcement, setAnnouncement] = useState<string>('');
  const pendingWhileModalRef = useRef<SyntaxisToastRecord[]>([]);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const lastAnnouncedRef = useRef<string>('');
  const seqRef = useRef<number>(0);

  const announceText = useCallback((record: SyntaxisToastRecord) => {
    const parts = [record.title];
    if (record.description) parts.push(record.description);
    if (record.actionLabel) parts.push('Ações disponíveis.');
    let msg = parts.join('. ');
    if (msg === lastAnnouncedRef.current) {
      msg += '\u00A0';
    }
    lastAnnouncedRef.current = msg;
    setAnnouncement(msg);
  }, []);

  const commitToast = useCallback(
    (record: SyntaxisToastRecord) => {
      setToasts((prev) => [...prev, record]);
      setHistory((prev) => [record, ...prev].slice(0, 8));
      announceText(record);
    },
    [announceText],
  );

  const pushToast = useCallback(
    (input: SyntaxisToastInput) => {
      if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
        lastTriggerRef.current = document.activeElement;
      }
      seqRef.current += 1;
      const now = new Date();
      const stamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      const record: SyntaxisToastRecord = {
        ...input,
        id: `stx-toast-${seqRef.current}`,
        createdAtLabel: stamp,
      };

      // Não exibe toasts em segundo plano enquanto um <dialog> modal estiver aberto
      const hasOpenModal =
        typeof document !== 'undefined' && document.querySelector('dialog[open]') !== null;
      if (hasOpenModal) {
        pendingWhileModalRef.current.push(record);
        return;
      }

      commitToast(record);
    },
    [commitToast],
  );

  // Libera toasts enfileirados assim que qualquer modal fechar
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onDialogClose = () => {
      if (
        pendingWhileModalRef.current.length > 0 &&
        document.querySelector('dialog[open]') === null
      ) {
        const queued = [...pendingWhileModalRef.current];
        pendingWhileModalRef.current = [];
        for (const item of queued) {
          commitToast(item);
        }
      }
    };
    document.addEventListener('close', onDialogClose, true);
    return () => document.removeEventListener('close', onDialogClose, true);
  }, [commitToast]);

  const dismissToast = useCallback((id: string, wasKeyboardFocused = false) => {
    setToasts((prev) => {
      const idx = prev.findIndex((t) => t.id === id);
      const next = prev.filter((t) => t.id !== id);

      if (wasKeyboardFocused && typeof document !== 'undefined') {
        requestAnimationFrame(() => {
          if (next.length > 0) {
            const targetToast = next[Math.min(idx, next.length - 1)];
            const nextBtn = document.querySelector<HTMLButtonElement>(
              `button[data-toast-close="${targetToast.id}"]`,
            );
            nextBtn?.focus();
          } else {
            lastTriggerRef.current?.focus();
          }
        });
      }

      return next;
    });
  }, []);

  const clearAllToasts = useCallback(() => {
    setToasts([]);
    lastTriggerRef.current?.focus();
  }, []);

  return {
    toasts,
    history,
    announcement,
    pushToast,
    dismissToast,
    clearAllToasts,
  };
}

interface ToastCardItemProps {
  toast: SyntaxisToastRecord;
  onDismiss: (id: string, wasFocused: boolean) => void;
}

function ToastCardItem({ toast, onDismiss }: ToastCardItemProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!toast.autoDismissMs || toast.autoDismissMs <= 0 || paused) return;
    const timer = window.setTimeout(() => {
      onDismiss(toast.id, false);
    }, toast.autoDismissMs);
    return () => window.clearTimeout(timer);
  }, [onDismiss, paused, toast.autoDismissMs, toast.id]);

  const toneIcon = () => {
    switch (toast.tone ?? 'success') {
      case 'error':
        return (
          <XCircle
            size={18}
            aria-hidden="true"
            color={
              isDark ? SYNTAXIS_SEMANTIC_TINTS.error.darkFg : SYNTAXIS_PALETTE.semantic.errorText
            }
          />
        );
      case 'warning':
        return <AlertTriangle size={18} aria-hidden="true" color={SYNTAXIS_PALETTE.semantic.warning} />;
      case 'info':
        return <Info size={18} aria-hidden="true" color={SYNTAXIS_PALETTE.semantic.info} />;
      case 'success':
      default:
        return (
          <CheckCircle2
            size={18}
            aria-hidden="true"
            color={isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[500]}
          />
        );
    }
  };

  return (
    <div
      className="stx-toast-card"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <span className="stx-inline-icon" style={{ marginBlockStart: '0.1rem' }}>
        {toneIcon()}
      </span>

      <div style={{ flex: 1, minInlineSize: 0, display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <strong
            style={{
              fontFamily: 'var(--stx-font-display)',
              fontSize: '0.875rem',
              fontWeight: 600,
              lineHeight: 1.3,
            }}
          >
            {toast.title}
          </strong>
          <span
            className="stx-tabular"
            style={{
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.68rem',
              color: 'var(--stx-muted-fg)',
              flexShrink: 0,
            }}
          >
            {toast.createdAtLabel}
          </span>
        </div>

        {toast.description && (
          <p
            style={{
              margin: 0,
              fontSize: '0.8125rem',
              lineHeight: 1.48,
              color: 'var(--stx-muted-fg)',
            }}
          >
            {toast.description}
          </p>
        )}

        {toast.actionLabel && toast.onAction && (
          <div style={{ marginBlockStart: '0.3rem' }}>
            <SyntaxisButton variant="subtle" size="sm" onClick={toast.onAction}>
              {toast.actionLabel}
            </SyntaxisButton>
          </div>
        )}
      </div>

      <button
        type="button"
        data-toast-close={toast.id}
        aria-label={`Fechar notificação: ${toast.title}`}
        onClick={(e) => {
          const wasFocused = document.activeElement === e.currentTarget;
          onDismiss(toast.id, wasFocused);
        }}
        style={{
          width: '30px',
          height: '30px',
          borderRadius: 'var(--stx-radius-pill)',
          border: '1px solid transparent',
          background: 'transparent',
          color: 'var(--stx-muted-fg)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          flexShrink: 0,
        }}
      >
        <X size={15} aria-hidden="true" style={{ display: 'block' }} />
      </button>
    </div>
  );
}

export interface SyntaxisToastRegionProps {
  controller: SyntaxisToastController;
  ariaLabel?: string;
}

export function SyntaxisToastRegion({
  controller,
  ariaLabel = 'Notificações do sistema',
}: SyntaxisToastRegionProps) {
  const regionRef = useRef<HTMLDivElement | null>(null);
  const hasToasts = controller.toasts.length > 0;

  // Promove o container para a Top Layer via popover="manual" onde suportado
  useEffect(() => {
    const el = regionRef.current as (HTMLDivElement & {
      showPopover?: () => void;
      hidePopover?: () => void;
    }) | null;
    if (!el || typeof el.showPopover !== 'function' || typeof el.hidePopover !== 'function') {
      return;
    }
    try {
      if (hasToasts) {
        if (!el.matches(':popover-open')) {
          el.showPopover();
        }
      } else if (el.matches(':popover-open')) {
        el.hidePopover();
      }
    } catch {
      // Ambientes sem suporte completo ao Top Layer Popover usam o posicionamento fixed padrão
    }
  }, [hasToasts]);

  return (
    <>
      {/* Live region pré-montada com contexto explícito (fallback oficial de ariaNotify) */}
      <p className="visually-hidden">Anúncios de notificações do sistema</p>
      <div aria-live="polite" className="visually-hidden">
        {controller.announcement}
      </div>

      <div
        ref={regionRef}
        role="region"
        aria-label={ariaLabel}
        data-has-toasts={hasToasts ? 'true' : 'false'}
        className="stx-toast-region"
        {...({ popover: 'manual' } as Record<string, string>)}
      >
        {controller.toasts.map((toast) => (
          <ToastCardItem
            key={toast.id}
            toast={toast}
            onDismiss={controller.dismissToast}
          />
        ))}
      </div>
    </>
  );
}

/* ==========================================================================
   3. SYNTAXIS PROGRESS RING (Modern Web Guidance: progress-ring)
   - <progress> nativo sem texto interno + centro aria-hidden="true"
   ========================================================================== */
export interface SyntaxisProgressRingProps {
  value: number;
  max?: number;
  label: string;
  centerPrimaryText?: string;
  centerSecondaryText?: string;
  sizePx?: number;
  thicknessPx?: number;
  tone?: 'grove' | 'lime' | 'forest';
}

export function SyntaxisProgressRing({
  value,
  max = 100,
  label,
  centerPrimaryText,
  centerSecondaryText,
  sizePx = 92,
  thicknessPx = 8,
  tone = 'grove',
}: SyntaxisProgressRingProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const pct = Math.round((clamped / safeMax) * 100);

  const fillColor =
    tone === 'lime'
      ? SYNTAXIS_PALETTE.lime[500]
      : tone === 'forest'
        ? isDark
          ? SYNTAXIS_PALETTE.grove[300]
          : SYNTAXIS_PALETTE.forest[500]
        : isDark
          ? SYNTAXIS_PALETTE.lime[500]
          : SYNTAXIS_PALETTE.grove[500];

  const displayedPrimary = centerPrimaryText ?? `${pct}%`;

  return (
    <div className="stx-progress-ring-wrap">
      <progress
        className="stx-progress-ring"
        value={clamped}
        max={safeMax}
        aria-label={label}
        aria-valuetext={
          centerSecondaryText ? `${displayedPrimary} (${centerSecondaryText})` : displayedPrimary
        }
        style={
          {
            '--ring-size': `${sizePx}px`,
            '--ring-thickness': `${thicknessPx}px`,
            '--ring-fill': fillColor,
            '--stx-ring-val': pct,
          } as CSSProperties
        }
      />
      <div className="stx-progress-ring-center" aria-hidden="true">
        <strong
          className="stx-tabular"
          style={{
            fontFamily: 'var(--stx-font-display)',
            fontSize: sizePx >= 88 ? '1.125rem' : '0.92rem',
            fontWeight: 600,
            lineHeight: 1.05,
            color: 'var(--stx-fg)',
          }}
        >
          {displayedPrimary}
        </strong>
        {centerSecondaryText && (
          <span
            style={{
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.64rem',
              color: 'var(--stx-muted-fg)',
              marginBlockStart: '0.12rem',
            }}
          >
            {centerSecondaryText}
          </span>
        )}
      </div>
    </div>
  );
}

/* ==========================================================================
   4. SYNTAXIS SKELETON SURFACE (Modern Web Guidance: skeleton)
   - Estiliza elementos semânticos reais no lugar via [aria-busy="true"]
   - Mantém <p role="status"> vazio pré-montado fora do container + \u00A0 para VoiceOver
   ========================================================================== */
export interface SyntaxisSkeletonSurfaceProps {
  loading: boolean;
  loadingAnnouncement?: string;
  children: ReactNode;
  style?: CSSProperties;
}

export function SyntaxisSkeletonSurface({
  loading,
  loadingAnnouncement = 'Carregando dados financeiros auditados…',
  children,
  style,
}: SyntaxisSkeletonSurfaceProps) {
  const [statusMessage, setStatusMessage] = useState<string>('');
  const lastAnnouncedRef = useRef<string>('');

  useEffect(() => {
    if (!loading) {
      setStatusMessage('');
      return;
    }
    const timer = window.setTimeout(() => {
      let msg = loadingAnnouncement;
      if (msg === lastAnnouncedRef.current) {
        msg += '\u00A0';
      }
      lastAnnouncedRef.current = msg;
      setStatusMessage(msg);
    }, 60);
    return () => window.clearTimeout(timer);
  }, [loading, loadingAnnouncement]);

  return (
    <>
      <p role="status" className="visually-hidden">
        {statusMessage}
      </p>
      <div
        className="stx-skeleton"
        aria-busy={loading ? 'true' : undefined}
        aria-hidden={loading ? 'true' : undefined}
        {...(loading ? ({ inert: '' } as Record<string, string>) : {})}
        style={style}
      >
        {children}
      </div>
    </>
  );
}
