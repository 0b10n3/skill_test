'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, XCircle } from 'lucide-react';
import { Eyebrow } from '@/components/brand/Eyebrow';
import { CATEGORY_LABEL } from '@/content/relatorio';
import { splitCodeTerms } from '@/lib/highlight-code-terms';
import type { KnowledgeCategory, QuestionReviewItem } from '@/lib/types';
import css from './result.module.css';

/** Termos técnicos/código embutidos na explicação (S6, Épico 18) em IBM Plex Mono. */
function ExplanationText({ text }: { text: string }) {
  return (
    <>
      {splitCodeTerms(text).map((segment, index) =>
        segment.isCode ? (
          <code key={index} className={css.code}>
            {segment.text}
          </code>
        ) : (
          <span key={index}>{segment.text}</span>
        ),
      )}
    </>
  );
}

/**
 * O gabarito abre automaticamente na impressão: o atributo `hidden` do painel fechado tem regra
 * `!important` do próprio navegador, então só abrir de fato (estado) resolve. `matchMedia('print')`
 * e não `beforeprint`: o `page.emulateMedia({ media: 'print' })` do Playwright só aciona o primeiro.
 */
function usePrintOpensPanel(): [boolean, (open: boolean) => void] {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('print');
    if (query.matches) setOpen(true);
    const listener = (event: MediaQueryListEvent) => setOpen(event.matches);
    query.addEventListener('change', listener);
    return () => query.removeEventListener('change', listener);
  }, []);

  return [open, setOpen];
}

interface AnswerReviewProps {
  gabarito: QuestionReviewItem[];
}

/** Agrupa por dimensão e ordena os grupos com mais erros primeiro (superfície os pontos de atenção). */
function groupByDimension(
  gabarito: QuestionReviewItem[],
): { category: KnowledgeCategory; items: QuestionReviewItem[] }[] {
  const categories = [...new Set(gabarito.map((item) => item.category))];

  return categories
    .map((category) => {
      const items = gabarito
        .filter((item) => item.category === category)
        .sort((a, b) => Number(a.correct) - Number(b.correct));
      return { category, items };
    })
    .sort((a, b) => {
      const wrongInA = a.items.filter((item) => !item.correct).length;
      const wrongInB = b.items.filter((item) => !item.correct).length;
      return wrongInB - wrongInA;
    });
}

export function AnswerReview({ gabarito }: AnswerReviewProps) {
  const groups = groupByDimension(gabarito);
  const [open, setOpen] = usePrintOpensPanel();

  return (
    <section aria-labelledby="answer-review-heading" className={css.block}>
      <h2 id="answer-review-heading" className="visually-hidden">
        Gabarito comentado
      </h2>
      <Eyebrow>Gabarito</Eyebrow>
      {/* data-slot mantidos: seletores dos specs E2E (gabarito e impressão). */}
      <h3 style={{ margin: 0 }}>
        <button
          type="button"
          data-slot="accordion-trigger"
          className={css.trigger}
          aria-expanded={open}
          aria-controls="gabarito-painel"
          onClick={() => setOpen(!open)}
        >
          Revisar minhas respostas
          <ChevronDown aria-hidden size={18} className={css.chevron} />
        </button>
      </h3>
      <div id="gabarito-painel" data-slot="accordion-content" hidden={!open} className={css.panel}>
        {groups.map((group) => (
          <div key={group.category} className={css.block}>
            <h4 className={css.h3}>{CATEGORY_LABEL[group.category]}</h4>
            {group.items.map((item) => {
              const selectedOption = item.options.find(
                (option) => option.id === item.selectedOptionId,
              );
              const correctOption = item.options.find(
                (option) => option.id === item.correctOptionId,
              );
              const Icon = item.correct ? CheckCircle2 : XCircle;

              return (
                <div key={item.questionId} className={css.reviewItem}>
                  <Icon
                    aria-hidden
                    size={16}
                    className={`${css.reviewIcon} ${item.correct ? css.ok : css.wrong}`}
                  />
                  <div>
                    <p className={`${css.text} ${css.strong}`}>{item.question}</p>
                    <p className={css.small}>
                      <span className="visually-hidden">Status: </span>
                      {item.correct ? 'Correta' : 'Incorreta'} — sua resposta:{' '}
                      {selectedOption?.text ?? 'não respondida'}
                      {!item.correct && correctOption && (
                        <>
                          {' '}
                          · resposta correta: <strong>{correctOption.text}</strong>
                        </>
                      )}
                    </p>
                    <p className={css.small}>
                      <ExplanationText text={item.explanation} />
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
