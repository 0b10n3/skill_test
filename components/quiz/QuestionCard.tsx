'use client';

import { useEffect, useRef, useState } from 'react';
import { SyntaxisButton, SyntaxisChoiceGroup } from '@syntaxis/antd-theme';
import type { ClientQuestion } from '@/lib/types';
import css from './quiz.module.css';

interface QuestionCardProps {
  question: ClientQuestion;
  onAnswer: (optionId: string) => void;
}

const APOIO_SENIORIDADE = 'Sua resposta calibra as perguntas para o seu nível.';

/**
 * Faixas do meio e da base do quiz (Épico 45, F3/F10): a pergunta ocupa o
 * espaço restante e só ela rola, quando não cabe; "Próxima" fica fixa na base,
 * no alcance do polegar, sem nunca sair da tela.
 */
export function QuestionCard({ question, onAnswer }: QuestionCardProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move o foco de teclado para a nova pergunta a cada avanço, em vez de
  // deixá-lo cair para <body> quando a pergunta anterior é desmontada.
  useEffect(() => {
    headingRef.current?.focus();
  }, [question.id]);

  return (
    <div className={css.card}>
      <div data-testid="quiz-question" className={css.scroll}>
        <div className={`${css.column} ${css.question}`}>
          <div>
            {/* h1 real: /quiz é uma única rota SPA e a pergunta atual é o
                conteúdo canônico da "página" em cada passo (Épico 21).
                data-slot="card-title" é o seletor dos testes E2E. */}
            <h1 ref={headingRef} tabIndex={-1} data-slot="card-title" className={css.title}>
              {question.question}
            </h1>
            {question.type === 'seniority' && <p className={css.hint}>{APOIO_SENIORIDADE}</p>}
          </div>
          {/* Cartões de escolha do sistema: rádio nativo dentro do <label>, foco na linha inteira. */}
          <SyntaxisChoiceGroup
            name={`quiz-${question.id}`}
            legend={<span className="visually-hidden">{question.question}</span>}
            options={question.options.map((option) => ({ value: option.id, title: option.text }))}
            value={selected ?? ''}
            onChange={(value) => setSelected(String(value))}
          />
        </div>
      </div>
      <div className={css.bottom}>
        <div className={`${css.column} ${css.bottomRow}`}>
          <SyntaxisButton
            variant="forest"
            size="lg"
            disabled={!selected}
            onClick={() => {
              if (selected) onAnswer(selected);
            }}
            style={{ minInlineSize: '10rem' }}
          >
            Próxima
          </SyntaxisButton>
        </div>
      </div>
    </div>
  );
}
