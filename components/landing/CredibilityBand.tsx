import { Eyebrow } from '@/components/brand/Eyebrow';
import { MethodFooter } from '@/components/result/MethodFooter';
import { METODOLOGIA_MANCHETE, METODOLOGIA_RESUMO } from '@/content/relatorio';
import css from './landing.module.css';

/**
 * Banda Deep Forest (DESIGN.md §4.4.4, assinatura 4): seção-statement full-bleed que quebra o
 * ritmo do fundo — a metodologia/credibilidade. Cores fixas (Chalk sobre Deep Forest),
 * independentes do tema ativo, como qualquer banda.
 *
 * Épico 48 (v5.0): sem pattern — o gradiente de ambiente e a retícula saíram (G-LIME, P-MESH);
 * banda de prova social não leva pattern (DESIGN.md §6.5).
 */
export function CredibilityBand() {
  return (
    <section id="metodologia" className={`${css.section} ${css.band} stx-surface-dark`}>
      <div className={`${css.inner} ${css.narrow}`}>
        <Eyebrow onDark>Metodologia</Eyebrow>
        <h2 className={css.h2}>{METODOLOGIA_MANCHETE}</h2>
        <p className={css.bandText}>{METODOLOGIA_RESUMO[0]}</p>
        <p className={css.bandText}>{METODOLOGIA_RESUMO[2]}</p>
        <MethodFooter onDark />
      </div>
    </section>
  );
}
