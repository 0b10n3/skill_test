import Link from 'next/link';
import { Eyebrow } from '@/components/brand/Eyebrow';
import { PERGUNTA_DADOS, PERGUNTAS_LANDING } from '@/content/landing';
import css from './landing.module.css';

/** Perguntas frequentes (C12, Épico 46): details/summary nativos, coluna de leitura, sem pattern. */
export function FaqSection() {
  return (
    <section id="perguntas" aria-labelledby="perguntas-heading" className={css.section}>
      <div className={`${css.inner} ${css.narrow}`} style={{ gap: '0.5rem' }}>
        <Eyebrow>Perguntas</Eyebrow>
        <h2 id="perguntas-heading" className={css.h2}>
          Perguntas frequentes
        </h2>
        <div className={css.faqList}>
          {PERGUNTAS_LANDING.map((item) => (
            <details key={item.pergunta} className={css.faqItem}>
              <summary>{item.pergunta}</summary>
              <p>{item.resposta}</p>
            </details>
          ))}
          <details className={css.faqItem}>
            <summary>{PERGUNTA_DADOS}</summary>
            <p>
              Está na{' '}
              <Link href="/privacidade" className={css.link}>
                política de privacidade
              </Link>
              .
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}
