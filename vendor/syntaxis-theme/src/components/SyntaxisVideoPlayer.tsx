'use client';
import {
  Captions,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { SYNTAXIS_INK_SCALE, SYNTAXIS_PALETTE } from '../tokens/tokens';
import { BentoCard } from './BentoCard';
import { SyntaxisButton } from './SyntaxisButton';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';
import { SyntaxisPatternFrontier } from './SyntaxisVisualPatterns';

export interface SyntaxisVideoChapter {
  id: string;
  title: string;
  startSec: number;
  summary: string;
}

export interface SyntaxisVideoCaptionCue {
  startSec: number;
  endSec: number;
  text: string;
}

export interface SyntaxisVideoSlide {
  startSec: number;
  eyebrow: string;
  heading: string;
  formula?: string;
  codeSnippet?: string;
  highlightNote?: string;
}

export interface SyntaxisVideoPlayerProps {
  title: string;
  moduleLabel?: string;
  durationSec: number;
  currentTimeSec: number;
  onTimeChange: (nextSec: number) => void;
  chapters: SyntaxisVideoChapter[];
  captions?: SyntaxisVideoCaptionCue[];
  slides?: SyntaxisVideoSlide[];
  videoSrc?: string;
  posterSrc?: string;
  captionsVttSrc?: string;
  theaterMode?: boolean;
  onToggleTheaterMode?: () => void;
  onAskAiAtTimestamp?: (timeSec: number, chapterTitle: string) => void;
}

const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2] as const;

export function formatVideoTimestamp(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function clampSeconds(sec: number, durationSec: number): number {
  return Math.max(0, Math.min(Math.round(sec), Math.max(1, durationSec)));
}

/**
 * Player de vídeo técnico estilo Udacity para a Sala de Cursos Syntaxis:
 * - Proporção 16:9 sem CLS (atributos width/height explícitos no <video>, sem autoplay com áudio).
 * - Capítulos clicáveis com seek instantâneo e chips responsivos.
 * - Legendas CC sincronizadas (pt-BR), skip -10s/+10s, velocidade 0.75x..2x, mute e Modo Teatro.
 * - Botão contextual "Perguntar à IA sobre MM:SS" conectado ao SyntaxisCourseAiAssistant.
 */
export function SyntaxisVideoPlayer({
  title,
  moduleLabel = 'Aula Técnica',
  durationSec,
  currentTimeSec,
  onTimeChange,
  chapters,
  captions = [],
  slides = [],
  videoSrc,
  posterSrc,
  captionsVttSrc,
  theaterMode = false,
  onToggleTheaterMode,
  onAskAiAtTimestamp,
}: SyntaxisVideoPlayerProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';
  const headingId = useId();
  const speedSelectId = useId();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [captionsEnabled, setCaptionsEnabled] = useState<boolean>(true);
  const [muted, setMuted] = useState<boolean>(false);
  const [playerAnnouncement, setPlayerAnnouncement] = useState<string>('');

  const safeDuration = Math.max(1, durationSec);
  const safeCurrent = clampSeconds(currentTimeSec, safeDuration);

  const activeChapter = useMemo(() => {
    const sorted = [...chapters].sort((a, b) => a.startSec - b.startSec);
    let current = sorted[0];
    for (const ch of sorted) {
      if (ch.startSec <= safeCurrent) {
        current = ch;
      }
    }
    return current ?? { id: 'default', title, startSec: 0, summary: '' };
  }, [chapters, safeCurrent, title]);

  const activeSlide = useMemo(() => {
    const sorted = [...slides].sort((a, b) => a.startSec - b.startSec);
    let current = sorted[0];
    for (const slide of sorted) {
      if (slide.startSec <= safeCurrent) {
        current = slide;
      }
    }
    return current;
  }, [slides, safeCurrent]);

  const activeCaption = useMemo(() => {
    return captions.find((cue) => safeCurrent >= cue.startSec && safeCurrent <= cue.endSec);
  }, [captions, safeCurrent]);

  // Avança o tempo em modo palco interativo (quando sem videoSrc nativo reproduzindo)
  useEffect(() => {
    if (!isPlaying || videoSrc) return;
    const intervalMs = Math.max(250, Math.round(1000 / playbackRate));
    const timer = setInterval(() => {
      const next = safeCurrent + 1;
      if (next >= safeDuration) {
        setIsPlaying(false);
        onTimeChange(safeDuration);
      } else {
        onTimeChange(next);
      }
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isPlaying, onTimeChange, playbackRate, safeCurrent, safeDuration, videoSrc]);

  // Sincroniza playbackRate e mute no elemento <video> quando houver vídeo real
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !videoSrc) return;
    vid.playbackRate = playbackRate;
    vid.muted = muted;
  }, [muted, playbackRate, videoSrc]);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      const vid = videoRef.current;
      if (vid && videoSrc) {
        if (next) {
          void vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      }
      setPlayerAnnouncement(
        next ? `Reprodução iniciada em ${formatVideoTimestamp(safeCurrent)}.` : 'Vídeo pausado.',
      );
      return next;
    });
  }, [safeCurrent, videoSrc]);

  const seekTo = useCallback(
    (nextSec: number, reason?: string) => {
      const clamped = clampSeconds(nextSec, safeDuration);
      if (videoRef.current && videoSrc) {
        videoRef.current.currentTime = clamped;
      }
      onTimeChange(clamped);
      if (reason) {
        setPlayerAnnouncement(reason);
      }
    },
    [onTimeChange, safeDuration, videoSrc],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT')
    ) {
      return;
    }

    if (event.key === ' ' || event.key.toLowerCase() === 'k') {
      event.preventDefault();
      togglePlay();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      seekTo(safeCurrent - 10, `Retrocedeu 10s para ${formatVideoTimestamp(safeCurrent - 10)}.`);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      seekTo(safeCurrent + 10, `Avançou 10s para ${formatVideoTimestamp(safeCurrent + 10)}.`);
    } else if (event.key.toLowerCase() === 'm') {
      event.preventDefault();
      setMuted((prev) => !prev);
    } else if (event.key.toLowerCase() === 'c') {
      event.preventDefault();
      setCaptionsEnabled((prev) => !prev);
    }
  };

  const currentLabel = formatVideoTimestamp(safeCurrent);
  const durationLabel = formatVideoTimestamp(safeDuration);

  return (
    <div onKeyDown={handleKeyDown}>
      <BentoCard
        as="section"
        surface={isDark ? 'ink' : 'white'}
        radius="xl"
        padding="sm"
        style={{ padding: 0, gap: 0, overflow: 'hidden' }}
        aria-labelledby={headingId}
      >
        {/* Palco 16:9 sem CLS (dimensões explícitas no <video>; altura mínima fluida nos slides para nunca cortar fórmulas/legendas) */}
        <div
          style={{
            position: 'relative',
            aspectRatio: videoSrc ? '16 / 9' : undefined,
            minBlockSize: videoSrc ? undefined : 'clamp(280px, 30vw, 390px)',
            inlineSize: '100%',
            backgroundColor: SYNTAXIS_PALETTE.forest[900],
            color: SYNTAXIS_PALETTE.neutral.white,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '0.75rem',
            padding: 'clamp(0.85rem, 2vw, 1.3rem)',
            borderBlockEnd: `1px solid ${SYNTAXIS_INK_SCALE[700]}`,
          }}
          className="stx-surface-dark"
        >
        <SyntaxisPatternFrontier mode="overlay" surfaceTone="deepForest" />

        {videoSrc && (
          <video
            ref={videoRef}
            width={1280}
            height={720}
            preload="metadata"
            playsInline
            poster={posterSrc}
            src={videoSrc}
            aria-label={title}
            style={{
              position: 'absolute',
              inset: 0,
              inlineSize: '100%',
              blockSize: '100%',
              objectFit: 'cover',
            }}
          >
            {captionsVttSrc && (
              <track
                kind="captions"
                src={captionsVttSrc}
                srcLang="pt-BR"
                label="Português (BR)"
                default={captionsEnabled}
              />
            )}
          </video>
        )}

        {/* Cabeçalho sobreposto no palco */}
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <SyntaxisTag tone="lime" mono>
              {moduleLabel}
            </SyntaxisTag>
            <SyntaxisTag
              mono
              style={{
                backgroundColor: SYNTAXIS_INK_SCALE[900],
                color: SYNTAXIS_PALETTE.neutral.chalk,
                borderColor: SYNTAXIS_INK_SCALE[700],
              }}
            >
              {activeChapter.title}
            </SyntaxisTag>
          </div>

          <span
            className="stx-tabular"
            style={{
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.75rem',
              fontWeight: 600,
              padding: '0.24rem 0.6rem',
              borderRadius: 'var(--stx-radius-pill)',
              backgroundColor: SYNTAXIS_INK_SCALE[900],
              border: `1px solid ${SYNTAXIS_INK_SCALE[700]}`,
              color: SYNTAXIS_PALETTE.lime[300],
            }}
          >
            {isPlaying ? 'Reproduzindo' : 'Pausado'} · {playbackRate}x
          </span>
        </div>

        {/* Slide técnico sincronizado (quando em modo aula interativa offline) */}
        {!videoSrc && (
          <div
            style={{
              position: 'relative',
              zIndex: 1,
              marginBlock: 'auto',
              display: 'grid',
              gap: '0.65rem',
              maxInlineSize: '680px',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--stx-font-data)',
                fontSize: '0.72rem',
                fontWeight: 600,
                letterSpacing: '0.09em',
                textTransform: 'uppercase',
                color: SYNTAXIS_PALETTE.lime[300],
              }}
            >
              {activeSlide?.eyebrow ?? activeChapter.title}
            </span>

            <h2
              id={headingId}
              className="stx-heading"
              style={{
                margin: 0,
                fontSize: 'clamp(1rem, 1.75vw, 1.34rem)',
                fontWeight: 600,
                lineHeight: 1.24,
                color: SYNTAXIS_PALETTE.neutral.white,
              }}
            >
              {activeSlide?.heading ?? title}
            </h2>

            {activeSlide?.formula && (
              <div
                className="stx-tabular"
                style={{
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: 'clamp(0.76rem, 1.25vw, 0.88rem)',
                  padding: '0.55rem 0.82rem',
                  borderRadius: 'var(--stx-radius-md)',
                  backgroundColor: SYNTAXIS_INK_SCALE[900],
                  border: `1px solid ${SYNTAXIS_PALETTE.forest[500]}`,
                  color: SYNTAXIS_PALETTE.lime[300],
                  overflowWrap: 'anywhere',
                }}
              >
                {activeSlide.formula}
              </div>
            )}

            {activeSlide?.codeSnippet && (
              <pre
                style={{
                  margin: 0,
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: 'clamp(0.74rem, 1.3vw, 0.84rem)',
                  lineHeight: 1.5,
                  padding: '0.65rem 0.9rem',
                  borderRadius: 'var(--stx-radius-md)',
                  backgroundColor: SYNTAXIS_INK_SCALE[950],
                  border: `1px solid ${SYNTAXIS_INK_SCALE[700]}`,
                  color: SYNTAXIS_PALETTE.neutral.chalk,
                  overflowX: 'auto',
                }}
              >
                <code>{activeSlide.codeSnippet}</code>
              </pre>
            )}

            {activeSlide?.highlightNote && (
              <p
                style={{
                  margin: 0,
                  fontSize: '0.84rem',
                  lineHeight: 1.45,
                  color: SYNTAXIS_PALETTE.neutral.mint,
                }}
              >
                {activeSlide.highlightNote}
              </p>
            )}
          </div>
        )}

        {videoSrc && (
          <h2 id={headingId} className="visually-hidden">
            {title}
          </h2>
        )}

        {/* Base do palco: legenda CC sincronizada + botão central rápido */}
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          {captionsEnabled && activeCaption ? (
            <div
              role="note"
              aria-label="Legenda da aula"
              aria-live="off"
              style={{
                flex: '1 1 240px',
                maxInlineSize: '640px',
                padding: '0.48rem 0.78rem',
                borderRadius: 'var(--stx-radius-sm)',
                backgroundColor: SYNTAXIS_INK_SCALE[950],
                border: `1px solid ${SYNTAXIS_INK_SCALE[700]}`,
                color: SYNTAXIS_PALETTE.neutral.white,
                fontSize: '0.82rem',
                lineHeight: 1.45,
              }}
            >
              {activeCaption.text}
            </div>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pausar aula no palco' : 'Reproduzir aula no palco'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minInlineSize: '46px',
              minBlockSize: '46px',
              borderRadius: 'var(--stx-radius-pill)',
              border: `2px solid ${SYNTAXIS_PALETTE.lime[500]}`,
              backgroundColor: SYNTAXIS_PALETTE.lime[500],
              color: SYNTAXIS_PALETTE.neutral.ink,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            {isPlaying ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Painel de controle inferior: timeline + capítulos + transporte + Perguntar à IA */}
      <div
        style={{
          display: 'grid',
          gap: '0.85rem',
          padding: '0.95rem 1.125rem 1.05rem',
          backgroundColor: isDark ? SYNTAXIS_INK_SCALE[850] : SYNTAXIS_PALETTE.neutral.white,
        }}
      >
        {/* Linha do tempo com slider nativo progressivo */}
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.35rem 0.75rem',
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.74rem',
              color: 'var(--stx-muted-fg)',
            }}
          >
            <span className="stx-tabular" style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
              <strong style={{ color: 'var(--stx-fg)' }}>{currentLabel}</strong> / {durationLabel}
            </span>
            <span style={{ minInlineSize: 0 }}>{activeChapter.summary || activeChapter.title}</span>
          </div>

          <input
            type="range"
            className="stx-range-slider"
            min={0}
            max={safeDuration}
            value={safeCurrent}
            aria-label="Linha do tempo do vídeo"
            aria-valuetext={`${currentLabel} de ${durationLabel} — ${activeChapter.title}`}
            style={
              {
                '--attr-min': 0,
                '--attr-max': safeDuration,
                '--control-value': safeCurrent,
              } as CSSProperties
            }
            onChange={(e) => seekTo(Number(e.target.value))}
          />
        </div>

        {/* Marcadores clicáveis de capítulos */}
        <div
          role="group"
          aria-label="Capítulos da aula"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.42rem',
          }}
        >
          {chapters.map((chapter) => {
            const isActive = chapter.id === activeChapter.id;
            return (
              <button
                key={chapter.id}
                type="button"
                className="stx-video-chapter-chip"
                aria-current={isActive ? 'true' : undefined}
                onClick={() =>
                  seekTo(
                    chapter.startSec,
                    `Capítulo "${chapter.title}" selecionado em ${formatVideoTimestamp(chapter.startSec)}.`,
                  )
                }
              >
                <span className="stx-tabular">{formatVideoTimestamp(chapter.startSec)}</span>
                <span>{chapter.title}</span>
              </button>
            );
          })}
        </div>

        {/* Controles principais + CTA contextual para o Assistente IA */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.65rem',
            paddingBlockStart: '0.2rem',
            borderBlockStart: '1px solid var(--stx-border)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.4rem' }}>
            <SyntaxisButton
              variant={isPlaying ? 'forest' : 'dark-pill'}
              size="sm"
              leadingIcon={isPlaying ? <Pause size={14} /> : <Play size={14} />}
              onClick={togglePlay}
            >
              {isPlaying ? 'Pausar' : 'Reproduzir'}
            </SyntaxisButton>

            <SyntaxisButton
              variant="outline"
              size="sm"
              leadingIcon={<RotateCcw size={13} />}
              ariaLabel="Retroceder 10 segundos"
              onClick={() => seekTo(safeCurrent - 10, `Retrocedeu 10s.`)}
            >
              -10s
            </SyntaxisButton>

            <SyntaxisButton
              variant="outline"
              size="sm"
              leadingIcon={<RotateCw size={13} />}
              ariaLabel="Avançar 10 segundos"
              onClick={() => seekTo(safeCurrent + 10, `Avançou 10s.`)}
            >
              +10s
            </SyntaxisButton>

            <label
              htmlFor={speedSelectId}
              className="visually-hidden"
            >
              Velocidade de reprodução
            </label>
            <select
              id={speedSelectId}
              aria-label="Velocidade de reprodução"
              value={String(playbackRate)}
              onChange={(e) => {
                const nextRate = Number(e.target.value);
                setPlaybackRate(nextRate);
                setPlayerAnnouncement(`Velocidade alterada para ${nextRate}x.`);
              }}
              style={{
                height: '36px',
                paddingInline: '0.6rem',
                borderRadius: 'var(--stx-radius-pill)',
                border: '1px solid var(--stx-control-border)',
                backgroundColor: isDark ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.chalk,
                color: 'var(--stx-fg)',
                fontFamily: 'var(--stx-font-data)',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {PLAYBACK_RATES.map((rate) => (
                <option key={rate} value={String(rate)}>
                  {rate}x
                </option>
              ))}
            </select>

            <button
              type="button"
              aria-pressed={captionsEnabled}
              aria-label={captionsEnabled ? 'Desativar legendas CC' : 'Ativar legendas CC'}
              onClick={() => setCaptionsEnabled((prev) => !prev)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.32rem',
                minBlockSize: '36px',
                paddingInline: '0.7rem',
                borderRadius: 'var(--stx-radius-pill)',
                border: `1px solid ${
                  captionsEnabled ? 'var(--stx-choice-selected-border)' : 'var(--stx-control-border)'
                }`,
                backgroundColor: captionsEnabled
                  ? 'var(--stx-choice-selected-bg)'
                  : isDark
                    ? SYNTAXIS_INK_SCALE[800]
                    : SYNTAXIS_PALETTE.neutral.chalk,
                color: 'var(--stx-fg)',
                fontFamily: 'var(--stx-font-data)',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Captions size={14} aria-hidden="true" />
              <span>CC</span>
            </button>

            <button
              type="button"
              aria-pressed={muted}
              aria-label={muted ? 'Ativar som do vídeo' : 'Silenciar vídeo'}
              onClick={() => setMuted((prev) => !prev)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minInlineSize: '36px',
                minBlockSize: '36px',
                borderRadius: 'var(--stx-radius-pill)',
                border: '1px solid var(--stx-control-border)',
                backgroundColor: isDark ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.chalk,
                color: 'var(--stx-fg)',
                cursor: 'pointer',
              }}
            >
              {muted ? <VolumeX size={15} aria-hidden="true" /> : <Volume2 size={15} aria-hidden="true" />}
            </button>

            {onToggleTheaterMode && (
              <button
                type="button"
                aria-pressed={theaterMode}
                aria-label={theaterMode ? 'Sair do Modo Teatro' : 'Ativar Modo Teatro'}
                onClick={onToggleTheaterMode}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.32rem',
                  minBlockSize: '36px',
                  paddingInline: '0.7rem',
                  borderRadius: 'var(--stx-radius-pill)',
                  border: `1px solid ${
                    theaterMode ? 'var(--stx-choice-selected-border)' : 'var(--stx-control-border)'
                  }`,
                  backgroundColor: theaterMode
                    ? 'var(--stx-choice-selected-bg)'
                    : isDark
                      ? SYNTAXIS_INK_SCALE[800]
                      : SYNTAXIS_PALETTE.neutral.chalk,
                  color: 'var(--stx-fg)',
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {theaterMode ? (
                  <Minimize2 size={14} aria-hidden="true" />
                ) : (
                  <Maximize2 size={14} aria-hidden="true" />
                )}
                <span>Teatro</span>
              </button>
            )}
          </div>

          {onAskAiAtTimestamp && (
            <SyntaxisButton
              variant="cta-lime"
              size="sm"
              leadingIcon={<Sparkles size={14} />}
              onClick={() => onAskAiAtTimestamp(safeCurrent, activeChapter.title)}
            >
              Perguntar à IA sobre {currentLabel}
            </SyntaxisButton>
          )}
        </div>

        <div role="status" aria-live="polite" className="visually-hidden">
          {playerAnnouncement}
        </div>
      </div>
    </BentoCard>
    </div>
  );
}
