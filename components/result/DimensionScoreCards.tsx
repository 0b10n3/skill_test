'use client';

import {
  BrainCircuit,
  Database,
  Landmark,
  ShieldAlert,
  Sigma,
  type LucideIcon,
} from 'lucide-react';
import { SyntaxisTag, type SyntaxisTagTone } from '@syntaxis/antd-theme';
import { BrandPattern } from '@/components/brand/BrandPattern';
import { Eyebrow } from '@/components/brand/Eyebrow';
import { CATEGORY_LABEL, SCORE_CARD_COPY } from '@/content/relatorio';
import type { DimensaoDiagnostico, DimensionEtiqueta } from '@/lib/diagnostico';
import type { KnowledgeCategory } from '@/lib/types';
import css from './result.module.css';

// Ícone Lucide para as 5 dimensões — tratamento uniforme (Épico 34). Só 3
// das 5 tinham ilustração gerada aprovada (Épico 16); as outras 2
// (dimensao-matematica-quant, dimensao-dados-programacao) ficaram travadas
// em "decision: pending" desde 11/08 por um achado de cor fora de contexto
// (PR #20) e nunca foram completadas — resultado visual inconsistente: 3
// cards com ícone-foto, 2 com ícone de linha. Revertido para ícone em
// todos os 5; os 3 assets aprovados (assets/prompts/dimensao-*.md,
// public/img/dimensao-*) não foram apagados — ficam sem consumidor aqui,
// decisão do founder sobre reaproveitá-los (ex.: na landing) é separada.
const CATEGORY_ICON: Record<KnowledgeCategory, LucideIcon> = {
  'mercados-produtos': Landmark,
  'matematica-quant': Sigma,
  'dados-programacao': Database,
  'ia-aplicada': BrainCircuit,
  'risco-regulacao': ShieldAlert,
};

const ETIQUETA_LABEL: Record<DimensionEtiqueta, string> = {
  forte: 'Ponto forte',
  neutro: 'Em desenvolvimento',
  atencao: 'Ponto de atenção',
};

// forte → grove (ação); neutro → neutral; atencao → warning — nunca error: um resultado baixo é
// mapa de desenvolvimento, não erro de sistema (DESIGN.md §18). Sem Lime: não é conquista.
const ETIQUETA_TONE: Record<DimensionEtiqueta, SyntaxisTagTone> = {
  forte: 'grove',
  neutro: 'neutral',
  atencao: 'warning',
};

interface DimensionScoreCardsProps {
  dimensoes: DimensaoDiagnostico[];
}

export function DimensionScoreCards({ dimensoes }: DimensionScoreCardsProps) {
  return (
    <section aria-labelledby="score-cards-heading" className={css.block}>
      <div>
        <Eyebrow>Por dimensão</Eyebrow>
        <h2 id="score-cards-heading" className={css.h2}>
          Desempenho por dimensão
        </h2>
      </div>
      {/* Patterns v2 (lab L4): o #02 Sinal como imagem de dado — uma faixa por dimensão, na ordem
          da legenda; a parte que virou grade é a nota. Os números estão na legenda e no texto
          alternativo. */}
      <div className={css.sinalResult}>
        <ul className={css.sinalLegend} aria-hidden>
          {dimensoes.map((d) => (
            <li key={d.category}>
              <span>{CATEGORY_LABEL[d.category]}</span>
              <span className={css.sinalScore}>
                {d.acertos}/{d.total}
              </span>
            </li>
          ))}
        </ul>
        <BrandPattern
          kind="sinal"
          heightPx={240}
          cell={12}
          seed={11}
          bands={dimensoes.map((d) => d.score)}
          label={`Suas respostas organizadas por dimensão: ${dimensoes
            .map((d) => `${CATEGORY_LABEL[d.category]} ${d.acertos} de ${d.total}`)
            .join('; ')}.`}
        />
      </div>
      {/* Épico 43: até lg, uma lista única com hairline entre as linhas; a partir de lg, cinco colunas. */}
      <ul className={css.dimList}>
        {dimensoes.map((dimensao) => {
          const Icon = CATEGORY_ICON[dimensao.category];
          const label = CATEGORY_LABEL[dimensao.category];
          return (
            <li key={dimensao.category} className={css.dimItem}>
              <div className={css.dimHead}>
                <Icon aria-hidden size={16} />
                <h3 className={css.h3}>{label}</h3>
              </div>
              <div className={css.dimRow}>
                <span className={css.dimScore}>
                  {dimensao.acertos}/{dimensao.total}
                </span>
                <SyntaxisTag tone={ETIQUETA_TONE[dimensao.etiqueta]} shape="compact">
                  {ETIQUETA_LABEL[dimensao.etiqueta]}
                </SyntaxisTag>
              </div>
              <progress
                className="stx-progress"
                max={100}
                value={Math.round(dimensao.score * 100)}
                aria-label={`Progresso em ${label}`}
              />
              <p className={css.muted}>{SCORE_CARD_COPY[dimensao.category][dimensao.etiqueta]}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
