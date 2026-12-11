import { Eyebrow } from '@/components/brand/Eyebrow';
import { MiniRadarTile } from '@/components/landing/evidence/MiniRadarTile';
import { DIMENSOES_APOIO } from '@/content/landing';
import { CATEGORY_LABEL } from '@/content/relatorio';
import {
  countBankItemsByCategory,
  getEvidenceExplanation,
  getEvidenceQuestion,
} from '@/lib/landing-evidence';
import css from './landing.module.css';

const quantQuestion = getEvidenceQuestion('q16');
const dadosQuestion = getEvidenceQuestion('q25');
const iaExplanation = getEvidenceExplanation('q34');
const riscoBankCount = countBankItemsByCategory('risco-regulacao');

function TileShell({
  category,
  className,
  children,
}: {
  category: keyof typeof CATEGORY_LABEL;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`${css.tile} ${className ?? ''}`}>
      <p className={css.tileLabel}>{CATEGORY_LABEL[category]}</p>
      {children}
    </div>
  );
}

/**
 * Seção "o que o diagnóstico avalia" (Épico 17, redesign Épico 20 —
 * DESIGN.md v1.1 §4.4.6): grid bento assimétrico onde cada dimensão mostra
 * prova real do produto — mini-radar renderizado, uma questão real do banco
 * (com alternativas, sem gabarito), um trecho real de `explanation`, e um
 * número real do blueprint do banco — nunca ícone+título+parágrafo
 * uniforme (anti-padrão §4.5). O grid de 4 colunas com um tile em
 * col-span-2/row-span-2 e os demais col-span-2/row-span-1 produz o
 * escalonamento assimétrico só com a ordem natural do CSS grid
 * (auto-flow), sem posicionamento manual por breakpoint.
 */
export function DimensionsSection() {
  return (
    <section id="o-que-avaliamos" className={css.section}>
      <div className={css.inner}>
        <div className={css.head}>
          <Eyebrow>O que avaliamos</Eyebrow>
          <h2 className={css.h2}>O que o diagnóstico avalia</h2>
          <p className={css.lead}>{DIMENSOES_APOIO}</p>
        </div>

        <div className={css.bento}>
          <TileShell category="mercados-produtos" className={css.span2x2}>
            <div className={css.tileCenter}>
              <MiniRadarTile highlight="mercados-produtos" />
              <p className={css.muted}>
                O radar de competências que você recebe no relatório final — formato ilustrativo, o
                seu vem das suas respostas.
              </p>
            </div>
          </TileShell>

          <TileShell category="matematica-quant" className={css.span2}>
            <p style={{ margin: 0, fontFamily: 'var(--stx-font-display)' }}>
              {quantQuestion.question}
            </p>
            <ul className={css.options}>
              {quantQuestion.options.map((option) => (
                <li key={option.id}>
                  <span className={css.optionId}>{option.id})</span>
                  {option.text}
                </li>
              ))}
            </ul>
          </TileShell>

          <TileShell category="dados-programacao" className={css.span2}>
            <p style={{ margin: 0 }}>{dadosQuestion.question}</p>
            <ul className={css.options}>
              {dadosQuestion.options.map((option) => (
                <li key={option.id} className={css.codeOption}>
                  {option.text}
                </li>
              ))}
            </ul>
          </TileShell>

          <TileShell category="ia-aplicada" className={css.span2}>
            {/* Sem itálico como ênfase: a citação se marca por hairline lateral. */}
            <p className={css.quote}>&ldquo;{iaExplanation}&rdquo;</p>
            <p className={css.muted}>
              Trecho real do gabarito comentado que acompanha o seu resultado.
            </p>
          </TileShell>

          <TileShell category="risco-regulacao" className={css.span2}>
            <div className={css.tileCenter}>
              <span className={css.statBig}>{riscoBankCount}</span>
              <p className={css.muted}>
                questões no banco de risco &amp; regulação — 3 caem no seu diagnóstico
              </p>
            </div>
          </TileShell>
        </div>
      </div>
    </section>
  );
}
