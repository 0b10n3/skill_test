'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useSyntaxisTheme } from '@syntaxis/antd-theme';
import { AnswerReview } from '@/components/result/AnswerReview';
import { DimensionScoreCards } from '@/components/result/DimensionScoreCards';
import { MethodFooter } from '@/components/result/MethodFooter';
import { NextStepBand, NextStepRepeat } from '@/components/result/NextStepBand';
import { ReportHeader } from '@/components/result/ReportHeader';
import { SaveShareRow } from '@/components/result/SaveShareRow';
import { StrengthsAndFocus } from '@/components/result/StrengthsAndFocus';
import { Eyebrow } from '@/components/brand/Eyebrow';
import css from '@/components/result/result.module.css';
import { track } from '@/lib/analytics/track';
import { useQuizAnswers } from '@/lib/quiz-context';

// ECharts é o maior contribuinte de JS da página — code-split dos dois
// consumidores (Radar e barras de prioridade) tira esse peso do caminho
// crítico da transição /lead → /resultado (achado de Lighthouse do Épico 13).
const RadarSection = dynamic(
  () => import('@/components/result/RadarSection').then((mod) => mod.RadarSection),
  { loading: () => <div style={{ blockSize: '26rem' }} aria-hidden /> },
);
const PriorityCareerSkills = dynamic(
  () => import('@/components/result/PriorityCareerSkills').then((mod) => mod.PriorityCareerSkills),
  { loading: () => <div style={{ blockSize: '24rem' }} aria-hidden /> },
);

export function ResultadoPageClient() {
  const router = useRouter();
  const { result, leadEmail } = useQuizAnswers();
  const { preference, setPreference } = useSyntaxisTheme();
  const preferenceRef = useRef(preference);
  preferenceRef.current = preference;

  // Acesso direto (URL sem ter passado pelo fluxo real, ou refresh que
  // perdeu o estado em memória) nunca mostra um resultado vazio/fictício.
  useEffect(() => {
    if (!result) {
      router.replace('/');
    }
  }, [result, router]);

  // report_viewed (epico-21): nível e classificação — nunca nome/e-mail.
  const reportViewedTracked = useRef(false);
  useEffect(() => {
    if (!result || reportViewedTracked.current) return;
    reportViewedTracked.current = true;
    track('report_viewed', {
      nivel: result.seniority,
      classificacao: result.diagnostico.classificacao,
    });
  }, [result]);

  // S8 (Épico 18): impressão sempre em fundo claro, mesmo com o app no tema escuro — troca a
  // preferência de verdade (antd e ECharts leem o tema do provider, não só CSS) e restaura depois.
  useEffect(() => {
    const query = window.matchMedia('print');
    let beforePrint: typeof preferenceRef.current | undefined;

    const listener = (event: MediaQueryListEvent) => {
      if (event.matches) {
        beforePrint = preferenceRef.current;
        setPreference('light');
      } else if (beforePrint) {
        setPreference(beforePrint);
        beforePrint = undefined;
      }
    };

    query.addEventListener('change', listener);
    return () => query.removeEventListener('change', listener);
  }, [setPreference]);

  if (!result) {
    return null;
  }

  const { diagnostico } = result;

  // Ordem do Épico 43: veredito e radar → prioridades → ponte para a página final → detalhe
  // (dimensões, fortes e atenção, gabarito) → guardar → repetição do convite → metodologia.
  // Uma largura só (56rem); o padding do topo deixa o veredito fora do cabeçalho fixo de 56 px.
  return (
    <main className={css.main}>
      <div className={css.top}>
        <ReportHeader
          participantName={result.participantName}
          seniority={result.seniority}
          submittedAt={result.submittedAt}
          classificacao={diagnostico.classificacao}
          scoreGlobal={diagnostico.scoreGlobal}
          acertos={diagnostico.acertos}
          totalQuestoes={diagnostico.totalQuestoes}
        />
        <RadarSection dimensoes={diagnostico.dimensoes} dimensaoDominante={diagnostico.fortes[0]} />
      </div>

      {/* Prioridades (Deep Forest) e ponte (Ink) coladas: degrau de luminância, sem vão. */}
      <div className={css.stack}>
        <PriorityCareerSkills prioridades={diagnostico.prioridades} seniority={result.seniority} />
        <NextStepBand diagnostico={diagnostico} seniority={result.seniority} />
      </div>

      <DimensionScoreCards dimensoes={diagnostico.dimensoes} />

      <StrengthsAndFocus diagnostico={diagnostico} seniority={result.seniority} />

      <AnswerReview gabarito={result.gabarito} />

      <SaveShareRow
        diagnostico={diagnostico}
        seniority={result.seniority}
        participantName={result.participantName}
        leadEmail={leadEmail}
      />

      <NextStepRepeat diagnostico={diagnostico} seniority={result.seniority} />

      <div className={css.block}>
        <Eyebrow>Metodologia</Eyebrow>
        <MethodFooter />
      </div>
    </main>
  );
}
