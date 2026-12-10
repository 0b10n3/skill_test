'use client';
import { AlertCircle, Check, Copy } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';

/**
 * Rastreia a última mensagem anunciada na página para contornar a supressão de
 * strings idênticas consecutivas no VoiceOver (Modern Web Guidance: copy-button).
 */
let lastAnnouncedCopyStatus = '';

function legacyCopyFallback(text: string): boolean {
  if (typeof document === 'undefined' || typeof document.execCommand !== 'function') {
    return false;
  }
  const previousFocus =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const field = Object.assign(document.createElement('textarea'), { value: text });
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0;pointer-events:none';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

export interface SyntaxisCodeBlockProps {
  /** Código-fonte exibido e copiado para a área de transferência */
  code: string;
  /** Linguagem exibida no selo técnico (ex.: tsx, bash, css, json) */
  language?: string;
  /** Título descritivo ou caminho do arquivo exibido no cabeçalho e usado no aria-label */
  title?: string;
  /** Altura máxima opcional para arquivos extensos (ex.: JSON de tokens) */
  maxBlockSize?: string;
}

type CopyFeedbackState = 'idle' | 'copied' | 'failed';

/**
 * Bloco de código técnico Syntaxis com botão de cópia acessível:
 * - Declara Invoker Commands (`command="--copy"` + `commandfor`) com fallback progressivo de clique.
 * - Mantém `<span role="status">` fora do `<button>` e controlado exclusivamente por `opacity`.
 * - Nunca desabilita o botão durante o feedback (preserva foco de teclado e permite repetição).
 * - Alterna ícone (`Copy` -> `Check` / `AlertCircle`) para não depender apenas de cor.
 */
export function SyntaxisCodeBlock({
  code,
  language = 'tsx',
  title,
  maxBlockSize,
}: SyntaxisCodeBlockProps) {
  const reactId = useId();
  const codeId = `stx-snippet-${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const codeRef = useRef<HTMLElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [copyState, setCopyState] = useState<CopyFeedbackState>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');

  const trimmedCode = code.trim();
  const accessibleCopyTarget = title ?? `código ${language.toUpperCase()}`;

  const reportOutcome = useCallback((ok: boolean) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    let nextMessage = ok ? 'Copiado' : 'Falha ao copiar';
    if (nextMessage === lastAnnouncedCopyStatus) {
      nextMessage += '\u00A0';
    }
    lastAnnouncedCopyStatus = nextMessage;

    setCopyState(ok ? 'copied' : 'failed');
    setStatusMessage(nextMessage);

    timerRef.current = setTimeout(() => {
      setCopyState('idle');
      setStatusMessage('');
      timerRef.current = null;
    }, 2000);
  }, []);

  const performCopy = useCallback(async () => {
    const textToCopy = codeRef.current?.textContent?.trim() || trimmedCode;
    if (!textToCopy) return;

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(textToCopy);
        reportOutcome(true);
        return;
      }
      if (legacyCopyFallback(textToCopy)) {
        reportOutcome(true);
        return;
      }
      reportOutcome(false);
    } catch {
      if (legacyCopyFallback(textToCopy)) {
        reportOutcome(true);
      } else {
        reportOutcome(false);
      }
    }
  }, [reportOutcome, trimmedCode]);

  useEffect(() => {
    const targetEl = codeRef.current;
    if (!targetEl || typeof window === 'undefined' || !('CommandEvent' in window)) {
      return;
    }
    const handleCommand = (event: Event) => {
      const cmd = (event as Event & { command?: string }).command;
      if (cmd === '--copy') {
        void performCopy();
      }
    };
    targetEl.addEventListener('command', handleCommand);
    return () => targetEl.removeEventListener('command', handleCommand);
  }, [performCopy]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleFallbackClick = () => {
    // Registra apenas um caminho ativo para que um clique nunca copie duas vezes
    if (typeof window !== 'undefined' && 'CommandEvent' in window) {
      return;
    }
    void performCopy();
  };

  const invokerAttrs: Record<string, string> = {
    command: '--copy',
    commandfor: codeId,
  };

  return (
    <div className="stx-code-block stx-surface-dark">
      <div className="stx-code-header">
        <div className="stx-code-meta">
          {title ? <span className="stx-code-title">{title}</span> : null}
          <span className="stx-code-lang">{language}</span>
        </div>

        <span className="stx-copy-wrap">
          <button
            type="button"
            className="stx-copy-btn"
            aria-label={`Copiar ${accessibleCopyTarget}`}
            data-copied={copyState === 'copied' ? '' : undefined}
            data-failed={copyState === 'failed' ? '' : undefined}
            onClick={handleFallbackClick}
            {...invokerAttrs}
          >
            {copyState === 'copied' ? (
              <Check size={15} aria-hidden="true" />
            ) : copyState === 'failed' ? (
              <AlertCircle size={15} aria-hidden="true" />
            ) : (
              <Copy size={15} aria-hidden="true" />
            )}
          </button>
          <span className="stx-copy-tip" role="status">
            {statusMessage}
          </span>
        </span>
      </div>

      <pre
        className="stx-code-pre"
        tabIndex={0}
        aria-label={title ? `Trecho de código: ${title}` : `Trecho de código ${language}`}
        style={maxBlockSize ? { maxBlockSize, overflowY: 'auto' } : undefined}
      >
        <code id={codeId} ref={codeRef}>
          {trimmedCode}
        </code>
      </pre>
    </div>
  );
}
