import css from './quiz.module.css';

const TOTAL_QUESTIONS = 15;

interface ProgressBarProps {
  currentQuestionNumber: number;
}

export function ProgressBar({ currentQuestionNumber }: ProgressBarProps) {
  return (
    <div className={css.progress} aria-live="polite">
      <progress
        className="stx-progress"
        value={currentQuestionNumber}
        max={TOTAL_QUESTIONS}
        aria-label="Progresso do quiz"
        style={{ inlineSize: '100%' }}
      />
      <p className={`${css.status} metric`} style={{ marginBlockStart: '0.5rem' }}>
        Pergunta {currentQuestionNumber} de {TOTAL_QUESTIONS}
      </p>
    </div>
  );
}
