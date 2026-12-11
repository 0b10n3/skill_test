'use client';

import { SyntaxisLogo, SyntaxisTag, type SyntaxisTagTone } from '@syntaxis/antd-theme';
import { Eyebrow } from '@/components/brand/Eyebrow';
import { CLASSIFICATION_LABEL_LONGO, SENIORITY_LABEL, VEREDITO_TITULO } from '@/content/relatorio';
import type { Classification, SeniorityLevel } from '@/lib/types';
import css from './result.module.css';

// Lime é exclusivo do selo "Acima da expectativa" — conquista real (DESIGN.md §4.1).
const CLASSIFICATION_TONE: Record<Classification, SyntaxisTagTone> = {
  baixo: 'neutral',
  medio: 'grove',
  alto: 'lime',
};

const PRIMEIRO_NOME_MAX = 24;

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

/** Primeira palavra do nome, no máximo 24 caracteres — o título precisa caber em 375 px. */
export function primeiroNome(nomeCompleto: string): string {
  return nomeCompleto.trim().split(/\s+/)[0].slice(0, PRIMEIRO_NOME_MAX);
}

interface ReportHeaderProps {
  participantName: string;
  seniority: SeniorityLevel;
  submittedAt: string;
  classificacao: Classification;
  scoreGlobal: number;
  acertos: number;
  totalQuestoes: number;
}

/**
 * Veredito do relatório (S1, Épico 43): alinhado à esquerda, ao lado do radar
 * no desktop. O logo só aparece na impressão — na tela, o cabeçalho fixo já
 * mostra a marca.
 */
export function ReportHeader({
  participantName,
  seniority,
  submittedAt,
  classificacao,
  scoreGlobal,
  acertos,
  totalQuestoes,
}: ReportHeaderProps) {
  const seniorityLabel = SENIORITY_LABEL[seniority];

  return (
    <header className={css.header}>
      <span className={css.printLogo} data-print-only>
        <SyntaxisLogo size="sm" />
      </span>
      <Eyebrow>
        Diagnóstico · {seniorityLabel} · {formatDate(submittedAt)}
      </Eyebrow>
      <h1 className={css.h1}>
        <span data-testid="report-participant-name">{primeiroNome(participantName)}</span>,{' '}
        {VEREDITO_TITULO[classificacao](seniorityLabel)}
      </h1>

      <p data-testid="score-geral" className={css.score}>
        <span className={css.scoreNumber}>
          {acertos}/{totalQuestoes}
        </span>
        <span className={css.muted}>
          questões certas · {Math.round(scoreGlobal * 100)}% de acerto
        </span>
      </p>

      <span data-testid="score-classificacao" data-tone={CLASSIFICATION_TONE[classificacao]}>
        <SyntaxisTag tone={CLASSIFICATION_TONE[classificacao]}>
          {CLASSIFICATION_LABEL_LONGO[classificacao]}
        </SyntaxisTag>
      </span>
    </header>
  );
}
