'use client';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  FileCode2,
  HelpCircle,
  ListChecks,
  PanelLeftClose,
  PanelLeftOpen,
  PlayCircle,
  Terminal,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { SYNTAXIS_INK_SCALE, SYNTAXIS_PALETTE } from '../tokens/tokens';
import { BentoCard } from './BentoCard';
import { SyntaxisButton } from './SyntaxisButton';
import { type SyntaxisAiAssistantLayoutMode } from './SyntaxisCourseAiAssistant';
import { SyntaxisTabs, type SyntaxisTabItem } from './SyntaxisNavigationPrimitives';
import { SyntaxisSideDrawer } from './SyntaxisOverlaysAndStates';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';

export type SyntaxisClassroomLessonKind = 'video' | 'quiz' | 'lab' | 'skill';

export interface SyntaxisClassroomLesson {
  id: string;
  title: string;
  kind: SyntaxisClassroomLessonKind;
  durationLabel: string;
  completed?: boolean;
}

export interface SyntaxisClassroomModule {
  id: string;
  title: string;
  lessons: SyntaxisClassroomLesson[];
}

export interface SyntaxisCourseClassroomShellProps {
  courseTitle: string;
  courseCode?: string;
  modules: SyntaxisClassroomModule[];
  activeLessonId: string;
  onSelectLesson: (lessonId: string) => void;
  onToggleLessonCompleted: (lessonId: string) => void;
  aiLayoutMode: SyntaxisAiAssistantLayoutMode;
  theaterMode?: boolean;
  headerActions?: ReactNode;
  videoPlayer: ReactNode;
  supportTabs: SyntaxisTabItem[];
  activeSupportTabId: string;
  onSupportTabChange: (tabId: string) => void;
  aiAssistant: ReactNode;
}

function getLessonKindMeta(kind: SyntaxisClassroomLessonKind) {
  switch (kind) {
    case 'quiz':
      return { label: 'Quiz', Icon: HelpCircle };
    case 'lab':
      return { label: 'Lab Python', Icon: Terminal };
    case 'skill':
      return { label: 'SKILL.md', Icon: FileCode2 };
    case 'video':
    default:
      return { label: 'Vídeo', Icon: PlayCircle };
  }
}

/**
 * Shell completo da Sala de Aula estilo Udacity (Épico 12):
 * - Topbar compacta com <progress> nativo, contador tabular e toggle de currículo.
 * - Sidebar esquerda colapsável (Desktop) + Drawer nativo (Mobile <= 820px).
 * - Palco 16:9 + Abas de Apoio (Transcrição, Notas, SKILL.md, Quiz) + Tutor IA em 3 modos.
 */
export function SyntaxisCourseClassroomShell({
  courseTitle,
  courseCode = 'CUR-SYNTAXIS',
  modules,
  activeLessonId,
  onSelectLesson,
  onToggleLessonCompleted,
  aiLayoutMode,
  theaterMode = false,
  headerActions,
  videoPlayer,
  supportTabs,
  activeSupportTabId,
  onSupportTabChange,
  aiAssistant,
}: SyntaxisCourseClassroomShellProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';

  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);

  const flatLessons = modules.flatMap((mod) => mod.lessons);
  const activeIdx = Math.max(
    0,
    flatLessons.findIndex((item) => item.id === activeLessonId),
  );
  const activeLesson = flatLessons[activeIdx] ?? flatLessons[0];
  const prevLesson = activeIdx > 0 ? flatLessons[activeIdx - 1] : null;
  const nextLesson =
    activeIdx >= 0 && activeIdx < flatLessons.length - 1
      ? flatLessons[activeIdx + 1]
      : null;

  const completedCount = flatLessons.filter((l) => l.completed).length;
  const totalCount = Math.max(1, flatLessons.length);
  const progressPct = Math.round((completedCount / totalCount) * 100);

  const curriculumTree = (
    <div style={{ display: 'grid', gap: '0.9rem' }}>
      {modules.map((mod) => (
        <div key={mod.id} style={{ display: 'grid', gap: '0.45rem' }}>
          <span
            style={{
              fontFamily: 'var(--stx-font-data)',
              fontSize: '0.7rem',
              fontWeight: 700,
              letterSpacing: '0.07em',
              textTransform: 'uppercase',
              color: 'var(--stx-eyebrow-color)',
            }}
          >
            {mod.title}
          </span>

          <ol
            style={{
              listStyle: 'none',
              margin: 0,
              padding: 0,
              display: 'grid',
              gap: '0.35rem',
            }}
          >
            {mod.lessons.map((lesson) => {
              const isCurrent = lesson.id === activeLesson?.id;
              const { label, Icon } = getLessonKindMeta(lesson.kind);
              return (
                <li key={lesson.id}>
                  <button
                    type="button"
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => {
                      onSelectLesson(lesson.id);
                      setMobileDrawerOpen(false);
                    }}
                    style={{
                      inlineSize: '100%',
                      textAlign: 'start',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.55rem',
                      padding: '0.58rem 0.68rem',
                      borderRadius: 'var(--stx-radius-md)',
                      border: `1px solid ${
                        isCurrent
                          ? isDark
                            ? SYNTAXIS_PALETTE.lime[300]
                            : SYNTAXIS_PALETTE.forest[500]
                          : 'transparent'
                      }`,
                      backgroundColor: isCurrent
                        ? isDark
                          ? SYNTAXIS_INK_SCALE[750]
                          : SYNTAXIS_PALETTE.neutral.mint
                        : 'transparent',
                      color: 'var(--stx-fg)',
                      cursor: 'pointer',
                    }}
                  >
                    <Icon
                      size={15}
                      aria-hidden="true"
                      color={
                        isCurrent
                          ? isDark
                            ? SYNTAXIS_PALETTE.lime[300]
                            : SYNTAXIS_PALETTE.forest[700]
                          : 'var(--stx-muted-fg)'
                      }
                      style={{ flexShrink: 0, marginBlockStart: '0.15rem' }}
                    />

                    <span style={{ flex: 1, minInlineSize: 0, display: 'grid', gap: '0.15rem' }}>
                      <span
                        style={{
                          fontSize: '0.82rem',
                          fontWeight: isCurrent ? 600 : 500,
                          lineHeight: 1.32,
                        }}
                      >
                        {lesson.title}
                      </span>
                      <span
                        className="stx-tabular"
                        style={{
                          fontFamily: 'var(--stx-font-data)',
                          fontSize: '0.69rem',
                          color: 'var(--stx-muted-fg)',
                        }}
                      >
                        {label} · {lesson.durationLabel}
                      </span>
                    </span>

                    {lesson.completed && (
                      <CheckCircle2
                        size={14}
                        aria-label="Aula concluída"
                        color={isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[500]}
                        style={{ flexShrink: 0, marginBlockStart: '0.15rem' }}
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </div>
  );

  return (
    <div className="stx-classroom-host" style={{ display: 'grid', gap: '1rem' }}>
      {/* Topbar compacta estilo Udacity Classroom */}
      <BentoCard
        as="section"
        surface={isDark ? 'ink' : 'white'}
        radius="xl"
        padding="sm"
        style={{ padding: '0.85rem 1.05rem', gap: '0.75rem' }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-expanded={sidebarOpen}
              aria-label={sidebarOpen ? 'Recolher menu do currículo' : 'Expandir menu do currículo'}
              className="stx-classroom-desktop-curriculum"
              style={{
                position: 'static',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                minBlockSize: '36px',
                paddingInline: '0.72rem',
                borderRadius: 'var(--stx-radius-pill)',
                border: '1px solid var(--stx-border)',
                backgroundColor: isDark ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.chalk,
                color: 'var(--stx-fg)',
                fontFamily: 'var(--stx-font-data)',
                fontSize: '0.74rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {sidebarOpen ? (
                <PanelLeftClose size={14} aria-hidden="true" />
              ) : (
                <PanelLeftOpen size={14} aria-hidden="true" />
              )}
              <span>Currículo</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="stx-classroom-mobile-curriculum-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                minBlockSize: '36px',
                paddingInline: '0.72rem',
                borderRadius: 'var(--stx-radius-pill)',
                border: '1px solid var(--stx-border)',
                backgroundColor: isDark ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.chalk,
                color: 'var(--stx-fg)',
                fontFamily: 'var(--stx-font-data)',
                fontSize: '0.74rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <ListChecks size={14} aria-hidden="true" />
              <span>Currículo ({completedCount}/{totalCount})</span>
            </button>

            <SyntaxisTag tone="mint" mono>
              {courseCode}
            </SyntaxisTag>

            <div style={{ display: 'grid', gap: '0.1rem' }}>
              <span
                style={{
                  fontSize: '0.74rem',
                  color: 'var(--stx-muted-fg)',
                }}
              >
                {courseTitle}
              </span>
              <strong style={{ fontSize: '0.92rem', lineHeight: 1.25 }}>
                {activeLesson?.title}
              </strong>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'grid', gap: '0.25rem', minInlineSize: '150px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: '0.72rem',
                }}
              >
                <span style={{ color: 'var(--stx-muted-fg)' }}>Progresso</span>
                <span className="stx-tabular" style={{ fontWeight: 700 }}>
                  {completedCount}/{totalCount} ({progressPct}%)
                </span>
              </div>
              <progress
                className="stx-progress"
                value={completedCount}
                max={totalCount}
                aria-label="Progresso de conclusão da trilha"
              />
            </div>

            {headerActions}
          </div>
        </div>
      </BentoCard>

      {/* Corpo: Sidebar esquerda de currículo + Palco Principal */}
      <div
        className="stx-classroom-body"
        data-sidebar-open={String(sidebarOpen)}
      >
        {sidebarOpen && (
          <nav
            aria-label="Currículo do curso"
            className="stx-classroom-desktop-curriculum"
          >
            <BentoCard
              as="section"
              surface={isDark ? 'ink' : 'white'}
              radius="xl"
              padding="md"
              eyebrow="Trilha da Aula"
              headerExtra={
                <SyntaxisTag tone="lime" mono>
                  {completedCount}/{totalCount}
                </SyntaxisTag>
              }
            >
              {curriculumTree}
            </BentoCard>
          </nav>
        )}

        <div style={{ minInlineSize: 0, display: 'grid', gap: '1.15rem' }}>
          <div
            className="stx-classroom-stage-grid"
            data-ai-mode={aiLayoutMode}
            data-theater={String(theaterMode)}
          >
            {/* Coluna Principal: Player 16:9 + Abas de Apoio + (Tutor IA se below-video ou modo Teatro) */}
            <div style={{ minInlineSize: 0, display: 'grid', gap: '1.1rem' }}>
              {videoPlayer}

              <BentoCard
                as="section"
                surface={isDark ? 'ink' : 'white'}
                radius="xl"
                padding="md"
              >
                <SyntaxisTabs
                  ariaLabel="Ferramentas de apoio da aula"
                  items={supportTabs}
                  activeTabId={activeSupportTabId}
                  onChange={onSupportTabChange}
                />
              </BentoCard>

              {(aiLayoutMode === 'below-video' ||
                (aiLayoutMode === 'side-drawer' && theaterMode)) &&
                aiAssistant}
            </div>

            {/* Coluna Lateral Udacity quando side-drawer ativo e fora do Modo Teatro */}
            {aiLayoutMode === 'side-drawer' && !theaterMode && aiAssistant}
          </div>

          {/* Barra de navegação de aula estilo Udacity */}
          <footer>
            <BentoCard
              as="section"
              surface={isDark ? 'ink' : 'white'}
              radius="xl"
              padding="sm"
              style={{ padding: '0.85rem 1.05rem' }}
            >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.65rem',
              }}
            >
              <SyntaxisButton
                variant="outline"
                size="sm"
                leadingIcon={<ArrowLeft size={14} />}
                disabled={!prevLesson}
                focusableWhenDisabled
                onClick={() => prevLesson && onSelectLesson(prevLesson.id)}
              >
                Anterior
              </SyntaxisButton>

              <button
                type="button"
                aria-pressed={Boolean(activeLesson?.completed)}
                onClick={() => activeLesson && onToggleLessonCompleted(activeLesson.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  minBlockSize: '38px',
                  paddingInline: '0.95rem',
                  borderRadius: 'var(--stx-radius-pill)',
                  border: `1px solid ${
                    activeLesson?.completed
                      ? SYNTAXIS_PALETTE.lime[500]
                      : 'var(--stx-control-border)'
                  }`,
                  backgroundColor: activeLesson?.completed
                    ? SYNTAXIS_PALETTE.lime[500]
                    : isDark
                      ? SYNTAXIS_INK_SCALE[800]
                      : SYNTAXIS_PALETTE.neutral.chalk,
                  color: activeLesson?.completed
                    ? SYNTAXIS_PALETTE.neutral.ink
                    : 'var(--stx-fg)',
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Check size={14} aria-hidden="true" />
                <span>
                  {activeLesson?.completed ? 'Aula concluída' : 'Marcar como concluída'}
                </span>
              </button>

              <SyntaxisButton
                variant="cta-lime"
                size="sm"
                directional="right"
                disabled={!nextLesson}
                focusableWhenDisabled
                onClick={() => nextLesson && onSelectLesson(nextLesson.id)}
              >
                Próxima aula
              </SyntaxisButton>
            </div>
            </BentoCard>
          </footer>
        </div>
      </div>

      {/* Bolha Flutuante quando o modo floating-bubble estiver ativo */}
      {aiLayoutMode === 'floating-bubble' && aiAssistant}

      {/* Drawer Mobile Nativo <dialog> para o currículo em viewports <= 820px */}
      <SyntaxisSideDrawer
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        eyebrow={courseCode}
        title="Currículo do Curso"
        subtitle={`${completedCount} de ${totalCount} aulas concluídas`}
      >
        {curriculumTree}
      </SyntaxisSideDrawer>
    </div>
  );
}
