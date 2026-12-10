import { Eyebrow } from '@/components/brand/Eyebrow';
import { COMO_FUNCIONA } from '@/content/landing';
import css from './landing.module.css';

/** Como funciona (C5, Épico 46): três passos em Plex Mono, hairline entre eles, sem ícone. */
export function HowItWorksSection() {
  return (
    <section id="como-funciona" aria-labelledby="como-funciona-heading" className={css.section}>
      <div className={css.inner}>
        <div className={css.head}>
          <Eyebrow>Como funciona</Eyebrow>
          <h2 id="como-funciona-heading" className={css.h2}>
            Três passos até o seu diagnóstico
          </h2>
        </div>
        <ol className={css.steps}>
          {COMO_FUNCIONA.map((passo, i) => (
            <li key={passo.titulo} className={css.step}>
              <span className={css.stepIndex}>{String(i + 1).padStart(2, '0')}</span>
              <h3 className={css.h3}>{passo.titulo}</h3>
              <p className={css.muted}>{passo.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
