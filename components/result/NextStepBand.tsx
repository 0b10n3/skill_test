'use client';

import { Eyebrow } from '@/components/brand/Eyebrow';
import { LinkButton } from '@/components/brand/LinkButton';
import { CATEGORY_LABEL, CTA_HEADLINE, PROXIMO_PASSO } from '@/content/relatorio';
import { track } from '@/lib/analytics/track';
import type { Diagnostico } from '@/lib/diagnostico';
import type { SeniorityLevel } from '@/lib/types';
import css from './result.module.css';

interface NextStepProps {
  diagnostico: Diagnostico;
  seniority: SeniorityLevel;
}

const DESTINO = '/newsletter';

function trackClick({ diagnostico, seniority }: NextStepProps, posicao: 'meio' | 'fim') {
  track('next_step_click', {
    nivel: seniority,
    classificacao: diagnostico.classificacao,
    posicao,
  });
}

/**
 * Ponte do relatório para a página final (S7, Épico 43). Banda Ink logo depois
 * da banda Deep Forest das prioridades — transição por degrau de luminância,
 * como na landing. Um único botão Lime; navegação de cliente, para o
 * diagnóstico em memória chegar a /newsletter.
 */
export function NextStepBand(props: NextStepProps) {
  const { diagnostico, seniority } = props;
  const headline = CTA_HEADLINE[seniority][diagnostico.classificacao](
    CATEGORY_LABEL[diagnostico.prioridades[0].category],
  );

  return (
    <section
      aria-labelledby="next-step-heading"
      className={`${css.band} ${css.bandInk} stx-surface-dark no-print`}
    >
      <Eyebrow onDark>{PROXIMO_PASSO.eyebrow}</Eyebrow>
      <h2 id="next-step-heading" className={css.bandTitle}>
        {headline}
      </h2>
      <p className={css.bandText}>{PROXIMO_PASSO.apoio}</p>
      <div>
        <LinkButton
          href={DESTINO}
          variant="cta-lime"
          size="lg"
          directional="right"
          onDarkSurface
          onClick={() => trackClick(props, 'meio')}
        >
          {PROXIMO_PASSO.cta}
        </LinkButton>
      </div>
    </section>
  );
}

/** Repetição do convite no fim do relatório (Épico 43): outline, sem Lime — a página já tem o botão da ponte. */
export function NextStepRepeat(props: NextStepProps) {
  return (
    <div className={`${css.repeat} no-print`}>
      <p>{PROXIMO_PASSO.repeticao}</p>
      <LinkButton href={DESTINO} variant="outline" onClick={() => trackClick(props, 'fim')}>
        {PROXIMO_PASSO.cta}
      </LinkButton>
    </div>
  );
}
