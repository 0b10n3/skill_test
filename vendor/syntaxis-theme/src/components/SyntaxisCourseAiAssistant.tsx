'use client';
import {
  ArrowDown,
  Bot,
  Clock,
  Lightbulb,
  MessageSquare,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { SYNTAXIS_INK_SCALE, SYNTAXIS_PALETTE } from '../tokens/tokens';
import { BentoCard } from './BentoCard';
import { SyntaxisButton } from './SyntaxisButton';
import { SyntaxisCodeBlock } from './SyntaxisCodeBlock';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';
import { formatVideoTimestamp } from './SyntaxisVideoPlayer';

export type SyntaxisAiAssistantLayoutMode =
  | 'below-video'
  | 'side-drawer'
  | 'floating-bubble';

export type SyntaxisAiTeachingMode = 'socratic' | 'direct';

export interface SyntaxisAiCitation {
  timeSec: number;
  label: string;
}

export interface SyntaxisAiMessage {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  timestampLabel: string;
  teachingMode?: SyntaxisAiTeachingMode;
  citations?: SyntaxisAiCitation[];
  codeSnippet?: {
    title: string;
    language: string;
    code: string;
  };
}

export interface SyntaxisCourseAiAssistantProps {
  layoutMode: SyntaxisAiAssistantLayoutMode;
  lessonLabel: string;
  currentTimeSec: number;
  activeChapterTitle: string;
  messages: SyntaxisAiMessage[];
  quickPrompts: string[];
  teachingMode: SyntaxisAiTeachingMode;
  onTeachingModeChange: (mode: SyntaxisAiTeachingMode) => void;
  draftPrompt?: string;
  onDraftPromptChange?: (value: string) => void;
  onSendPrompt: (prompt: string) => void;
  onSeekToTime: (timeSec: number) => void;
  floatingOpen?: boolean;
  onFloatingOpenChange?: (open: boolean) => void;
}

/**
 * Assistente de IA Contextual da Sala de Cursos Syntaxis:
 * - Alterna ao vivo entre 3 posicionamentos:
 *   1) 'below-video' (dock largo abaixo do player)
 *   2) 'side-drawer' (painel lateral direito estilo Udacity Classroom)
 *   3) 'floating-bubble' (bolha Lime-500 flutuante expansível)
 * - Suporta Modo Socrático (dicas guiadas) vs Explicação Direta, citações clicáveis
 *   que fazem seek no vídeo e ancoragem progressiva `scroll-initial-target`.
 */
export function SyntaxisCourseAiAssistant({
  layoutMode,
  lessonLabel,
  currentTimeSec,
  activeChapterTitle,
  messages,
  quickPrompts,
  teachingMode,
  onTeachingModeChange,
  draftPrompt,
  onDraftPromptChange,
  onSendPrompt,
  onSeekToTime,
  floatingOpen: controlledFloatingOpen,
  onFloatingOpenChange,
}: SyntaxisCourseAiAssistantProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const headingId = useId();
  const inputId = useId();
  const lastMsgRef = useRef<HTMLLIElement | null>(null);
  const prevMsgCountRef = useRef<number>(messages.length);

  const [internalDraft, setInternalDraft] = useState<string>('');
  const [internalFloatingOpen, setInternalFloatingOpen] = useState<boolean>(true);
  const [liveStatus, setLiveStatus] = useState<string>('');

  const promptValue = draftPrompt ?? internalDraft;
  const setPromptValue = (next: string) => {
    setInternalDraft(next);
    onDraftPromptChange?.(next);
  };

  const isFloatingOpen = controlledFloatingOpen ?? internalFloatingOpen;
  const setFloatingOpen = (next: boolean) => {
    setInternalFloatingOpen(next);
    onFloatingOpenChange?.(next);
  };

  const currentTs = formatVideoTimestamp(currentTimeSec);

  // Fallback progressivo para `scroll-initial-target: nearest` (Modern Web Guidance: scroll-target-on-load)
  useEffect(() => {
    const targetEl = lastMsgRef.current;
    if (!targetEl) {
      prevMsgCountRef.current = messages.length;
      return;
    }

    const supportsInitialTarget =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('scroll-initial-target', 'nearest');

    const grew = messages.length > prevMsgCountRef.current;
    prevMsgCountRef.current = messages.length;

    if (grew || !supportsInitialTarget) {
      if (typeof targetEl.scrollIntoView === 'function') {
        targetEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [messages.length, layoutMode, isFloatingOpen]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = promptValue.trim();
    if (!cleaned) return;
    onSendPrompt(cleaned);
    setPromptValue('');
    setLiveStatus(`Pergunta enviada ao Tutor IA no contexto ${currentTs}.`);
  };

  const handleJumpToLatest = () => {
    const targetEl = lastMsgRef.current;
    if (!targetEl) return;
    if (typeof targetEl.scrollIntoView === 'function') {
      targetEl.scrollIntoView({ block: 'nearest' });
    }
    targetEl.focus({ preventScroll: true });
  };

  const isSide = layoutMode === 'side-drawer';
  const isBubble = layoutMode === 'floating-bubble';

  const panelBody = (
    <aside aria-labelledby={headingId}>
      <BentoCard
        as="section"
        surface={isDark ? 'ink' : 'white'}
        radius="xl"
        padding="md"
        style={{
          border: isBubble
            ? `1.5px solid ${isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[500]}`
            : undefined,
          boxShadow: isBubble ? 'var(--stx-shadow-floating)' : undefined,
          backgroundColor: isBubble
            ? isDark
              ? SYNTAXIS_INK_SCALE[800]
              : SYNTAXIS_PALETTE.neutral.white
            : undefined,
        }}
        eyebrow={
        isBubble
          ? 'Tutor IA · Floating Bubble'
          : isSide
            ? 'Tutor IA · Drawer Udacity'
            : 'Tutor IA · Abaixo do Vídeo'
      }
      headerExtra={
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
          <SyntaxisTag tone="lime" mono icon={<Clock size={11} />}>
            {lessonLabel} · {currentTs}
          </SyntaxisTag>
          {isBubble && (
            <button
              type="button"
              aria-label="Minimizar assistente IA"
              onClick={() => setFloatingOpen(false)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minInlineSize: '30px',
                minBlockSize: '30px',
                borderRadius: 'var(--stx-radius-pill)',
                border: '1px solid var(--stx-border)',
                backgroundColor: isDark ? SYNTAXIS_INK_SCALE[750] : SYNTAXIS_PALETTE.neutral.chalk,
                color: 'var(--stx-fg)',
                cursor: 'pointer',
              }}
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>
      }
    >
      {/* Título + Seletor de Pedagogia (Socrático vs Direto) */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.65rem',
        }}
      >
        <div style={{ display: 'grid', gap: '0.18rem' }}>
          <h2
            id={headingId}
            className="stx-heading"
            style={{
              margin: 0,
              fontSize: isSide || isBubble ? '1.04rem' : '1.18rem',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <Bot
              size={18}
              aria-hidden="true"
              color={isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[500]}
            />
            <span>Assistente IA do Curso</span>
          </h2>
          <span
            style={{
              fontSize: '0.78rem',
              color: 'var(--stx-muted-fg)',
            }}
          >
            Capítulo ativo: <strong>{activeChapterTitle}</strong>
          </span>
        </div>

        <div
          role="group"
          aria-label="Modo pedagógico do Assistente IA"
          style={{
            display: 'inline-flex',
            flexWrap: 'wrap',
            gap: '0.3rem',
          }}
        >
          <button
            type="button"
            aria-pressed={teachingMode === 'socratic'}
            onClick={() => onTeachingModeChange('socratic')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              minBlockSize: '32px',
              padding: '0.25rem 0.65rem',
              borderRadius: 'var(--stx-radius-pill)',
              border: `1px solid ${
                teachingMode === 'socratic'
                  ? 'var(--stx-choice-selected-border)'
                  : 'var(--stx-border)'
              }`,
              backgroundColor:
                teachingMode === 'socratic'
                  ? 'var(--stx-choice-selected-bg)'
                  : 'var(--stx-muted)',
              color: 'var(--stx-fg)',
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.72rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Lightbulb size={13} aria-hidden="true" />
            <span>Modo Socrático</span>
          </button>

          <button
            type="button"
            aria-pressed={teachingMode === 'direct'}
            onClick={() => onTeachingModeChange('direct')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              minBlockSize: '32px',
              padding: '0.25rem 0.65rem',
              borderRadius: 'var(--stx-radius-pill)',
              border: `1px solid ${
                teachingMode === 'direct'
                  ? 'var(--stx-choice-selected-border)'
                  : 'var(--stx-border)'
              }`,
              backgroundColor:
                teachingMode === 'direct'
                  ? 'var(--stx-choice-selected-bg)'
                  : 'var(--stx-muted)',
              color: 'var(--stx-fg)',
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.72rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Sparkles size={13} aria-hidden="true" />
            <span>Explicação Direta</span>
          </button>
        </div>
      </div>

      {/* Controle acessível de salto para última resposta */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.72rem',
            color: 'var(--stx-muted-fg)',
          }}
        >
          {messages.length}{' '}
          {messages.length === 1 ? 'mensagem contextualizada' : 'mensagens contextualizadas'}
        </span>
        <button
          type="button"
          onClick={handleJumpToLatest}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.28rem',
            border: 0,
            background: 'transparent',
            color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.72rem',
            fontWeight: 600,
            cursor: 'pointer',
            padding: '0.2rem 0.35rem',
          }}
        >
          <ArrowDown size={13} aria-hidden="true" />
          <span>Ir para a última resposta</span>
        </button>
      </div>

      {/* Histórico de mensagens com scroll contido */}
      <ol
        aria-label="Mensagens do Tutor IA"
        className="stx-chat-scroll"
        style={{
          listStyle: 'none',
          margin: 0,
          padding: 0,
          display: 'grid',
          gap: '0.75rem',
          maxBlockSize: isSide ? '420px' : isBubble ? '320px' : '360px',
        }}
      >
        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          const isLast = idx === messages.length - 1;
          return (
            <li
              key={msg.id}
              ref={isLast ? lastMsgRef : undefined}
              tabIndex={isLast ? -1 : undefined}
              className={isLast ? 'stx-chat-target' : undefined}
              style={{
                display: 'grid',
                gap: '0.5rem',
                padding: '0.78rem 0.92rem',
                borderRadius: 'var(--stx-radius-lg)',
                border: `1px solid ${
                  isUser
                    ? 'var(--stx-choice-selected-border)'
                    : 'var(--stx-border)'
                }`,
                backgroundColor: isUser
                  ? isDark
                    ? SYNTAXIS_PALETTE.forest[900]
                    : SYNTAXIS_PALETTE.neutral.mint
                  : isDark
                    ? SYNTAXIS_INK_SCALE[900]
                    : SYNTAXIS_PALETTE.neutral.chalk,
                color: 'var(--stx-fg)',
                outline: 'none',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.4rem',
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: '0.7rem',
                  color: 'var(--stx-muted-fg)',
                }}
              >
                <span style={{ fontWeight: 700, color: 'var(--stx-fg)' }}>
                  {isUser ? 'Você (Aluno)' : 'Syntaxis Tutor IA'}
                  {msg.teachingMode && !isUser
                    ? ` · ${msg.teachingMode === 'socratic' ? 'Dica Socrática' : 'Direto'}`
                    : ''}
                </span>
                <span className="stx-tabular">{msg.timestampLabel}</span>
              </div>

              <p
                style={{
                  margin: 0,
                  fontSize: '0.86rem',
                  lineHeight: 1.55,
                }}
              >
                {msg.content}
              </p>

              {msg.codeSnippet && (
                <SyntaxisCodeBlock
                  title={msg.codeSnippet.title}
                  language={msg.codeSnippet.language}
                  code={msg.codeSnippet.code}
                />
              )}

              {msg.citations && msg.citations.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.38rem' }}>
                  {msg.citations.map((cit) => (
                    <button
                      key={`${msg.id}-${cit.timeSec}-${cit.label}`}
                      type="button"
                      onClick={() => {
                        onSeekToTime(cit.timeSec);
                        setLiveStatus(
                          `Vídeo posicionado em ${formatVideoTimestamp(cit.timeSec)}: ${cit.label}.`,
                        );
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        minBlockSize: '28px',
                        padding: '0.2rem 0.58rem',
                        borderRadius: 'var(--stx-radius-pill)',
                        border: `1px solid ${
                          isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[500]
                        }`,
                        backgroundColor: isDark
                          ? SYNTAXIS_INK_SCALE[800]
                          : SYNTAXIS_PALETTE.neutral.white,
                        color: isDark
                          ? SYNTAXIS_PALETTE.lime[300]
                          : SYNTAXIS_PALETTE.forest[700],
                        fontFamily: 'var(--stx-font-data)',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <Clock size={12} aria-hidden="true" />
                      <span className="stx-tabular">
                        [{formatVideoTimestamp(cit.timeSec)}]
                      </span>
                      <span>{cit.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {/* Chips de prompts rápidos */}
      <div
        role="group"
        aria-label="Prompts rápidos contextuais"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.38rem',
        }}
      >
        {quickPrompts.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => {
              onSendPrompt(chip);
              setLiveStatus(`Prompt rápido enviado: ${chip}`);
            }}
            style={{
              minBlockSize: '30px',
              padding: '0.24rem 0.62rem',
              borderRadius: 'var(--stx-radius-pill)',
              border: '1px solid var(--stx-border)',
              backgroundColor: isDark ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.chalk,
              color: 'var(--stx-fg)',
              fontSize: '0.75rem',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Formulário de envio */}
      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.5rem',
          alignItems: 'center',
        }}
      >
        <label htmlFor={inputId} className="visually-hidden">
          Perguntar ao Tutor IA sobre o trecho {currentTs}
        </label>
        <input
          id={inputId}
          type="text"
          value={promptValue}
          onChange={(e) => setPromptValue(e.target.value)}
          placeholder={`Pergunte sobre ${currentTs} (${activeChapterTitle})...`}
          style={{
            flex: '1 1 200px',
            minBlockSize: '40px',
            padding: '0.48rem 0.78rem',
            borderRadius: 'var(--stx-radius-md)',
            border: '1px solid var(--stx-control-border)',
            backgroundColor: isDark ? SYNTAXIS_INK_SCALE[900] : SYNTAXIS_PALETTE.neutral.white,
            color: 'var(--stx-fg)',
            fontFamily: 'var(--stx-font-body)',
            fontSize: '0.84rem',
          }}
        />
        <SyntaxisButton
          htmlType="submit"
          variant="cta-lime"
          size="sm"
          leadingIcon={<Send size={14} />}
        >
          Enviar
        </SyntaxisButton>
      </form>

      <div role="status" aria-live="polite" className="visually-hidden">
        {liveStatus}
      </div>
    </BentoCard>
    </aside>
  );

  if (isBubble) {
    return (
      <div
        data-ai-layout="floating-bubble"
        style={{
          position: 'sticky',
          insetBlockEnd: '1rem',
          zIndex: 20,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: '0.65rem',
          pointerEvents: 'none',
          marginBlockStart: '0.75rem',
        }}
      >
        {isFloatingOpen && (
          <div
            style={{
              inlineSize: 'min(430px, 100%)',
              pointerEvents: 'auto',
            }}
          >
            {panelBody}
          </div>
        )}

        <button
          type="button"
          aria-expanded={isFloatingOpen}
          aria-label={
            isFloatingOpen
              ? `Fechar bolha do Tutor IA em ${currentTs}`
              : `Abrir Tutor IA contextual em ${currentTs}`
          }
          onClick={() => setFloatingOpen(!isFloatingOpen)}
          style={{
            pointerEvents: 'auto',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            minBlockSize: '46px',
            padding: '0.55rem 1.05rem',
            borderRadius: 'var(--stx-radius-pill)',
            border: `1.5px solid ${SYNTAXIS_INK_SCALE[950]}`,
            backgroundColor: SYNTAXIS_PALETTE.lime[500],
            color: SYNTAXIS_PALETTE.neutral.ink,
            fontFamily: 'var(--stx-font-data)',
            fontSize: '0.8rem',
            fontWeight: 700,
            boxShadow: 'var(--stx-shadow-floating)',
            cursor: 'pointer',
          }}
        >
          <MessageSquare size={16} aria-hidden="true" />
          <span>Tutor IA · {currentTs}</span>
        </button>
      </div>
    );
  }

  return (
    <div data-ai-layout={layoutMode} style={{ minInlineSize: 0 }}>
      {panelBody}
    </div>
  );
}
